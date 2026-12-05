import React from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AppIcon, IconName } from '../../components/AppIcon';
import { ScreenHeader, ScreenShell } from '../../components/ScreenShell';
import { COLORS } from '../../constants/theme';
import { TipoComida, useGymelyx } from '../../context/GymelyxContext';

function formatearMiles(valor: number): string {
  return valor.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatearDecimal(valor: number): string {
  return valor.toFixed(1).replace('.', ',');
}

const ICONO_COMIDA: Record<TipoComida, IconName> = {
  Desayuno: 'sunrise',
  Comida: 'sun',
  Snack: 'apple',
  Cena: 'moon',
};

export default function NutricionScreen() {
  const { comidas, vasosAgua, agregarVasoAgua, restarVasoAgua, totalesNutricion } =
    useGymelyx();

  const restantes = Math.max(0, totalesNutricion.metaCalorias - totalesNutricion.calorias);
  const pctProteina = Math.min(
    100,
    Math.round((totalesNutricion.proteina / totalesNutricion.metaProteina) * 100)
  );
  const pctCarbos = Math.min(
    100,
    Math.round((totalesNutricion.carbos / totalesNutricion.metaCarbos) * 100)
  );
  const pctGrasa = Math.min(
    100,
    Math.round((totalesNutricion.grasa / totalesNutricion.metaGrasa) * 100)
  );

  const mostrarResumenHistorial = () => {
    const mensaje = `Promedio últimos 7 días: 2.210 kcal · 164 g proteína · 92% adherencia.`;
    if (Platform.OS === 'web') {
      const webAlert = (globalThis as { alert?: (msg?: string) => void }).alert;
      webAlert?.(`Historial nutricional\n\n${mensaje}`);
      return;
    }
    Alert.alert('Historial nutricional', mensaje);
  };

  const irARegistrar = (tipo?: TipoComida) => {
    const tipoDestino = tipo === 'Snack' ? 'Comida' : tipo ?? 'Comida';
    router.push({
      pathname: '/(tabs)/registrar-comida',
      params: { tipo: tipoDestino },
    });
  };

  return (
    <ScreenShell>
      <ScreenHeader
        eyebrow="NUTRICIÓN"
        title="Hoy"
        subtitle="Mantén tus macros cerca del objetivo."
        actionIcon="calendar-days"
        onActionPress={mostrarResumenHistorial}
      />

      {/* Balance calórico */}
      <View style={styles.balanceCard}>
        <View style={styles.balanceTopRow}>
          <View>
            <Text style={styles.balanceEyebrow}>CONSUMIDO</Text>
            <View style={styles.kcalRow}>
              <Text style={styles.kcalMain}>
                {formatearMiles(totalesNutricion.calorias)}
              </Text>
              <Text style={styles.kcalSub}>
                de {formatearMiles(totalesNutricion.metaCalorias)} kcal
              </Text>
            </View>
          </View>

          <View style={styles.remainingBadge}>
            <AppIcon name="flame" size={14} color={COLORS.mint} />
            <Text style={styles.remainingText}>
              {formatearMiles(restantes)} restantes
            </Text>
          </View>
        </View>

        {/* Barras de macros */}
        <View style={styles.macrosList}>
          <View style={styles.macroItem}>
            <View style={styles.macroLabelRow}>
              <Text style={styles.macroName}>Proteína</Text>
              <Text style={styles.macroVal}>
                {totalesNutricion.proteina} / {totalesNutricion.metaProteina} g
              </Text>
            </View>
            <View style={styles.macroTrack}>
              <View
                style={[
                  styles.macroFill,
                  { width: `${pctProteina}%`, backgroundColor: COLORS.mint },
                ]}
              />
            </View>
          </View>

          <View style={styles.macroItem}>
            <View style={styles.macroLabelRow}>
              <Text style={styles.macroName}>Carbohidratos</Text>
              <Text style={styles.macroVal}>
                {totalesNutricion.carbos} / {totalesNutricion.metaCarbos} g
              </Text>
            </View>
            <View style={styles.macroTrack}>
              <View
                style={[
                  styles.macroFill,
                  { width: `${pctCarbos}%`, backgroundColor: COLORS.gold },
                ]}
              />
            </View>
          </View>

          <View style={styles.macroItem}>
            <View style={styles.macroLabelRow}>
              <Text style={styles.macroName}>Grasas</Text>
              <Text style={styles.macroVal}>
                {totalesNutricion.grasa} / {totalesNutricion.metaGrasa} g
              </Text>
            </View>
            <View style={styles.macroTrack}>
              <View
                style={[
                  styles.macroFill,
                  { width: `${pctGrasa}%`, backgroundColor: COLORS.textSecondary },
                ]}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Sección Comidas */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Comidas</Text>
        <Pressable onPress={mostrarResumenHistorial} hitSlop={8}>
          <Text style={styles.sectionLink}>Ver historial</Text>
        </Pressable>
      </View>

      <View style={styles.mealsList}>
        {comidas.map((comida) => (
          <Pressable
            key={comida.tipo}
            onPress={() => irARegistrar(comida.tipo)}
            style={({ pressed }) => [styles.mealRow, pressed && styles.pressed]}
          >
            <View
              style={[
                styles.mealIconBox,
                comida.registrada && styles.mealIconBoxDone,
              ]}
            >
              <AppIcon
                name={ICONO_COMIDA[comida.tipo]}
                size={16}
                color={comida.registrada ? COLORS.mint : COLORS.textSecondary}
              />
            </View>

            <View style={styles.mealTextCol}>
              <Text style={styles.mealTitle}>{comida.tipo}</Text>
              <Text style={styles.mealDetail} numberOfLines={1}>
                {comida.detalle}
              </Text>
            </View>

            <Text
              style={[
                styles.mealKcal,
                !comida.registrada && styles.mealKcalPending,
              ]}
            >
              {comida.calorias} kcal
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Botón Registrar comida */}
      <Pressable
        onPress={() => irARegistrar('Comida')}
        style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
      >
        <AppIcon name="plus" size={16} color={COLORS.mintTextDark} strokeWidth={2.5} />
        <Text style={styles.primaryButtonText}>Registrar comida</Text>
      </Pressable>

      {/* Hidratación interactiva */}
      <View style={styles.hydrationCard}>
        <Pressable
          onPress={agregarVasoAgua}
          style={({ pressed }) => [styles.hydrationMainTap, pressed && styles.pressed]}
        >
          <View style={styles.hydrationLeft}>
            <AppIcon name="droplets" size={18} color={COLORS.mint} />
            <Text style={styles.hydrationText}>
              Agua · {vasosAgua} de 8 vasos
            </Text>
          </View>
          <Text style={styles.hydrationLiters}>
            {formatearDecimal(totalesNutricion.litrosAgua)} L
          </Text>
        </Pressable>

        <View style={styles.hydrationControls}>
          <Pressable
            onPress={restarVasoAgua}
            hitSlop={6}
            style={styles.waterStepBtn}
          >
            <Text style={styles.waterStepText}>−</Text>
          </Pressable>
          <Pressable
            onPress={agregarVasoAgua}
            hitSlop={6}
            style={styles.waterStepBtn}
          >
            <Text style={styles.waterStepText}>+</Text>
          </Pressable>
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.84,
  },
  balanceCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 14,
  },
  balanceTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  balanceEyebrow: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  kcalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 2,
  },
  kcalMain: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  kcalSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  remainingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.mintDark,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  remainingText: {
    color: COLORS.mint,
    fontSize: 11,
    fontWeight: '700',
  },
  macrosList: {
    gap: 10,
  },
  macroItem: {
    gap: 5,
  },
  macroLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  macroName: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '600',
  },
  macroVal: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  macroTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  macroFill: {
    height: '100%',
    borderRadius: 999,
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
  mealsList: {
    gap: 8,
  },
  mealRow: {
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
  mealIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealIconBoxDone: {
    backgroundColor: COLORS.mintDark,
  },
  mealTextCol: {
    flex: 1,
    gap: 2,
  },
  mealTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  mealDetail: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  mealKcal: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  mealKcalPending: {
    color: COLORS.textMuted,
  },
  primaryButton: {
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.mint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryButtonText: {
    color: COLORS.mintTextDark,
    fontSize: 13,
    fontWeight: '800',
  },
  hydrationCard: {
    backgroundColor: COLORS.mintDark,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(53, 242, 165, 0.28)',
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hydrationMainTap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hydrationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hydrationText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
  },
  hydrationLiters: {
    color: COLORS.mint,
    fontSize: 13,
    fontWeight: '800',
  },
  hydrationControls: {
    flexDirection: 'row',
    gap: 4,
  },
  waterStepBtn: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(7, 19, 14, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterStepText: {
    color: COLORS.mint,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 16,
  },
});
