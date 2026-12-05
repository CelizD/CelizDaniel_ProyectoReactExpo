-- ============================================================================
-- Gymelyx - Esquema inicial de base de datos (PostgreSQL / Docker)
-- Enfoque: Entrenamiento, alimentación, progreso físico, sesiones y recordatorios
-- ============================================================================

SET client_encoding = 'UTF8';

BEGIN;

-- ============================================================================
-- FUNCIONES PARA TRIGGERS DE INTEGRIDAD Y CÁLCULOS AUTOMÁTICOS
-- ============================================================================

-- Actualiza automáticamente la columna actualizado_en en modificaciones
CREATE OR REPLACE FUNCTION actualizar_fecha_modificacion()
RETURNS TRIGGER AS $$
BEGIN
  NEW.actualizado_en := CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Calcula automáticamente la duración en minutos de un entrenamiento al cerrarse
CREATE OR REPLACE FUNCTION calcular_duracion_entrenamiento()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.fecha_fin IS NOT NULL AND NEW.fecha_inicio IS NOT NULL THEN
    NEW.duracion_minutos := GREATEST(
      0,
      ROUND(EXTRACT(EPOCH FROM (NEW.fecha_fin - NEW.fecha_inicio)) / 60.0)::INTEGER
    );
  ELSE
    NEW.duracion_minutos := NULL;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Calcula automáticamente calorias_totales según el alimento y cantidad_gramos
CREATE OR REPLACE FUNCTION calcular_calorias_registro()
RETURNS TRIGGER AS $$
DECLARE
  kcal_porcion NUMERIC;
  porcion NUMERIC;
BEGIN
  SELECT calorias_kcal, porcion_gramos
  INTO kcal_porcion, porcion
  FROM alimentos
  WHERE id = NEW.alimento_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No existe el alimento con id %', NEW.alimento_id;
  END IF;

  NEW.calorias_totales := ROUND((kcal_porcion * NEW.cantidad_gramos) / porcion, 2);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 1. USUARIOS Y SESIONES
-- ============================================================================

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  fecha_nacimiento DATE,
  genero VARCHAR(20) CHECK (genero IN ('masculino', 'femenino', 'otro', 'prefiero_no_decir')),
  altura_cm NUMERIC(5, 2) CHECK (altura_cm > 0),
  peso_objetivo_kg NUMERIC(5, 2) CHECK (peso_objetivo_kg > 0),
  objetivo_principal VARCHAR(30) DEFAULT 'mantenimiento'
    CHECK (objetivo_principal IN ('perder_grasa', 'ganar_musculo', 'fuerza', 'resistencia', 'mantenimiento')),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sesiones_usuario (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  refresh_token_hash TEXT NOT NULL,
  dispositivo VARCHAR(120),
  expira_en TIMESTAMPTZ NOT NULL,
  revocada BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 2. ENTRENAMIENTO (CATÁLOGO DE EJERCICIOS, RUTINAS Y REGISTRO DE SERIES)
-- ============================================================================

CREATE TABLE IF NOT EXISTS ejercicios (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  grupo_muscular VARCHAR(50) NOT NULL
    CHECK (grupo_muscular IN ('pecho', 'espalda', 'piernas', 'hombros', 'brazos', 'abdomen', 'cardio', 'cuerpo_completo')),
  equipamiento VARCHAR(60) DEFAULT 'peso_corporal',
  descripcion TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rutinas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nombre VARCHAR(120) NOT NULL,
  descripcion TEXT,
  nivel VARCHAR(20) NOT NULL DEFAULT 'intermedio'
    CHECK (nivel IN ('principiante', 'intermedio', 'avanzado')),
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rutina_ejercicios (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rutina_id BIGINT NOT NULL REFERENCES rutinas(id) ON DELETE CASCADE,
  ejercicio_id BIGINT NOT NULL REFERENCES ejercicios(id) ON DELETE RESTRICT,
  orden SMALLINT NOT NULL CHECK (orden > 0),
  series_objetivo SMALLINT NOT NULL DEFAULT 3 CHECK (series_objetivo > 0),
  repeticiones_objetivo SMALLINT NOT NULL DEFAULT 10 CHECK (repeticiones_objetivo > 0),
  descanso_segundos SMALLINT NOT NULL DEFAULT 90 CHECK (descanso_segundos >= 0),
  notas TEXT,
  CONSTRAINT uq_rutina_orden UNIQUE (rutina_id, orden),
  CONSTRAINT uq_rutina_ejercicio UNIQUE (rutina_id, ejercicio_id)
);

CREATE TABLE IF NOT EXISTS entrenamientos (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  rutina_id BIGINT REFERENCES rutinas(id) ON DELETE SET NULL,
  fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_fin TIMESTAMPTZ,
  duracion_minutos INTEGER CHECK (duracion_minutos >= 0),
  notas TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio)
);

CREATE TABLE IF NOT EXISTS series_entrenamiento (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  entrenamiento_id BIGINT NOT NULL REFERENCES entrenamientos(id) ON DELETE CASCADE,
  ejercicio_id BIGINT NOT NULL REFERENCES ejercicios(id) ON DELETE RESTRICT,
  numero_serie SMALLINT NOT NULL CHECK (numero_serie > 0),
  repeticiones SMALLINT NOT NULL CHECK (repeticiones >= 0),
  peso_kg NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (peso_kg >= 0),
  completada BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_serie_entrenamiento UNIQUE (entrenamiento_id, ejercicio_id, numero_serie)
);

-- ============================================================================
-- 3. ALIMENTACIÓN (CATÁLOGO NUTRICIONAL Y REGISTRO DIARIO)
-- ============================================================================

CREATE TABLE IF NOT EXISTS alimentos (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  porcion_gramos NUMERIC(6, 2) NOT NULL DEFAULT 100 CHECK (porcion_gramos > 0),
  calorias_kcal NUMERIC(6, 2) NOT NULL CHECK (calorias_kcal >= 0),
  proteinas_g NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (proteinas_g >= 0),
  carbohidratos_g NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (carbohidratos_g >= 0),
  grasas_g NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (grasas_g >= 0),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS registros_alimentacion (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  alimento_id BIGINT NOT NULL REFERENCES alimentos(id) ON DELETE RESTRICT,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  tipo_comida VARCHAR(20) NOT NULL
    CHECK (tipo_comida IN ('desayuno', 'almuerzo', 'comida', 'merienda', 'cena', 'snack')),
  cantidad_gramos NUMERIC(7, 2) NOT NULL CHECK (cantidad_gramos > 0),
  calorias_totales NUMERIC(7, 2) NOT NULL DEFAULT 0 CHECK (calorias_totales >= 0),
  notas TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 4. SEGUIMIENTO DE PROGRESO FÍSICO
-- ============================================================================

CREATE TABLE IF NOT EXISTS progreso_usuario (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  fecha_registro DATE NOT NULL DEFAULT CURRENT_DATE,
  peso_kg NUMERIC(5, 2) NOT NULL CHECK (peso_kg > 0),
  porcentaje_grasa NUMERIC(4, 2) CHECK (porcentaje_grasa >= 0 AND porcentaje_grasa <= 100),
  masa_muscular_kg NUMERIC(5, 2) CHECK (masa_muscular_kg > 0),
  cintura_cm NUMERIC(5, 2) CHECK (cintura_cm > 0),
  pecho_cm NUMERIC(5, 2) CHECK (pecho_cm > 0),
  brazo_cm NUMERIC(5, 2) CHECK (brazo_cm > 0),
  notas TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_progreso_usuario_fecha UNIQUE (usuario_id, fecha_registro)
);

-- ============================================================================
-- 5. RECORDATORIOS Y NOTIFICACIONES
-- ============================================================================

-- dias_semana usa arreglo tipado SMALLINT[] con valores ISO: 1 (Lunes) a 7 (Domingo)
CREATE TABLE IF NOT EXISTS recordatorios (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo VARCHAR(100) NOT NULL,
  mensaje VARCHAR(255) NOT NULL,
  tipo VARCHAR(25) NOT NULL DEFAULT 'entrenamiento'
    CHECK (tipo IN ('entrenamiento', 'alimentacion', 'agua', 'progreso', 'general')),
  hora_programada TIME NOT NULL,
  dias_semana SMALLINT[] NOT NULL DEFAULT ARRAY[1, 2, 3, 4, 5]::SMALLINT[]
    CHECK (
      cardinality(dias_semana) BETWEEN 1 AND 7
      AND array_position(dias_semana, NULL) IS NULL
      AND dias_semana <@ ARRAY[1, 2, 3, 4, 5, 6, 7]::SMALLINT[]
    ),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 6. ÍNDICES Y TRIGGERS
-- ============================================================================

CREATE UNIQUE INDEX IF NOT EXISTS uq_sesiones_refresh_token_hash
  ON sesiones_usuario(refresh_token_hash);
CREATE INDEX IF NOT EXISTS idx_sesiones_usuario_id ON sesiones_usuario(usuario_id);
CREATE INDEX IF NOT EXISTS idx_rutinas_usuario_id ON rutinas(usuario_id);
CREATE INDEX IF NOT EXISTS idx_entrenamientos_usuario_fecha ON entrenamientos(usuario_id, fecha_inicio DESC);
CREATE INDEX IF NOT EXISTS idx_series_entrenamiento_id ON series_entrenamiento(entrenamiento_id);
CREATE INDEX IF NOT EXISTS idx_alimentacion_usuario_fecha ON registros_alimentacion(usuario_id, fecha DESC);
CREATE INDEX IF NOT EXISTS idx_progreso_usuario_fecha ON progreso_usuario(usuario_id, fecha_registro DESC);
CREATE INDEX IF NOT EXISTS idx_recordatorios_usuario_id ON recordatorios(usuario_id);

DROP TRIGGER IF EXISTS trg_usuarios_actualizado_en ON usuarios;
CREATE TRIGGER trg_usuarios_actualizado_en
BEFORE UPDATE ON usuarios
FOR EACH ROW
EXECUTE FUNCTION actualizar_fecha_modificacion();

DROP TRIGGER IF EXISTS trg_rutinas_actualizado_en ON rutinas;
CREATE TRIGGER trg_rutinas_actualizado_en
BEFORE UPDATE ON rutinas
FOR EACH ROW
EXECUTE FUNCTION actualizar_fecha_modificacion();

DROP TRIGGER IF EXISTS trg_calcular_duracion_entrenamiento ON entrenamientos;
CREATE TRIGGER trg_calcular_duracion_entrenamiento
BEFORE INSERT OR UPDATE OF fecha_inicio, fecha_fin ON entrenamientos
FOR EACH ROW
EXECUTE FUNCTION calcular_duracion_entrenamiento();

DROP TRIGGER IF EXISTS trg_calcular_calorias_registro ON registros_alimentacion;
CREATE TRIGGER trg_calcular_calorias_registro
BEFORE INSERT OR UPDATE OF alimento_id, cantidad_gramos ON registros_alimentacion
FOR EACH ROW
EXECUTE FUNCTION calcular_calorias_registro();

-- Si además se modifica calorias_kcal o porcion_gramos en el catálogo de alimentos,
-- las nuevas inserciones/actualizaciones en registros_alimentacion tomarán el nuevo valor.

-- ============================================================================
-- 7. DATOS INICIALES DE CATÁLOGO (SEMILLA)
-- ============================================================================

INSERT INTO ejercicios (nombre, grupo_muscular, equipamiento, descripcion)
VALUES
  ('Press de banca con barra', 'pecho', 'barra', 'Ejercicio compuesto para pectoral mayor, tríceps y deltoides anterior.'),
  ('Sentadilla libre con barra', 'piernas', 'barra', 'Ejercicio base para cuádriceps, glúteos e isquiotibiales.'),
  ('Peso muerto convencional', 'espalda', 'barra', 'Trabajo de cadena posterior, espalda baja e isquiotibiales.'),
  ('Dominadas pronas', 'espalda', 'peso_corporal', 'Tracción vertical enfocada en dorsales y bíceps.'),
  ('Press militar con mancuernas', 'hombros', 'mancuernas', 'Empuje vertical para desarrollo de deltoides y tríceps.'),
  ('Plancha abdominal', 'abdomen', 'peso_corporal', 'Ejercicio isométrico para estabilidad del core.')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO alimentos (nombre, porcion_gramos, calorias_kcal, proteinas_g, carbohidratos_g, grasas_g)
VALUES
  ('Pechuga de pollo cocida', 100, 165, 31.0, 0.0, 3.6),
  ('Arroz blanco cocido', 100, 130, 2.7, 28.2, 0.3),
  ('Avena en hojuelas', 100, 389, 16.9, 66.3, 6.9),
  ('Huevo entero', 100, 155, 13.0, 1.1, 11.0),
  ('Plátano', 100, 89, 1.1, 22.8, 0.3),
  ('Aguacate', 100, 160, 2.0, 8.5, 14.7)
ON CONFLICT (nombre) DO NOTHING;

COMMIT;
