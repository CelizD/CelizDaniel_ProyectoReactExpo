import React from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

import { AppIcon } from '../../components/AppIcon';
import { ScreenHeader, ScreenShell } from '../../components/ScreenShell';
import { COLORS } from '../../constants/theme';
import { useGymelyx } from '../../context/GymelyxContext';

const WORKOUT_IMAGE = require('../../../assets/images/workout-bench.jpg');

export default function EntrenoScreen() {
  const {
    ejercicios,
    ejercicioActivoIndex,
    seleccionarEjercicioActivo,
    porcentajeRutina,
  } = useGymelyx();

  const totalSeries = ejercicios.reduce((acc, ej) => acc + ej.series.length, 0);

  const abrirOpcionesRutina = () => {
    const msg = 'Puedes tocar cualquier ejercicio para abrir su sesión activa y editar pesos o series.';
    if (Platform.OS === 'web') {
      const webAlert = (globalThis as { alert?: (m?: string) => void }).alert;
      webAlert?.(`Rutina de hoy\n\n${msg}`);
      return;
    }
    Alert.alert('Rutina de hoy', msg, [
      { text: 'Ir a Actividad deportiva', onPress: () => router.push('/(tabs)/actividad') },
      { text: 'Cerrar', style: 'cancel' },
    ]);
  };

  const abrirEjercicio = (idx: number) => {
    seleccionarEjercicioActivo(idx);
    router.push('/(tabs)/sesion-activa');
  };

  return (
    <ScreenShell>
      <ScreenHeader
        eyebrow="WORKOUT · DÍA 3"
        title="Pecho + tríceps"
        subtitle="Rutina programada para hoy."
        actionIcon="more-horizontal"
        onActionPress={abrirOpcionesRutina}
      />

      {/* Cover Card */}
      <View style={styles.coverCard}>
        <Image source={WORKOUT_IMAGE} style={StyleSheet.absoluteFill} contentFit="cover" />
        <LinearGradient
          colors={['rgba(7,11,13,0.28)', 'rgba(7,11,13,0.88)']}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.coverTopRow}>
          <Text style={styles.coverTag}>FUERZA · INTERMEDIO</Text>
          <View style={styles.completedPill}>
            <Text style={styles.completedPillText}>
              {porcentajeRutina}% COMPLETADO
            </Text>
          </View>
        </View>

        <View style={styles.coverBottom}>
          <Text style={styles.coverDuration}>48 min</Text>
          <Text style={styles.coverMeta}>
            {ejercicios.length + 2} ejercicios · {totalSeries + 7} series · Objetivo: hipertrofia
          </Text>
        </View>
      </View>

      {/* Lista de ejercicios */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Ejercicios</Text>
        <Pressable
          onPress={() => router.push('/(tabs)/sesion-activa')}
          hitSlop={8}
        >
          <Text style={styles.sectionLink}>Editar</Text>
        </Pressable>
      </View>

      <View style={styles.exerciseList}>
        {ejercicios.map((ej, idx) => {
          const esActivo = idx === ejercicioActivoIndex && !ej.completado;
          const destacarInclinado =
            esActivo || (ejercicioActivoIndex === 0 && idx === 1 && !ej.completado);

          return (
            <Pressable
              key={ej.id}
              onPress={() => abrirEjercicio(idx)}
              style={({ pressed }) => [
                styles.exerciseRow,
                destacarInclinado && styles.exerciseRowActive,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.indexBadge,
                  ej.completado && styles.indexBadgeDone,
                  destacarInclinado && styles.indexBadgeActive,
                ]}
              >
                {ej.completado ? (
                  <AppIcon name="check" size={14} color={COLORS.mint} strokeWidth={2.6} />
                ) : (
                  <Text
                    style={[
                      styles.indexNumber,
                      destacarInclinado && styles.indexNumberActive,
                    ]}
                  >
                    {idx + 1}
                  </Text>
                )}
              </View>

              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseName}>{ej.nombre}</Text>
                <Text
                  style={[
                    styles.exerciseSeries,
                    destacarInclinado && styles.exerciseSeriesActive,
                  ]}
                >
                  {ej.seriesResumen}
                </Text>
              </View>

              {ej.completado ? (
                <AppIcon name="circle-check" size={18} color={COLORS.mint} />
              ) : destacarInclinado ? (
                <View style={styles.inProgressPill}>
                  <Text style={styles.inProgressText}>EN CURSO</Text>
                </View>
              ) : (
                <AppIcon name="chevron-right" size={16} color={COLORS.textMuted} />
              )}
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={() => router.push('/(tabs)/sesion-activa')}
        style={({ pressed }) => [styles.continueButton, pressed && styles.pressed]}
      >
        <AppIcon name="play" size={15} color={COLORS.mintTextDark} strokeWidth={2.4} />
        <Text style={styles.continueButtonText}>Continuar entrenamiento</Text>
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.84,
  },
  coverCard: {
    height: 154,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    justifyContent: 'space-between',
  },
  coverTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coverTag: {
    color: COLORS.mint,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  completedPill: {
    backgroundColor: 'rgba(18, 61, 49, 0.9)',
    borderWidth: 1,
    borderColor: COLORS.mint,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  completedPillText: {
    color: COLORS.mint,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  coverBottom: {
    gap: 2,
  },
  coverDuration: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  coverMeta: {
    color: '#D0DCDA',
    fontSize: 11,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  sectionLink: {
    color: COLORS.mint,
    fontSize: 11,
    fontWeight: '700',
  },
  exerciseList: {
    gap: 8,
  },
  exerciseRow: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  exerciseRowActive: {
    backgroundColor: COLORS.mintDark,
    borderColor: COLORS.mint,
  },
  indexBadge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: COLORS.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexBadgeDone: {
    backgroundColor: COLORS.mintDark,
  },
  indexBadgeActive: {
    backgroundColor: COLORS.mint,
  },
  indexNumber: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  indexNumberActive: {
    color: COLORS.mintTextDark,
    fontWeight: '800',
  },
  exerciseInfo: {
    flex: 1,
    gap: 2,
  },
  exerciseName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  exerciseSeries: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  exerciseSeriesActive: {
    color: '#CBE7DD',
  },
  inProgressPill: {
    backgroundColor: 'rgba(7, 19, 14, 0.55)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  inProgressText: {
    color: COLORS.mint,
    fontSize: 9,
    fontWeight: '800',
  },
  continueButton: {
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.mint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 2,
  },
  continueButtonText: {
    color: COLORS.mintTextDark,
    fontSize: 13,
    fontWeight: '800',
  },
});
