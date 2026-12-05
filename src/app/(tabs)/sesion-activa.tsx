import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';

import { AppIcon } from '../../components/AppIcon';
import { ScreenHeader, ScreenShell } from '../../components/ScreenShell';
import { COLORS } from '../../constants/theme';
import { useGymelyx } from '../../context/GymelyxContext';

function formatearReloj(segundos: number): string {
  const mins = Math.floor(segundos / 60);
  const secs = segundos % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function SesionActivaScreen() {
  const {
    ejercicios,
    ejercicioActivoIndex,
    seleccionarEjercicioActivo,
    alternarSerieCompletada,
    actualizarValorSerie,
    agregarSerieEjercicio,
    finalizarEjercicioActivo,
  } = useGymelyx();

  const [segundosDescanso, setSegundosDescanso] = useState(28);
  const [corriendo, setCorriendo] = useState(true);

  useEffect(() => {
    if (!corriendo) return;
    const timer = setInterval(() => {
      setSegundosDescanso((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [corriendo]);

  const ejercicioActual = ejercicios[ejercicioActivoIndex] ?? ejercicios[0];
  const siguienteIdx = (ejercicioActivoIndex + 1) % ejercicios.length;
  const siguienteEjercicio = ejercicios[siguienteIdx];

  const handleToggleSerie = (numeroSerie: number) => {
    alternarSerieCompletada(ejercicioActual.id, numeroSerie);
    setSegundosDescanso(60);
    setCorriendo(true);
  };

  const handleFinalizar = () => {
    finalizarEjercicioActivo();
    router.navigate('/(tabs)/entreno');
  };

  return (
    <ScreenShell>
      <ScreenHeader
        eyebrow={`ENTRENANDO · EJERCICIO ${ejercicioActivoIndex + 1} DE ${ejercicios.length}`}
        title={ejercicioActual.nombre}
        subtitle={ejercicioActual.subtitulo}
        actionIcon={corriendo ? 'pause' : 'play'}
        onActionPress={() => setCorriendo((c) => !c)}
      />

      {/* Tarjeta de Descanso (Mint) */}
      <View style={styles.restCard}>
        <View style={styles.restTopRow}>
          <View>
            <Text style={styles.restEyebrow}>DESCANSO</Text>
            <Text style={styles.restTimer}>{formatearReloj(segundosDescanso)}</Text>
          </View>

          <Pressable
            onPress={() => {
              if (segundosDescanso === 0) setSegundosDescanso(45);
              setCorriendo((c) => !c);
            }}
            style={({ pressed }) => [styles.playPauseBtn, pressed && styles.pressed]}
          >
            <AppIcon
              name={corriendo && segundosDescanso > 0 ? 'pause' : 'play'}
              size={18}
              color={COLORS.mint}
            />
          </Pressable>
        </View>

        <View style={styles.restPillsRow}>
          <Pressable
            onPress={() => setSegundosDescanso((s) => Math.max(0, s - 15))}
            style={({ pressed }) => [styles.restPill, pressed && styles.pressed]}
          >
            <Text style={styles.restPillText}>−15 s</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setSegundosDescanso((s) => s + 15);
              setCorriendo(true);
            }}
            style={({ pressed }) => [styles.restPill, pressed && styles.pressed]}
          >
            <Text style={styles.restPillText}>+15 s</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setSegundosDescanso(90);
              setCorriendo(true);
            }}
            style={({ pressed }) => [styles.restPill, pressed && styles.pressed]}
          >
            <Text style={styles.restPillText}>Reiniciar 90 s</Text>
          </Pressable>
        </View>
      </View>

      {/* Tabla de Series */}
      <View style={styles.setsCard}>
        <View style={styles.setsHeaderRow}>
          <Text style={[styles.colHeader, styles.colSerie]}>SERIE</Text>
          <Text style={[styles.colHeader, styles.colPrev]}>ANTERIOR</Text>
          <Text style={[styles.colHeader, styles.colInput]}>KG</Text>
          <Text style={[styles.colHeader, styles.colInput]}>REPS</Text>
          <View style={styles.colCheck} />
        </View>

        {ejercicioActual.series.map((s) => (
          <View
            key={s.numero}
            style={[styles.setRow, s.completada && styles.setRowDone]}
          >
            <View style={styles.colSerie}>
              <View
                style={[
                  styles.serieNumBadge,
                  s.completada && styles.serieNumBadgeDone,
                ]}
              >
                <Text
                  style={[
                    styles.serieNumText,
                    s.completada && styles.serieNumTextDone,
                  ]}
                >
                  {s.numero}
                </Text>
              </View>
            </View>

            <Text style={[styles.prevText, styles.colPrev]}>{s.anterior}</Text>

            <View style={styles.colInput}>
              <TextInput
                value={s.pesoKg}
                onChangeText={(v) =>
                  actualizarValorSerie(ejercicioActual.id, s.numero, 'pesoKg', v)
                }
                keyboardType="numeric"
                placeholder="75"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.setInput, s.completada && styles.setInputDone]}
              />
            </View>

            <View style={styles.colInput}>
              <TextInput
                value={s.reps}
                onChangeText={(v) =>
                  actualizarValorSerie(ejercicioActual.id, s.numero, 'reps', v)
                }
                keyboardType="numeric"
                placeholder="8"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.setInput, s.completada && styles.setInputDone]}
              />
            </View>

            <Pressable
              onPress={() => handleToggleSerie(s.numero)}
              style={[
                styles.checkBtn,
                s.completada && styles.checkBtnDone,
              ]}
              hitSlop={6}
            >
              <AppIcon
                name="check"
                size={14}
                color={s.completada ? COLORS.mintTextDark : COLORS.textMuted}
                strokeWidth={2.6}
              />
            </Pressable>
          </View>
        ))}

        <Pressable
          onPress={() => agregarSerieEjercicio(ejercicioActual.id)}
          style={({ pressed }) => [styles.addSetButton, pressed && styles.pressed]}
        >
          <AppIcon name="plus" size={14} color={COLORS.mint} />
          <Text style={styles.addSetText}>Agregar serie</Text>
        </Pressable>
      </View>

      {/* Siguiente ejercicio */}
      <Pressable
        onPress={() => seleccionarEjercicioActivo(siguienteIdx)}
        style={({ pressed }) => [styles.nextCard, pressed && styles.pressed]}
      >
        <View style={styles.nextLeft}>
          <Text style={styles.nextEyebrow}>SIGUIENTE</Text>
          <Text style={styles.nextTitle}>
            {siguienteEjercicio.nombre} · {siguienteEjercicio.seriesResumen}
          </Text>
        </View>
        <AppIcon name="chevron-right" size={16} color={COLORS.mint} />
      </Pressable>

      {/* Finalizar ejercicio */}
      <Pressable
        onPress={handleFinalizar}
        style={({ pressed }) => [styles.finishButton, pressed && styles.pressed]}
      >
        <Text style={styles.finishButtonText}>Finalizar ejercicio</Text>
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.84,
  },
  restCard: {
    backgroundColor: COLORS.mint,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  restTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  restEyebrow: {
    color: COLORS.mintTextDark,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    opacity: 0.8,
  },
  restTimer: {
    color: COLORS.mintTextDark,
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 40,
  },
  playPauseBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: COLORS.mintTextDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  restPill: {
    backgroundColor: 'rgba(7, 19, 14, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  restPillText: {
    color: COLORS.mintTextDark,
    fontSize: 11,
    fontWeight: '800',
  },
  setsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 8,
  },
  setsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 4,
  },
  colHeader: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  colSerie: {
    width: 42,
    alignItems: 'flex-start',
  },
  colPrev: {
    flex: 1,
  },
  colInput: {
    width: 60,
    paddingHorizontal: 3,
    textAlign: 'center',
  },
  colCheck: {
    width: 34,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: COLORS.cardAlt,
  },
  setRowDone: {
    backgroundColor: 'rgba(18, 61, 49, 0.65)',
  },
  serieNumBadge: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serieNumBadgeDone: {
    backgroundColor: COLORS.mint,
  },
  serieNumText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  serieNumTextDone: {
    color: COLORS.mintTextDark,
    fontWeight: '800',
  },
  prevText: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  setInput: {
    height: 30,
    borderRadius: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 0,
  },
  setInputDone: {
    borderColor: 'rgba(53, 242, 165, 0.4)',
  },
  checkBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  checkBtnDone: {
    backgroundColor: COLORS.mint,
  },
  addSetButton: {
    marginTop: 4,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addSetText: {
    color: COLORS.mint,
    fontSize: 12,
    fontWeight: '700',
  },
  nextCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nextLeft: {
    gap: 2,
  },
  nextEyebrow: {
    color: COLORS.mint,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  nextTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
  },
  finishButton: {
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishButtonText: {
    color: COLORS.mintTextDark,
    fontSize: 13,
    fontWeight: '800',
  },
});
