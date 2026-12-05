import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';

import { AppIcon } from '../../components/AppIcon';
import { ScreenHeader, ScreenShell } from '../../components/ScreenShell';
import { COLORS } from '../../constants/theme';
import { useGymelyx } from '../../context/GymelyxContext';
import { enviarNotificacionPrueba } from '../../services/notificationService';

function formatearMiles(valor: number): string {
  return valor.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatearDecimal(valor: number): string {
  return valor.toFixed(1).replace('.', ',');
}

export default function InicioScreen() {
  const {
    usuario,
    totalesNutricion,
    minutosEntrenoHoy,
    porcentajeRutina,
  } = useGymelyx();

  const puntuacionDiaria = Math.min(
    99,
    Math.round(66 + (porcentajeRutina / 100) * 25)
  );
  const radio = 24;
  const circunferencia = 2 * Math.PI * radio;
  const dashOffset = circunferencia * (1 - puntuacionDiaria / 100);

  return (
    <ScreenShell>
      <ScreenHeader
        eyebrow="SÁBADO 26 · SEPTIEMBRE"
        title={`Hola, ${usuario.nombre}`}
        subtitle="Tu día va mejor que la semana pasada."
        actionIcon="bell"
        onActionPress={() => void enviarNotificacionPrueba()}
      />

      {/* Tarjeta Puntuación Diaria (Mint) */}
      <Pressable
        onPress={() => router.push('/(tabs)/objetivos')}
        style={({ pressed }) => [styles.scoreCard, pressed && styles.pressed]}
      >
        <View style={styles.scoreTopRow}>
          <View style={styles.scoreLeft}>
            <Text style={styles.scoreEyebrow}>PUNTUACIÓN DIARIA</Text>
            <View style={styles.scoreValueRow}>
              <Text style={styles.scoreNumber}>{puntuacionDiaria}</Text>
              <View style={styles.deltaPill}>
                <Text style={styles.deltaText}>↗ +9 pts esta semana</Text>
              </View>
            </View>
          </View>

          <View style={styles.ringWrap}>
            <Svg width={58} height={58} viewBox="0 0 58 58">
              <Circle
                cx="29"
                cy="29"
                r={radio}
                stroke="rgba(7, 19, 14, 0.18)"
                strokeWidth={5}
                fill="none"
              />
              <Circle
                cx="29"
                cy="29"
                r={radio}
                stroke={COLORS.mintTextDark}
                strokeWidth={5}
                strokeDasharray={`${circunferencia} ${circunferencia}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                fill="none"
                rotation="-90"
                origin="29, 29"
              />
            </Svg>
            <Text style={styles.ringLabel}>{puntuacionDiaria}%</Text>
          </View>
        </View>

        <View style={styles.scoreProgressTrack}>
          <View
            style={[
              styles.scoreProgressFill,
              { width: `${puntuacionDiaria}%` },
            ]}
          />
        </View>
      </Pressable>

      {/* Fila de 3 métricas */}
      <View style={styles.metricsRow}>
        <Pressable
          onPress={() => router.push('/(tabs)/nutricion')}
          style={({ pressed }) => [styles.metricCard, pressed && styles.pressed]}
        >
          <Text style={styles.metricLabel}>Calorías</Text>
          <Text style={styles.metricValue}>
            {formatearMiles(totalesNutricion.calorias)}
          </Text>
          <Text style={styles.metricSub}>
            de {formatearMiles(totalesNutricion.metaCalorias)} kcal
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/(tabs)/actividad')}
          style={({ pressed }) => [styles.metricCard, pressed && styles.pressed]}
        >
          <Text style={styles.metricLabel}>Entreno</Text>
          <Text style={styles.metricValue}>{minutosEntrenoHoy} min</Text>
          <Text style={styles.metricSub}>Fuerza + cardio</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/(tabs)/nutricion')}
          style={({ pressed }) => [styles.metricCard, pressed && styles.pressed]}
        >
          <Text style={styles.metricLabel}>Agua</Text>
          <Text style={styles.metricValue}>
            {formatearDecimal(totalesNutricion.litrosAgua)} L
          </Text>
          <Text style={styles.metricSub}>Meta: 2,4 L</Text>
        </Pressable>
      </View>

      {/* Encabezado sección entrenamiento */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Entrenamiento de hoy</Text>
        <Pressable
          onPress={() => router.push('/(tabs)/entreno')}
          hitSlop={8}
        >
          <Text style={styles.sectionLink}>Ver rutina</Text>
        </Pressable>
      </View>

      {/* Tarjeta Pecho + tríceps */}
      <View style={styles.workoutCard}>
        <View style={styles.workoutTopRow}>
          <View style={styles.workoutTextCol}>
            <Text style={styles.workoutTitle}>Pecho + tríceps</Text>
            <Text style={styles.workoutMeta}>
              6 ejercicios · 48 min · Fuerza
            </Text>
          </View>
          <View style={styles.statusDotOuter}>
            <View style={styles.statusDotInner} />
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)/sesion-activa')}
          style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
        >
          <AppIcon name="play" size={15} color={COLORS.mintTextDark} strokeWidth={2.4} />
          <Text style={styles.startButtonText}>Comenzar entrenamiento</Text>
        </Pressable>
      </View>

      {/* Tarjeta de racha */}
      <Pressable
        onPress={() => router.push('/(tabs)/objetivos')}
        style={({ pressed }) => [styles.streakCard, pressed && styles.pressed]}
      >
        <View style={styles.streakIconWrap}>
          <AppIcon name="flame" size={18} color={COLORS.mint} />
        </View>
        <Text style={styles.streakText}>
          Racha de {usuario.rachaDias} días. Te falta poco para tu récord.
        </Text>
        <Text style={styles.streakBadge}>{usuario.rachaDias}</Text>
      </Pressable>

      {/* Acceso rápido a Actividad deportiva */}
      <Pressable
        onPress={() => router.push('/(tabs)/actividad')}
        style={({ pressed }) => [styles.quickActivityRow, pressed && styles.pressed]}
      >
        <View style={styles.quickActivityLeft}>
          <AppIcon name="route" size={16} color={COLORS.mint} />
          <Text style={styles.quickActivityText}>
            Actividad deportiva · Running & fútbol
          </Text>
        </View>
        <AppIcon name="chevron-right" size={16} color={COLORS.textSecondary} />
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.85,
  },
  scoreCard: {
    backgroundColor: COLORS.mint,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  scoreTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreLeft: {
    gap: 4,
    flex: 1,
  },
  scoreEyebrow: {
    color: COLORS.mintTextDark,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    opacity: 0.8,
  },
  scoreValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    flexWrap: 'wrap',
  },
  scoreNumber: {
    color: COLORS.mintTextDark,
    fontSize: 40,
    fontWeight: '800',
    lineHeight: 44,
    letterSpacing: -1,
  },
  deltaPill: {
    backgroundColor: 'rgba(7, 19, 14, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  deltaText: {
    color: COLORS.mintTextDark,
    fontSize: 10,
    fontWeight: '700',
  },
  ringWrap: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringLabel: {
    position: 'absolute',
    color: COLORS.mintTextDark,
    fontSize: 11,
    fontWeight: '800',
  },
  scoreProgressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(7, 19, 14, 0.16)',
    overflow: 'hidden',
  },
  scoreProgressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.mintTextDark,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 3,
  },
  metricLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '600',
  },
  metricValue: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 2,
  },
  metricSub: {
    color: COLORS.textMuted,
    fontSize: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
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
  workoutCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 14,
  },
  workoutTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  workoutTextCol: {
    gap: 3,
  },
  workoutTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  workoutMeta: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  statusDotOuter: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: COLORS.mintDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDotInner: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.mint,
  },
  startButton: {
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.mint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  startButtonText: {
    color: COLORS.mintTextDark,
    fontSize: 13,
    fontWeight: '800',
  },
  streakCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  streakIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.mintDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  streakBadge: {
    color: COLORS.mint,
    fontSize: 18,
    fontWeight: '800',
  },
  quickActivityRow: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quickActivityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quickActivityText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '600',
  },
});
