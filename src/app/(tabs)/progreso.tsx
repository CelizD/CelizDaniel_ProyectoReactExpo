import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AppIcon } from '../../components/AppIcon';
import {
  ScreenHeader,
  ScreenShell,
  SegmentedSelector,
} from '../../components/ScreenShell';
import { COLORS } from '../../constants/theme';
import { useGymelyx } from '../../context/GymelyxContext';

const PERIODOS = ['Semana', 'Mes', 'Año'] as const;
type Periodo = (typeof PERIODOS)[number];

const SERIES_GRAFICO: Record<
  Periodo,
  { etiquetas: string[]; alturas: number[]; delta: string; subtitulo: string }
> = {
  Semana: {
    etiquetas: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'HOY'],
    alturas: [82, 76, 72, 66, 60, 56, 48],
    delta: '↓ 2,4 kg',
    subtitulo: 'Datos de las últimas 5 semanas.',
  },
  Mes: {
    etiquetas: ['ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'HOY'],
    alturas: [92, 86, 80, 74, 67, 58, 48],
    delta: '↓ 4,1 kg',
    subtitulo: 'Evolución acumulada de los últimos 6 meses.',
  },
  Año: {
    etiquetas: ['T1', 'T2', 'T3', 'T4', 'T1', 'T2', 'HOY'],
    alturas: [96, 90, 82, 76, 68, 57, 48],
    delta: '↓ 6,8 kg',
    subtitulo: 'Resumen anual de composición corporal.',
  },
};

export default function ProgresoScreen() {
  const { usuario } = useGymelyx();
  const [periodo, setPeriodo] = useState<Periodo>('Semana');

  const datos = SERIES_GRAFICO[periodo];
  const pesoTexto = usuario.pesoActualKg.toFixed(1).replace('.', ',');

  const compartirResumen = () => {
    const msg = `Peso actual: ${pesoTexto} kg (${datos.delta}) · Récord Press banca: 85 kg.`;
    if (Platform.OS === 'web') {
      const webAlert = (globalThis as { alert?: (m?: string) => void }).alert;
      webAlert?.(`Compartir progreso\n\n${msg}`);
      return;
    }
    Alert.alert('Compartir progreso', msg);
  };

  return (
    <ScreenShell>
      <ScreenHeader
        eyebrow="ANALYTICS"
        title="Tu progreso"
        subtitle={datos.subtitulo}
        actionIcon="share-2"
        onActionPress={compartirResumen}
      />

      <SegmentedSelector
        options={PERIODOS}
        selected={periodo}
        onSelect={setPeriodo}
      />

      {/* Evolución de peso */}
      <View style={styles.weightCard}>
        <View style={styles.weightTopRow}>
          <View>
            <Text style={styles.cardEyebrow}>EVOLUCIÓN DE PESO</Text>
            <View style={styles.weightNumberRow}>
              <Text style={styles.weightValue}>{pesoTexto}</Text>
              <Text style={styles.weightUnit}>kg</Text>
            </View>
          </View>

          <View style={styles.deltaBadge}>
            <Text style={styles.deltaBadgeText}>{datos.delta}</Text>
          </View>
        </View>

        {/* Gráfico de 7 barras */}
        <View style={styles.chartArea}>
          {datos.alturas.map((pct, i) => {
            const esHoy = i === datos.alturas.length - 1;
            return (
              <View key={`${periodo}-${i}`} style={styles.barColumn}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { height: `${pct}%` },
                      esHoy && styles.barFillActive,
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, esHoy && styles.barLabelActive]}>
                  {datos.etiquetas[i]}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* 3 métricas corporales */}
      <View style={styles.bodyMetricsRow}>
        <View style={styles.bodyMetricCard}>
          <Text style={styles.bodyMetricLabel}>Grasa</Text>
          <Text style={styles.bodyMetricValue}>14,2%</Text>
          <Text style={styles.bodyMetricDelta}>−1,3%</Text>
        </View>

        <View style={styles.bodyMetricCard}>
          <Text style={styles.bodyMetricLabel}>Músculo</Text>
          <Text style={styles.bodyMetricValue}>34,8 kg</Text>
          <Text style={styles.bodyMetricDelta}>+0,9 kg</Text>
        </View>

        <View style={styles.bodyMetricCard}>
          <Text style={styles.bodyMetricLabel}>Cintura</Text>
          <Text style={styles.bodyMetricValue}>81 cm</Text>
          <Text style={styles.bodyMetricDelta}>−3 cm</Text>
        </View>
      </View>

      {/* Frente al mes pasado */}
      <Pressable
        onPress={() => router.push('/(tabs)/objetivos')}
        style={({ pressed }) => [styles.compareCard, pressed && styles.pressed]}
      >
        <View style={styles.compareHeader}>
          <Text style={styles.compareTitle}>Frente al mes pasado</Text>
          <Text style={styles.compareLink}>Ver objetivos</Text>
        </View>

        <View style={styles.compareGrid}>
          <View style={styles.compareItem}>
            <Text style={styles.compareValMint}>+18%</Text>
            <Text style={styles.compareSub}>Volumen</Text>
          </View>
          <View style={styles.compareDivider} />
          <View style={styles.compareItem}>
            <Text style={styles.compareVal}>+6</Text>
            <Text style={styles.compareSub}>Entrenos</Text>
          </View>
          <View style={styles.compareDivider} />
          <View style={styles.compareItem}>
            <Text style={styles.compareVal}>−1,1</Text>
            <Text style={styles.compareSub}>IMC</Text>
          </View>
        </View>
      </Pressable>

      {/* Tarjeta de Logro */}
      <Pressable
        onPress={() => router.push('/(tabs)/objetivos')}
        style={({ pressed }) => [styles.achievementCard, pressed && styles.pressed]}
      >
        <View style={styles.trophyCircle}>
          <AppIcon name="trophy" size={17} color={COLORS.mint} />
        </View>
        <View style={styles.achievementCopy}>
          <Text style={styles.achievementEyebrow}>LOGRO DESBLOQUEADO</Text>
          <Text style={styles.achievementTitle}>
            Nuevo récord: Press banca · 85 kg
          </Text>
        </View>
        <AppIcon name="chevron-right" size={16} color={COLORS.mint} />
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.85,
  },
  weightCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 14,
  },
  weightTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  cardEyebrow: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  weightNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
    marginTop: 2,
  },
  weightValue: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  weightUnit: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  deltaBadge: {
    backgroundColor: COLORS.mintDark,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  deltaBadgeText: {
    color: COLORS.mint,
    fontSize: 11,
    fontWeight: '800',
  },
  chartArea: {
    height: 108,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 6,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barTrack: {
    flex: 1,
    width: '100%',
    maxWidth: 26,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 8,
    backgroundColor: '#2B3E40',
  },
  barFillActive: {
    backgroundColor: COLORS.mint,
  },
  barLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  barLabelActive: {
    color: COLORS.mint,
  },
  bodyMetricsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  bodyMetricCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 2,
  },
  bodyMetricLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  bodyMetricValue: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  bodyMetricDelta: {
    color: COLORS.mint,
    fontSize: 10,
    fontWeight: '700',
  },
  compareCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },
  compareHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compareTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  compareLink: {
    color: COLORS.mint,
    fontSize: 11,
    fontWeight: '700',
  },
  compareGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compareItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  compareDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
  },
  compareValMint: {
    color: COLORS.mint,
    fontSize: 18,
    fontWeight: '800',
  },
  compareVal: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },
  compareSub: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  achievementCard: {
    backgroundColor: COLORS.mintDark,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(53, 242, 165, 0.35)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trophyCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(7, 19, 14, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementCopy: {
    flex: 1,
    gap: 2,
  },
  achievementEyebrow: {
    color: COLORS.mint,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  achievementTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
});
