import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';

import { AppIcon } from '../../components/AppIcon';
import {
  ScreenHeader,
  ScreenShell,
  SegmentedSelector,
} from '../../components/ScreenShell';
import { COLORS } from '../../constants/theme';
import { useGymelyx } from '../../context/GymelyxContext';

const OPCIONES_COMIDA = ['Desayuno', 'Comida', 'Cena'] as const;
type OpcionComida = (typeof OPCIONES_COMIDA)[number];

const FOOD_IMAGE = require('../../../assets/images/food-chicken.jpg');

function formatearUno(valor: number): string {
  return (Math.round(valor * 10) / 10).toString().replace('.', ',');
}

export default function RegistrarComidaScreen() {
  const params = useLocalSearchParams<{ tipo?: string }>();
  const { catalogoAlimentos, registrarComida } = useGymelyx();

  const tipoDesdeParam: OpcionComida =
    params.tipo === 'Desayuno' || params.tipo === 'Comida' || params.tipo === 'Cena'
      ? params.tipo
      : 'Comida';

  const [seleccionManual, setSeleccionManual] = useState<{
    paramRef: string | undefined;
    valor: OpcionComida;
  } | null>(null);

  const tipoSeleccionado: OpcionComida =
    seleccionManual && seleccionManual.paramRef === params.tipo
      ? seleccionManual.valor
      : tipoDesdeParam;

  const cambiarTipoSeleccionado = (nuevoTipo: OpcionComida) => {
    setSeleccionManual({ paramRef: params.tipo, valor: nuevoTipo });
  };

  const [busqueda, setBusqueda] = useState('');
  const [alimentoIdx, setAlimentoIdx] = useState(0);
  const [gramos, setGramos] = useState(180);
  const [hora, setHora] = useState('14:20');
  const [notas, setNotas] = useState('Cocinado con aceite de oliva');

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return catalogoAlimentos;
    return catalogoAlimentos.filter(
      (a) =>
        a.nombre.toLowerCase().includes(q) ||
        a.detalle.toLowerCase().includes(q)
    );
  }, [busqueda, catalogoAlimentos]);

  const alimentoActual =
    filtrados[alimentoIdx % Math.max(1, filtrados.length)] ?? catalogoAlimentos[0];

  const factor = gramos / 100;
  const kcalCalculadas = Math.round(alimentoActual.caloriasPor100g * factor);
  const proteinaCalculada = alimentoActual.proteinaPor100g * factor;
  const grasaCalculada = alimentoActual.grasaPor100g * factor;

  const cambiarAlimento = () => {
    setAlimentoIdx((prev) => (prev + 1) % Math.max(1, filtrados.length));
  };

  const escanearCodigoSimulado = () => {
    setBusqueda('');
    setAlimentoIdx((prev) => (prev + 1) % catalogoAlimentos.length);
    const msg = 'Alimento detectado y cargado en la ficha.';
    if (Platform.OS === 'web') {
      const webAlert = (globalThis as { alert?: (m?: string) => void }).alert;
      webAlert?.(`Escáner nutricional\n\n${msg}`);
      return;
    }
    Alert.alert('Escáner nutricional', msg);
  };

  const guardar = () => {
    registrarComida({
      tipo: tipoSeleccionado,
      alimento: alimentoActual,
      gramos,
      notas,
    });
    router.navigate('/(tabs)/nutricion');
  };

  return (
    <ScreenShell>
      <ScreenHeader
        eyebrow="ALIMENTACIÓN"
        title="Nueva comida"
        subtitle="Agrega alimentos y Gymelyx calcula el resto."
        actionIcon="scan-line"
        onActionPress={escanearCodigoSimulado}
      />

      <SegmentedSelector
        options={OPCIONES_COMIDA}
        selected={tipoSeleccionado}
        onSelect={cambiarTipoSeleccionado}
      />

      {/* Buscador */}
      <View style={styles.fieldBlock}>
        <Text style={styles.fieldLabel}>BUSCAR ALIMENTO</Text>
        <View style={styles.searchBox}>
          <AppIcon name="search" size={15} color={COLORS.textSecondary} />
          <TextInput
            value={busqueda}
            onChangeText={(txt) => {
              setBusqueda(txt);
              setAlimentoIdx(0);
            }}
            placeholder="Pechuga de pollo, avena, salmón..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
        </View>
      </View>

      {/* Seleccionado */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Seleccionado</Text>
        <Pressable onPress={cambiarAlimento} hitSlop={8}>
          <Text style={styles.sectionLink}>Cambiar</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={cambiarAlimento}
        style={({ pressed }) => [styles.selectedFoodCard, pressed && styles.pressed]}
      >
        <Image source={FOOD_IMAGE} style={styles.foodThumb} contentFit="cover" />
        <View style={styles.foodInfo}>
          <Text style={styles.foodName}>{alimentoActual.nombre}</Text>
          <Text style={styles.foodSub}>
            {alimentoActual.caloriasPor100g} kcal · {alimentoActual.proteinaPor100g} g P por 100 g
          </Text>
        </View>
        <View style={styles.checkBadge}>
          <AppIcon name="check" size={14} color={COLORS.mintTextDark} strokeWidth={2.8} />
        </View>
      </Pressable>

      {/* Cantidad y Hora */}
      <View style={styles.twoColRow}>
        <View style={styles.colQuantity}>
          <Text style={styles.fieldLabel}>CANTIDAD</Text>
          <View style={styles.stepperBox}>
            <Pressable
              onPress={() => setGramos((g) => Math.max(20, g - 20))}
              style={styles.stepCircle}
              hitSlop={6}
            >
              <Text style={styles.stepSymbol}>−</Text>
            </Pressable>
            <Text style={styles.gramsText}>{gramos} g</Text>
            <Pressable
              onPress={() => setGramos((g) => Math.min(1000, g + 20))}
              style={[styles.stepCircle, styles.stepCircleMint]}
              hitSlop={6}
            >
              <Text style={[styles.stepSymbol, styles.stepSymbolDark]}>+</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.colTime}>
          <Text style={styles.fieldLabel}>HORA</Text>
          <View style={styles.timeBox}>
            <TextInput
              value={hora}
              onChangeText={setHora}
              style={styles.timeInput}
              maxLength={5}
            />
          </View>
        </View>
      </View>

      {/* 3 tarjetas de cálculo en vivo */}
      <View style={styles.calcRow}>
        <View style={styles.calcCard}>
          <Text style={styles.calcLabel}>Calorías</Text>
          <Text style={styles.calcValMint}>{kcalCalculadas}</Text>
          <Text style={styles.calcUnit}>kcal</Text>
        </View>

        <View style={styles.calcCard}>
          <Text style={styles.calcLabel}>Proteína</Text>
          <Text style={styles.calcVal}>{formatearUno(proteinaCalculada)}</Text>
          <Text style={styles.calcUnit}>gramos</Text>
        </View>

        <View style={styles.calcCard}>
          <Text style={styles.calcLabel}>Grasas</Text>
          <Text style={styles.calcVal}>{formatearUno(grasaCalculada)}</Text>
          <Text style={styles.calcUnit}>gramos</Text>
        </View>
      </View>

      {/* Notas */}
      <View style={styles.fieldBlock}>
        <Text style={styles.fieldLabel}>NOTAS</Text>
        <View style={styles.notesBox}>
          <AppIcon name="notebook-pen" size={15} color={COLORS.textSecondary} />
          <TextInput
            value={notas}
            onChangeText={setNotas}
            placeholder="Agrega una nota opcional..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.notesInput}
          />
        </View>
      </View>

      <Pressable
        onPress={guardar}
        style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
      >
        <Text style={styles.saveButtonText}>Guardar comida</Text>
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.84,
  },
  fieldBlock: {
    gap: 5,
  },
  fieldLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  searchBox: {
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    paddingVertical: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  sectionLink: {
    color: COLORS.mint,
    fontSize: 11,
    fontWeight: '700',
  },
  selectedFoodCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  foodThumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: COLORS.cardAlt,
  },
  foodInfo: {
    flex: 1,
    gap: 2,
  },
  foodName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  foodSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  colQuantity: {
    flex: 1.5,
    gap: 5,
  },
  colTime: {
    flex: 1,
    gap: 5,
  },
  stepperBox: {
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleMint: {
    backgroundColor: COLORS.mint,
  },
  stepSymbol: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  stepSymbolDark: {
    color: COLORS.mintTextDark,
  },
  gramsText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  timeBox: {
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  timeInput: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    width: '100%',
    paddingVertical: 0,
  },
  calcRow: {
    flexDirection: 'row',
    gap: 8,
  },
  calcCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 2,
  },
  calcLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  calcValMint: {
    color: COLORS.mint,
    fontSize: 18,
    fontWeight: '800',
  },
  calcVal: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },
  calcUnit: {
    color: COLORS.textMuted,
    fontSize: 9,
  },
  notesBox: {
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notesInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    paddingVertical: 0,
  },
  saveButton: {
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  saveButtonText: {
    color: COLORS.mintTextDark,
    fontSize: 13,
    fontWeight: '800',
  },
});
