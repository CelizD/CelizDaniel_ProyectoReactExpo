import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { AppIcon, IconName } from '../../components/AppIcon';
import {
  ScreenHeader,
  ScreenShell,
  SegmentedSelector,
} from '../../components/ScreenShell';
import { COLORS } from '../../constants/theme';
import { useGymelyx } from '../../context/GymelyxContext';

const DEPORTES = ['Running', 'Fútbol', 'Ciclismo'] as const;
type Deporte = (typeof DEPORTES)[number];

const RUNNING_IMAGE = require('../../../assets/images/running-night.jpg');

const FICHA_DEPORTE: Record<
  Deporte,
  { ruta: string; principal: string; metricas: string; icono: IconName }
> = {
  Running: {
    ruta: 'Ruta del Retiro',
    principal: '6,4 km',
    metricas: '42:18 tiempo · 6:34 / km · 510 kcal',
    icono: 'person-standing',
  },
  Fútbol: {
    ruta: 'Cancha Norte · Fútbol 7',
    principal: '68 min',
    metricas: '8,1 km recorridos · 154 ppm · 740 kcal',
    icono: 'goal',
  },
  Ciclismo: {
    ruta: 'Anillo Verde Ciclista',
    principal: '18,5 km',
    metricas: '46:10 tiempo · 24,1 km/h · 480 kcal',
    icono: 'bike',
  },
};

const ICONO_DEPORTE: Record<Deporte, IconName> = {
  Running: 'person-standing',
  Fútbol: 'goal',
  Ciclismo: 'bike',
};

export default function ActividadScreen() {
  const { actividades, registrarActividadRapida } = useGymelyx();
  const [deporteSeleccionado, setDeporteSeleccionado] = useState<Deporte>('Running');
  const [mostrarSoloDeporte, setMostrarSoloDeporte] = useState(false);

  const ficha = FICHA_DEPORTE[deporteSeleccionado];

  const iniciarActividad = () => {
    registrarActividadRapida(deporteSeleccionado);
    const msg = `Se registró tu sesión de ${deporteSeleccionado} y se sumó a tu actividad de hoy.`;
    if (Platform.OS === 'web') {
      const webAlert = (globalThis as { alert?: (m?: string) => void }).alert;
      webAlert?.(`Actividad iniciada\n\n${msg}`);
      return;
    }
    Alert.alert('Actividad registrada', msg);
  };

  const listaVisible = mostrarSoloDeporte
    ? actividades.filter((a) => a.deporte === deporteSeleccionado)
    : actividades;

  const kmSemanales = 18.6 + Math.max(0, actividades.length - 3) * 3.2;
  const pctSemanal = Math.min(100, Math.round((kmSemanales / 25) * 100));

  return (
    <ScreenShell>
      <ScreenHeader
        eyebrow="ACTIVIDAD"
        title="Running & fútbol"
        subtitle="Todo el movimiento también cuenta."
        actionIcon="plus"
        onActionPress={iniciarActividad}
      />

      <SegmentedSelector
        options={DEPORTES}
        selected={deporteSeleccionado}
        onSelect={setDeporteSeleccionado}
      />

      {/* Tarjeta destacada con imagen y GPS */}
      <View style={styles.featuredCard}>
        <Image source={RUNNING_IMAGE} style={StyleSheet.absoluteFill} contentFit="cover" />
        <LinearGradient
          colors={['rgba(7,11,13,0.2)', 'rgba(7,11,13,0.75)', 'rgba(7,11,13,0.96)']}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.featuredTop}>
          <View style={styles.gpsPill}>
            <AppIcon name="radio" size={12} color={COLORS.mintTextDark} />
            <Text style={styles.gpsText}>GPS LISTO</Text>
          </View>
          <Text style={styles.routeLabel}>{ficha.ruta}</Text>
        </View>

        <View style={styles.featuredBottom}>
          <Text style={styles.distanceValue}>{ficha.principal}</Text>
          <Text style={styles.distanceMeta}>{ficha.metricas}</Text>

          <Pressable
            onPress={iniciarActividad}
            style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
          >
            <AppIcon name="play" size={14} color={COLORS.mintTextDark} strokeWidth={2.4} />
            <Text style={styles.startButtonText}>Iniciar actividad</Text>
          </Pressable>
        </View>
      </View>

      {/* Actividad reciente */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Actividad reciente</Text>
        <Pressable
          onPress={() => setMostrarSoloDeporte((prev) => !prev)}
          hitSlop={8}
        >
          <Text style={styles.sectionLink}>
            {mostrarSoloDeporte ? 'Ver todas' : `Filtrar ${deporteSeleccionado}`}
          </Text>
        </Pressable>
      </View>

      <View style={styles.recentList}>
        {listaVisible.slice(0, 4).map((act) => (
          <View key={act.id} style={styles.recentRow}>
            <View
              style={[
                styles.sportIconBox,
                act.destacada && styles.sportIconBoxActive,
              ]}
            >
              <AppIcon
                name={ICONO_DEPORTE[act.deporte]}
                size={16}
                color={act.destacada ? COLORS.mint : COLORS.textSecondary}
              />
            </View>

            <View style={styles.recentInfo}>
              <Text style={styles.recentTitle}>{act.titulo}</Text>
              <Text style={styles.recentSub}>{act.detalle}</Text>
            </View>

            <Text style={styles.recentKcal}>{act.kcal} kcal</Text>
          </View>
        ))}
      </View>

      {/* Barra resumen semanal */}
      <View style={styles.weeklyBar}>
        <View style={styles.weeklyLeft}>
          <AppIcon name="route" size={15} color={COLORS.mint} />
          <Text style={styles.weeklyText}>
            {kmSemanales.toFixed(1).replace('.', ',')} de 25 km esta semana
          </Text>
        </View>
        <Text style={styles.weeklyPct}>{pctSemanal}%</Text>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.84,
  },
  featuredCard: {
    height: 196,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    justifyContent: 'space-between',
  },
  featuredTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gpsPill: {
    backgroundColor: COLORS.mint,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  gpsText: {
    color: COLORS.mintTextDark,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  routeLabel: {
    color: '#D5E0DE',
    fontSize: 11,
    fontWeight: '600',
  },
  featuredBottom: {
    gap: 6,
  },
  distanceValue: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.7,
    lineHeight: 35,
  },
  distanceMeta: {
    color: '#C7D3D0',
    fontSize: 11,
  },
  startButton: {
    marginTop: 4,
    height: 40,
    borderRadius: 11,
    backgroundColor: COLORS.mint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  startButtonText: {
    color: COLORS.mintTextDark,
    fontSize: 12,
    fontWeight: '800',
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
  recentList: {
    gap: 8,
  },
  recentRow: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sportIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sportIconBoxActive: {
    backgroundColor: COLORS.mintDark,
  },
  recentInfo: {
    flex: 1,
    gap: 2,
  },
  recentTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  recentSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  recentKcal: {
    color: COLORS.mint,
    fontSize: 12,
    fontWeight: '700',
  },
  weeklyBar: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weeklyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  weeklyText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  weeklyPct: {
    color: COLORS.mint,
    fontSize: 12,
    fontWeight: '800',
  },
});
