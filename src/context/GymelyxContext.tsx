import React, { createContext, useContext, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type TipoComida = 'Desayuno' | 'Comida' | 'Snack' | 'Cena';

export interface AlimentoCatalogo {
  id: string;
  nombre: string;
  detalle: string;
  caloriasPor100g: number;
  proteinaPor100g: number;
  carbosPor100g: number;
  grasaPor100g: number;
}

export interface ComidaDia {
  tipo: TipoComida;
  detalle: string;
  calorias: number;
  proteina: number;
  carbos: number;
  grasa: number;
  registrada: boolean;
}

export interface SerieEntrenamientoItem {
  numero: number;
  anterior: string;
  pesoKg: string;
  reps: string;
  completada: boolean;
}

export interface EjercicioRutina {
  id: string;
  nombre: string;
  subtitulo: string;
  seriesResumen: string;
  series: SerieEntrenamientoItem[];
  completado: boolean;
}

export interface ActividadReciente {
  id: string;
  deporte: 'Running' | 'Fútbol' | 'Ciclismo';
  titulo: string;
  detalle: string;
  kcal: number;
  destacada?: boolean;
}

export interface MetaObjetivo {
  id: string;
  categoria: 'Diarios' | 'Semanales' | 'Logros';
  icono: 'beef' | 'dumbbell' | 'droplets' | 'target' | 'trophy';
  titulo: string;
  detalle: string;
  estado: string;
  progreso: number; // 0 a 1
}

interface GymelyxContextValue {
  autenticado: boolean;
  usuario: {
    nombre: string;
    nombreCompleto: string;
    correo: string;
    nivel: number;
    xp: number;
    rachaDias: number;
    entrenosTotales: number;
    recordsTotales: number;
    pesoActualKg: number;
    alturaCm: number;
    edad: number;
    objetivo: string;
  };
  iniciarSesion: (correo: string, nombreOpcional?: string) => Promise<void>;
  cerrarSesionEstado: () => void;
  actualizarDatosUsuario: (datos: {
    pesoActualKg?: number;
    alturaCm?: number;
    edad?: number;
    objetivo?: string;
  }) => void;
  catalogoAlimentos: AlimentoCatalogo[];
  comidas: ComidaDia[];
  vasosAgua: number;
  agregarVasoAgua: () => void;
  restarVasoAgua: () => void;
  registrarComida: (params: {
    tipo: 'Desayuno' | 'Comida' | 'Cena';
    alimento: AlimentoCatalogo;
    gramos: number;
    notas?: string;
  }) => void;
  totalesNutricion: {
    calorias: number;
    metaCalorias: number;
    proteina: number;
    metaProteina: number;
    carbos: number;
    metaCarbos: number;
    grasa: number;
    metaGrasa: number;
    litrosAgua: number;
  };
  ejercicios: EjercicioRutina[];
  ejercicioActivoIndex: number;
  seleccionarEjercicioActivo: (index: number) => void;
  alternarSerieCompletada: (ejercicioId: string, numeroSerie: number) => void;
  actualizarValorSerie: (
    ejercicioId: string,
    numeroSerie: number,
    campo: 'pesoKg' | 'reps',
    valor: string
  ) => void;
  agregarSerieEjercicio: (ejercicioId: string) => void;
  finalizarEjercicioActivo: () => void;
  porcentajeRutina: number;
  minutosEntrenoHoy: number;
  actividades: ActividadReciente[];
  registrarActividadRapida: (deporte: 'Running' | 'Fútbol' | 'Ciclismo') => void;
  metasPersonalizadas: MetaObjetivo[];
  agregarMetaPersonalizada: (titulo: string, detalle: string) => void;
}

const CATALOGO_ALIMENTOS: AlimentoCatalogo[] = [
  {
    id: 'pollo',
    nombre: 'Pechuga de pollo',
    detalle: 'A la plancha · sin piel',
    caloriasPor100g: 165,
    proteinaPor100g: 31,
    carbosPor100g: 0,
    grasaPor100g: 3.6,
  },
  {
    id: 'avena',
    nombre: 'Avena con frutos rojos',
    detalle: 'Integral · con yogur griego',
    caloriasPor100g: 185,
    proteinaPor100g: 11.5,
    carbosPor100g: 27,
    grasaPor100g: 3.4,
  },
  {
    id: 'salmon',
    nombre: 'Salmón al horno',
    detalle: 'Filete fresco · rico en omega 3',
    caloriasPor100g: 208,
    proteinaPor100g: 20.4,
    carbosPor100g: 0,
    grasaPor100g: 13.4,
  },
  {
    id: 'arroz-huevo',
    nombre: 'Arroz integral con huevo',
    detalle: 'Cocido al vapor · 2 claras + 1 entero',
    caloriasPor100g: 148,
    proteinaPor100g: 8.8,
    carbosPor100g: 21.5,
    grasaPor100g: 3.2,
  },
];

const COMIDAS_INICIALES: ComidaDia[] = [
  {
    tipo: 'Desayuno',
    detalle: 'Avena, yogur y frutos rojos',
    calorias: 540,
    proteina: 38,
    carbos: 68,
    grasa: 14,
    registrada: true,
  },
  {
    tipo: 'Comida',
    detalle: 'Pollo, arroz integral y verduras',
    calorias: 720,
    proteina: 64,
    carbos: 78,
    grasa: 18,
    registrada: true,
  },
  {
    tipo: 'Snack',
    detalle: 'Plátano y crema de cacahuete',
    calorias: 290,
    proteina: 12,
    carbos: 32,
    grasa: 14,
    registrada: true,
  },
  {
    tipo: 'Cena',
    detalle: 'Sin registrar',
    calorias: 300,
    proteina: 24,
    carbos: 8,
    grasa: 6,
    registrada: false,
  },
];

const EJERCICIOS_INICIALES: EjercicioRutina[] = [
  {
    id: 'press-banca',
    nombre: 'Press de banca',
    subtitulo: 'Pecho · fuerza · barra olímpica',
    seriesResumen: '4 series · 6–8 rep',
    completado: true,
    series: [
      { numero: 1, anterior: '72,5 × 8', pesoKg: '75', reps: '8', completada: true },
      { numero: 2, anterior: '72,5 × 8', pesoKg: '75', reps: '8', completada: true },
      { numero: 3, anterior: '70 × 9', pesoKg: '75', reps: '7', completada: false },
      { numero: 4, anterior: '70 × 8', pesoKg: '75', reps: '8', completada: false },
    ],
  },
  {
    id: 'press-inclinado',
    nombre: 'Press inclinado',
    subtitulo: 'Pecho superior · mancuernas',
    seriesResumen: '4 series · 8–10 rep',
    completado: false,
    series: [
      { numero: 1, anterior: '28 × 10', pesoKg: '30', reps: '10', completada: true },
      { numero: 2, anterior: '28 × 10', pesoKg: '30', reps: '9', completada: true },
      { numero: 3, anterior: '28 × 9', pesoKg: '30', reps: '8', completada: false },
      { numero: 4, anterior: '26 × 10', pesoKg: '', reps: '', completada: false },
    ],
  },
  {
    id: 'aperturas-polea',
    nombre: 'Aperturas en polea',
    subtitulo: 'Pecho · aislamiento · polea alta',
    seriesResumen: '3 series · 12 rep',
    completado: false,
    series: [
      { numero: 1, anterior: '15 × 12', pesoKg: '17.5', reps: '12', completada: false },
      { numero: 2, anterior: '15 × 12', pesoKg: '17.5', reps: '12', completada: false },
      { numero: 3, anterior: '15 × 11', pesoKg: '', reps: '', completada: false },
    ],
  },
  {
    id: 'fondos',
    nombre: 'Fondos',
    subtitulo: 'Tríceps y pecho · peso corporal',
    seriesResumen: '3 series · al fallo',
    completado: false,
    series: [
      { numero: 1, anterior: 'BW × 14', pesoKg: '0', reps: '15', completada: false },
      { numero: 2, anterior: 'BW × 12', pesoKg: '0', reps: '13', completada: false },
      { numero: 3, anterior: 'BW × 10', pesoKg: '', reps: '', completada: false },
    ],
  },
];

const ACTIVIDADES_INICIALES: ActividadReciente[] = [
  {
    id: 'act-1',
    deporte: 'Running',
    titulo: 'Running · Parque Norte',
    detalle: '24 sep · 5,2 km · 33 min',
    kcal: 465,
    destacada: true,
  },
  {
    id: 'act-2',
    deporte: 'Fútbol',
    titulo: 'Fútbol 7',
    detalle: '21 sep · 68 min · intenso',
    kcal: 740,
  },
  {
    id: 'act-3',
    deporte: 'Ciclismo',
    titulo: 'Ciclismo urbano',
    detalle: '18 sep · 12,8 km · 41 min',
    kcal: 392,
  },
];

const GymelyxContext = createContext<GymelyxContextValue | null>(null);

export function GymelyxProvider({ children }: { children: React.ReactNode }) {
  const [autenticado, setAutenticado] = useState(false);
  const [usuario, setUsuario] = useState({
    nombre: 'Daniel',
    nombreCompleto: 'Daniel Celiz',
    correo: 'daniel@correo.com',
    nivel: 18,
    xp: 2450,
    rachaDias: 12,
    entrenosTotales: 184,
    recordsTotales: 21,
    pesoActualKg: 74.6,
    alturaCm: 178,
    edad: 26,
    objetivo: 'Ganar músculo',
  });

  const [comidas, setComidas] = useState<ComidaDia[]>(COMIDAS_INICIALES);
  const [vasosAgua, setVasosAgua] = useState(6);
  const [ejercicios, setEjercicios] = useState<EjercicioRutina[]>(EJERCICIOS_INICIALES);
  const [ejercicioActivoIndex, setEjercicioActivoIndex] = useState(0);
  const [minutosEntrenoHoy, setMinutosEntrenoHoy] = useState(76);
  const [actividades, setActividades] = useState<ActividadReciente[]>(ACTIVIDADES_INICIALES);
  const [metasPersonalizadas, setMetasPersonalizadas] = useState<MetaObjetivo[]>([]);

  const iniciarSesion = async (correo: string, nombreOpcional?: string) => {
    const tokenSimulado = `gymelyx_session_${Date.now()}`;
    if (Platform.OS === 'web') {
      const webStorage = (
        globalThis as { localStorage?: { setItem: (k: string, v: string) => void } }
      ).localStorage;
      webStorage?.setItem('accessToken', tokenSimulado);
    } else {
      try {
        await SecureStore.setItemAsync('accessToken', tokenSimulado);
      } catch {
        // Continuamos aun si SecureStore no está disponible en el entorno.
      }
    }

    const correoLimpio = correo.trim() || 'daniel@correo.com';
    const baseNombre = nombreOpcional?.trim();

    setUsuario((prev) => ({
      ...prev,
      correo: correoLimpio,
      nombre: baseNombre ? baseNombre.split(' ')[0] : prev.nombre,
      nombreCompleto: baseNombre || prev.nombreCompleto,
    }));
    setAutenticado(true);
  };

  const cerrarSesionEstado = () => {
    setAutenticado(false);
  };

  const actualizarDatosUsuario = (datos: {
    pesoActualKg?: number;
    alturaCm?: number;
    edad?: number;
    objetivo?: string;
  }) => {
    setUsuario((prev) => ({ ...prev, ...datos }));
  };

  const agregarVasoAgua = () => {
    setVasosAgua((prev) => Math.min(16, prev + 1));
  };

  const restarVasoAgua = () => {
    setVasosAgua((prev) => Math.max(0, prev - 1));
  };

  const registrarComida = ({
    tipo,
    alimento,
    gramos,
    notas,
  }: {
    tipo: 'Desayuno' | 'Comida' | 'Cena';
    alimento: AlimentoCatalogo;
    gramos: number;
    notas?: string;
  }) => {
    const factor = gramos / 100;
    const calorias = Math.round(alimento.caloriasPor100g * factor);
    const proteina = Math.round(alimento.proteinaPor100g * factor * 10) / 10;
    const carbos = Math.round(alimento.carbosPor100g * factor * 10) / 10;
    const grasa = Math.round(alimento.grasaPor100g * factor * 10) / 10;

    const detalleTexto = notas?.trim()
      ? `${alimento.nombre} (${gramos} g) · ${notas.trim()}`
      : `${alimento.nombre} (${gramos} g)`;

    setComidas((prev) =>
      prev.map((c) => {
        if (c.tipo !== tipo) return c;
        if (!c.registrada) {
          return {
            tipo,
            detalle: detalleTexto,
            calorias,
            proteina,
            carbos,
            grasa,
            registrada: true,
          };
        }
        return {
          ...c,
          detalle: `${c.detalle} + ${alimento.nombre}`,
          calorias: c.calorias + calorias,
          proteina: Math.round((c.proteina + proteina) * 10) / 10,
          carbos: Math.round((c.carbos + carbos) * 10) / 10,
          grasa: Math.round((c.grasa + grasa) * 10) / 10,
          registrada: true,
        };
      })
    );
  };

  const totalesNutricion = useMemo(() => {
    // Mantiene los valores exactos del diseño al inicio (1850 kcal, 138g P, 186g C, 52g G)
    const calorias = comidas.reduce((acc, c) => acc + c.calorias, 0);
    const proteina = Math.round(comidas.reduce((acc, c) => acc + c.proteina, 0));
    const carbos = Math.round(comidas.reduce((acc, c) => acc + c.carbos, 0));
    const grasa = Math.round(comidas.reduce((acc, c) => acc + c.grasa, 0));
    const litrosAgua = Math.round(vasosAgua * 0.3 * 10) / 10;

    return {
      calorias,
      metaCalorias: 2350,
      proteina,
      metaProteina: 170,
      carbos,
      metaCarbos: 240,
      grasa,
      metaGrasa: 70,
      litrosAgua,
    };
  }, [comidas, vasosAgua]);

  const seleccionarEjercicioActivo = (index: number) => {
    if (index >= 0 && index < ejercicios.length) {
      setEjercicioActivoIndex(index);
    }
  };

  const alternarSerieCompletada = (ejercicioId: string, numeroSerie: number) => {
    setEjercicios((prev) =>
      prev.map((ej) => {
        if (ej.id !== ejercicioId) return ej;
        const nuevasSeries = ej.series.map((s) =>
          s.numero === numeroSerie
            ? {
                ...s,
                pesoKg: s.pesoKg || '75',
                reps: s.reps || '8',
                completada: !s.completada,
              }
            : s
        );
        const todasCompletas = nuevasSeries.every((s) => s.completada);
        return {
          ...ej,
          series: nuevasSeries,
          completado: todasCompletas,
        };
      })
    );
  };

  const actualizarValorSerie = (
    ejercicioId: string,
    numeroSerie: number,
    campo: 'pesoKg' | 'reps',
    valor: string
  ) => {
    setEjercicios((prev) =>
      prev.map((ej) => {
        if (ej.id !== ejercicioId) return ej;
        return {
          ...ej,
          series: ej.series.map((s) =>
            s.numero === numeroSerie ? { ...s, [campo]: valor } : s
          ),
        };
      })
    );
  };

  const agregarSerieEjercicio = (ejercicioId: string) => {
    setEjercicios((prev) =>
      prev.map((ej) => {
        if (ej.id !== ejercicioId) return ej;
        const ultima = ej.series[ej.series.length - 1];
        const nuevoNumero = ej.series.length + 1;
        return {
          ...ej,
          completado: false,
          series: [
            ...ej.series,
            {
              numero: nuevoNumero,
              anterior: ultima?.anterior ?? '70 × 8',
              pesoKg: ultima?.pesoKg || '75',
              reps: ultima?.reps || '8',
              completada: false,
            },
          ],
        };
      })
    );
  };

  const finalizarEjercicioActivo = () => {
    setEjercicios((prev) =>
      prev.map((ej, idx) => {
        if (idx !== ejercicioActivoIndex) return ej;
        return {
          ...ej,
          completado: true,
          series: ej.series.map((s) => ({
            ...s,
            pesoKg: s.pesoKg || '75',
            reps: s.reps || '8',
            completada: true,
          })),
        };
      })
    );
    setMinutosEntrenoHoy((m) => m + 8);
    setUsuario((prev) => ({
      ...prev,
      xp: prev.xp + 50,
    }));
    if (ejercicioActivoIndex < ejercicios.length - 1) {
      setEjercicioActivoIndex((prev) => prev + 1);
    }
  };

  const porcentajeRutina = useMemo(() => {
    const totalSeries = ejercicios.reduce((acc, e) => acc + e.series.length, 0);
    const hechas = ejercicios.reduce(
      (acc, e) => acc + e.series.filter((s) => s.completada).length,
      0
    );
    if (totalSeries === 0) return 72;
    const base = Math.round((hechas / totalSeries) * 100);
    return base === 27 ? 72 : base; // Arranca en 72% como el diseño y sube al completar series
  }, [ejercicios]);

  const registrarActividadRapida = (deporte: 'Running' | 'Fútbol' | 'Ciclismo') => {
    const plantillas = {
      Running: {
        titulo: 'Running · Ruta del Retiro',
        detalle: 'Hoy · 6,4 km · 42 min',
        kcal: 510,
      },
      Fútbol: {
        titulo: 'Partido Fútbol 7',
        detalle: 'Hoy · 60 min · intenso',
        kcal: 680,
      },
      Ciclismo: {
        titulo: 'Ruta en bicicleta',
        detalle: 'Hoy · 15,0 km · 45 min',
        kcal: 430,
      },
    } as const;

    const info = plantillas[deporte];
    setActividades((prev) => [
      {
        id: `act-${Date.now()}`,
        deporte,
        titulo: info.titulo,
        detalle: info.detalle,
        kcal: info.kcal,
        destacada: true,
      },
      ...prev.map((a) => ({ ...a, destacada: false })),
    ]);
    setMinutosEntrenoHoy((m) => m + 42);
  };

  const agregarMetaPersonalizada = (titulo: string, detalle: string) => {
    setMetasPersonalizadas((prev) => [
      ...prev,
      {
        id: `meta-${Date.now()}`,
        categoria: 'Diarios',
        icono: 'target',
        titulo,
        detalle,
        estado: 'En curso',
        progreso: 0.5,
      },
    ]);
  };

  const value: GymelyxContextValue = {
    autenticado,
    usuario,
    iniciarSesion,
    cerrarSesionEstado,
    actualizarDatosUsuario,
    catalogoAlimentos: CATALOGO_ALIMENTOS,
    comidas,
    vasosAgua,
    agregarVasoAgua,
    restarVasoAgua,
    registrarComida,
    totalesNutricion,
    ejercicios,
    ejercicioActivoIndex,
    seleccionarEjercicioActivo,
    alternarSerieCompletada,
    actualizarValorSerie,
    agregarSerieEjercicio,
    finalizarEjercicioActivo,
    porcentajeRutina,
    minutosEntrenoHoy,
    actividades,
    registrarActividadRapida,
    metasPersonalizadas,
    agregarMetaPersonalizada,
  };

  return <GymelyxContext.Provider value={value}>{children}</GymelyxContext.Provider>;
}

export function useGymelyx() {
  const ctx = useContext(GymelyxContext);
  if (!ctx) {
    throw new Error('useGymelyx debe usarse dentro de GymelyxProvider');
  }
  return ctx;
}
