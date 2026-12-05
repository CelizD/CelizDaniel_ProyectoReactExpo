import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppIcon } from '../../components/AppIcon';
import {
  ScreenHeader,
  ScreenShell,
  SegmentedSelector,
} from '../../components/ScreenShell';
import { COLORS } from '../../constants/theme';
import { MetaObjetivo, useGymelyx } from '../../context/GymelyxContext';

const CATEGORIAS = ['Diarios', 'Semanales', 'Logros'] as const;
type Categoria = (typeof CATEGORIAS)[number];

export default function ObjetivosScreen() {
  const {
    usuario,
    totalesNutricion,
    vasosAgua,
    metasPersonalizadas,
    agregarMetaPersonalizada,
  } = useGymelyx();

  const [categoria, setCategoria] = useState<Categoria>('Diarios');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [nuevoTitulo, setNuevoTitulo] = useState('');
  const [nuevoDetalle, setNuevoDetalle] = useState('');

  const metasBase: MetaObjetivo[] = useMemo(() => {
    const progProt = Math.min(
      1,
      totalesNutricion.proteina / totalesNutricion.metaProteina
    );
    const progAgua = Math.min(1, vasosAgua / 8);

    return [
      {
        id: 'meta-prot',
        categoria: 'Diarios',
        icono: 'beef',
        titulo: 'Proteína diaria',
        detalle: `${totalesNutricion.proteina} de ${totalesNutricion.metaProteina} g hoy`,
        estado: `${Math.round(progProt * 100)}%`,
        progreso: progProt,
      },
      {
        id: 'meta-entreno-4',
        categoria: 'Diarios',
        icono: 'dumbbell',
        titulo: 'Entrenar 4 días',
        detalle: '3 de 4 sesiones completadas',
        estado: '3/4',
        progreso: 0.75,
      },
      {
        id: 'meta-agua',
        categoria: 'Diarios',
        icono: 'droplets',
        titulo: 'Agua',
        detalle: `${totalesNutricion.litrosAgua.toFixed(1).replace('.', ',')} de 2,4 L (${vasosAgua}/8 vasos)`,
        estado: `${Math.round(progAgua * 100)}%`,
        progreso: progAgua,
      },
      {
        id: 'sem-volumen',
        categoria: 'Semanales',
        icono: 'dumbbell',
        titulo: 'Volumen semanal',
        detalle: '14.200 de 16.000 kg levantados',
        estado: '89%',
        progreso: 0.89,
      },
      {
        id: 'sem-cardio',
        categoria: 'Semanales',
        icono: 'target',
        titulo: '25 km de cardio',
        detalle: '18,6 de 25 km acumulados',
        estado: '74%',
        progreso: 0.74,
      },
      {
        id: 'logro-banca',
        categoria: 'Logros',
        icono: 'trophy',
        titulo: 'Récord Press banca · 85 kg',
        detalle: 'Superado esta semana (+5 kg)',
        estado: 'Logrado',
        progreso: 1,
      },
      {
        id: 'logro-racha',
        categoria: 'Logros',
        icono: 'trophy',
        titulo: `Racha constante · ${usuario.rachaDias} días`,
        detalle: 'Meta oro: 14 días seguidos',
        estado: '86%',
        progreso: 0.86,
      },
    ];
  }, [totalesNutricion, vasosAgua, usuario.rachaDias]);

  const metasFiltradas = useMemo(() => {
    const todas = [...metasBase, ...metasPersonalizadas];
    return todas.filter((m) => m.categoria === categoria);
  }, [metasBase, metasPersonalizadas, categoria]);

  const crearMeta = () => {
    if (!nuevoTitulo.trim()) return;
    agregarMetaPersonalizada(
      nuevoTitulo.trim(),
      nuevoDetalle.trim() || 'Meta diaria personalizada'
    );
    setNuevoTitulo('');
    setNuevoDetalle('');
    setCategoria('Diarios');
    setModalAbierto(false);
  };

  return (
    <ScreenShell>
      <ScreenHeader
        eyebrow="TARGETS"
        title="Objetivos"
        subtitle="Lo que haces hoy mueve estas metas."
        actionIcon="settings-2"
        onActionPress={() => setModalAbierto(true)}
      />

      <SegmentedSelector
        options={CATEGORIAS}
        selected={categoria}
        onSelect={setCategoria}
      />

      {/* Objetivo principal (Mint) */}
      <View style={styles.mainGoalCard}>
        <View style={styles.mainGoalTopRow}>
          <View style={styles.targetIconWrap}>
            <AppIcon name="target" size={18} color={COLORS.mint} />
          </View>
          <View style={styles.streakTag}>
            <Text style={styles.streakTagText}>
              RACHA · {usuario.rachaDias} DÍAS
            </Text>
          </View>
        </View>

        <View style={styles.mainGoalBody}>
          <View style={styles.mainGoalLeft}>
            <Text style={styles.mainGoalSub}>Objetivo atlético</Text>
            <Text style={styles.mainGoalTitle}>Consistencia semanal</Text>
          </View>
          <Text style={styles.mainGoalPct}>78%</Text>
        </View>

        <View style={styles.mainGoalTrack}>
          <View style={[styles.mainGoalFill, { width: '78%' }]} />
        </View>
      </View>

      {/* Lista de metas activas */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Metas activas</Text>
        <Text style={styles.sectionCount}>{metasFiltradas.length} metas</Text>
      </View>

      <View style={styles.goalsList}>
        {metasFiltradas.map((meta) => (
          <View key={meta.id} style={styles.goalCard}>
            <View style={styles.goalTopRow}>
              <View style={styles.goalIconBox}>
                <AppIcon name={meta.icono} size={16} color={COLORS.mint} />
              </View>
              <View style={styles.goalInfo}>
                <Text style={styles.goalTitle}>{meta.titulo}</Text>
                <Text style={styles.goalDetail}>{meta.detalle}</Text>
              </View>
              <Text style={styles.goalStatus}>{meta.estado}</Text>
            </View>

            <View style={styles.goalTrack}>
              <View
                style={[
                  styles.goalFill,
                  { width: `${Math.round(meta.progreso * 100)}%` },
                ]}
              />
            </View>
          </View>
        ))}
      </View>

      <Pressable
        onPress={() => setModalAbierto(true)}
        style={({ pressed }) => [styles.newGoalBtn, pressed && styles.pressed]}
      >
        <AppIcon name="plus" size={16} color={COLORS.mintTextDark} strokeWidth={2.5} />
        <Text style={styles.newGoalBtnText}>Nuevo objetivo</Text>
      </Pressable>

      {/* Modal para crear objetivo */}
      <Modal
        visible={modalAbierto}
        transparent
        animationType="fade"
        onRequestClose={() => setModalAbierto(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nuevo objetivo diario</Text>
            <Text style={styles.modalSubtitle}>
              Define una meta clara para medir tu consistencia en Gymelyx.
            </Text>

            <View style={styles.modalField}>
              <Text style={styles.modalLabel}>TÍTULO DEL OBJETIVO</Text>
              <TextInput
                value={nuevoTitulo}
                onChangeText={setNuevoTitulo}
                placeholder="Ej. Dormir 8 horas o 10.000 pasos"
                placeholderTextColor={COLORS.textMuted}
                style={styles.modalInput}
              />
            </View>

            <View style={styles.modalField}>
              <Text style={styles.modalLabel}>DETALLE O META</Text>
              <TextInput
                value={nuevoDetalle}
                onChangeText={setNuevoDetalle}
                placeholder="Ej. Descanso profundo antes de las 23:30"
                placeholderTextColor={COLORS.textMuted}
                style={styles.modalInput}
              />
            </View>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setModalAbierto(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable onPress={crearMeta} style={styles.modalSaveBtn}>
                <Text style={styles.modalSaveText}>Guardar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.84,
  },
  mainGoalCard: {
    backgroundColor: COLORS.mint,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  mainGoalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  targetIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.mintTextDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakTag: {
    backgroundColor: 'rgba(7, 19, 14, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  streakTagText: {
    color: COLORS.mintTextDark,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  mainGoalBody: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  mainGoalLeft: {
    gap: 2,
  },
  mainGoalSub: {
    color: COLORS.mintTextDark,
    fontSize: 11,
    fontWeight: '600',
    opacity: 0.78,
  },
  mainGoalTitle: {
    color: COLORS.mintTextDark,
    fontSize: 19,
    fontWeight: '800',
  },
  mainGoalPct: {
    color: COLORS.mintTextDark,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  mainGoalTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(7, 19, 14, 0.18)',
    overflow: 'hidden',
  },
  mainGoalFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.mintTextDark,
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
  sectionCount: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  goalsList: {
    gap: 8,
  },
  goalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 10,
  },
  goalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  goalIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.mintDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalInfo: {
    flex: 1,
    gap: 2,
  },
  goalTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  goalDetail: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  goalStatus: {
    color: COLORS.mint,
    fontSize: 12,
    fontWeight: '800',
  },
  goalTrack: {
    height: 5,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.mint,
  },
  newGoalBtn: {
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.mint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 2,
  },
  newGoalBtnText: {
    color: COLORS.mintTextDark,
    fontSize: 13,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    gap: 12,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },
  modalSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  modalField: {
    gap: 5,
  },
  modalLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  modalInput: {
    height: 42,
    borderRadius: 10,
    backgroundColor: COLORS.cardAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    color: COLORS.text,
    fontSize: 13,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  modalCancelBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: COLORS.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  modalSaveBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: {
    color: COLORS.mintTextDark,
    fontSize: 13,
    fontWeight: '800',
  },
});
