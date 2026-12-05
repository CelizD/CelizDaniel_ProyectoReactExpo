import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';

import { AppIcon, IconName } from '../../components/AppIcon';
import { ScreenHeader, ScreenShell } from '../../components/ScreenShell';
import { COLORS } from '../../constants/theme';
import { useGymelyx } from '../../context/GymelyxContext';
import { enviarNotificacionPrueba } from '../../services/notificationService';
import { confirmarCierreSesion } from '../../services/sessionService';

const AVATAR_IMAGE = require('../../../assets/images/avatar-daniel.jpg');

function formatearMiles(valor: number): string {
  return valor.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function PerfilScreen() {
  const { usuario, actualizarDatosUsuario, cerrarSesionEstado } = useGymelyx();

  const [modalDatos, setModalDatos] = useState(false);
  const [modalQr, setModalQr] = useState(false);
  const [pesoInput, setPesoInput] = useState(usuario.pesoActualKg.toString());
  const [alturaInput, setAlturaInput] = useState(usuario.alturaCm.toString());
  const [objetivoInput, setObjetivoInput] = useState(usuario.objetivo);

  const guardarDatosPersonales = () => {
    const nuevoPeso = parseFloat(pesoInput.replace(',', '.'));
    const nuevaAltura = parseInt(alturaInput, 10);
    actualizarDatosUsuario({
      pesoActualKg: Number.isFinite(nuevoPeso) ? nuevoPeso : usuario.pesoActualKg,
      alturaCm: Number.isFinite(nuevaAltura) ? nuevaAltura : usuario.alturaCm,
      objetivo: objetivoInput.trim() || usuario.objetivo,
    });
    setModalDatos(false);
  };

  const manejarCerrarSesion = () => {
    confirmarCierreSesion(() => {
      cerrarSesionEstado();
      router.replace('/login');
    });
  };

  const filasConfiguracion: {
    id: string;
    icono: IconName;
    titulo: string;
    subtitulo: string;
    onPress: () => void;
  }[] = [
    {
      id: 'datos',
      icono: 'user-round',
      titulo: 'Datos personales',
      subtitulo: `${usuario.pesoActualKg.toFixed(1).replace('.', ',')} kg · ${usuario.alturaCm} cm · ${usuario.objetivo}`,
      onPress: () => {
        setPesoInput(usuario.pesoActualKg.toString());
        setAlturaInput(usuario.alturaCm.toString());
        setObjetivoInput(usuario.objetivo);
        setModalDatos(true);
      },
    },
    {
      id: 'preferencias',
      icono: 'activity',
      titulo: 'Preferencias de entrenamiento',
      subtitulo: 'Hipertrofia · 4 días por semana',
      onPress: () => router.push('/(tabs)/objetivos'),
    },
    {
      id: 'notificaciones',
      icono: 'bell',
      titulo: 'Notificaciones',
      subtitulo: 'Probar recordatorio inteligente',
      onPress: () => void enviarNotificacionPrueba(),
    },
    {
      id: 'dispositivos',
      icono: 'watch',
      titulo: 'Dispositivos conectados',
      subtitulo: 'GPS activo · Reloj deportivo',
      onPress: () => router.push('/(tabs)/actividad'),
    },
  ];

  const progresoXp = Math.min(100, Math.round(((usuario.xp % 3000) / 3000) * 100));

  return (
    <ScreenShell>
      <ScreenHeader
        eyebrow="CUENTA"
        title={usuario.nombreCompleto}
        subtitle="Tu perfil y configuración."
        actionIcon="settings"
        onActionPress={() => setModalDatos(true)}
      />

      {/* Tarjeta Perfil Atlético */}
      <View style={styles.athleteCard}>
        <View style={styles.athleteTopRow}>
          <Image source={AVATAR_IMAGE} style={styles.avatar} contentFit="cover" />

          <View style={styles.athleteInfo}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>
                ATLETA · NIVEL {usuario.nivel}
              </Text>
            </View>
            <Text style={styles.athleteName}>{usuario.nombreCompleto}</Text>
            <Text style={styles.athleteMember}>Miembro Premium desde 2024</Text>
          </View>

          <Pressable
            onPress={() => setModalQr(true)}
            style={({ pressed }) => [styles.qrBtn, pressed && styles.pressed]}
            hitSlop={6}
          >
            <AppIcon name="qr-code" size={17} color={COLORS.mint} />
          </Pressable>
        </View>

        <View style={styles.xpRow}>
          <View style={styles.xpTrack}>
            <View style={[styles.xpFill, { width: `${progresoXp}%` }]} />
          </View>
          <Text style={styles.xpLabel}>{formatearMiles(usuario.xp)} XP</Text>
        </View>
      </View>

      {/* 3 estadísticas */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>{usuario.entrenosTotales}</Text>
          <Text style={styles.statLabel}>Entrenos</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValMint}>{usuario.rachaDias} días</Text>
          <Text style={styles.statLabel}>Racha</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>{usuario.recordsTotales}</Text>
          <Text style={styles.statLabel}>Récords</Text>
        </View>
      </View>

      {/* Configuración */}
      <View style={styles.settingsCard}>
        {filasConfiguracion.map((item, idx) => (
          <Pressable
            key={item.id}
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.settingRow,
              idx < filasConfiguracion.length - 1 && styles.settingRowBorder,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.settingIconBox}>
              <AppIcon name={item.icono} size={15} color={COLORS.mint} />
            </View>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingTitle}>{item.titulo}</Text>
              <Text style={styles.settingSub}>{item.subtitulo}</Text>
            </View>
            <AppIcon name="chevron-right" size={16} color={COLORS.textMuted} />
          </Pressable>
        ))}
      </View>

      {/* Suscripción Premium */}
      <View style={styles.premiumCard}>
        <View style={styles.premiumLeft}>
          <View style={styles.crownBox}>
            <AppIcon name="crown" size={16} color={COLORS.mint} />
          </View>
          <View style={styles.premiumTextCol}>
            <Text style={styles.premiumTitle}>Gymelyx Premium</Text>
            <Text style={styles.premiumSub}>Renueva el 26 oct 2026</Text>
          </View>
        </View>
        <View style={styles.activePill}>
          <Text style={styles.activePillText}>ACTIVO</Text>
        </View>
      </View>

      {/* Cerrar sesión */}
      <Pressable
        onPress={manejarCerrarSesion}
        style={({ pressed }) => [styles.logoutBtn, pressed && styles.pressed]}
      >
        <AppIcon name="log-out" size={15} color={COLORS.danger} />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </Pressable>

      {/* Modal Datos Personales */}
      <Modal
        visible={modalDatos}
        transparent
        animationType="fade"
        onRequestClose={() => setModalDatos(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Datos personales</Text>

            <View style={styles.modalField}>
              <Text style={styles.modalLabel}>PESO ACTUAL (KG)</Text>
              <TextInput
                value={pesoInput}
                onChangeText={setPesoInput}
                keyboardType="decimal-pad"
                style={styles.modalInput}
              />
            </View>

            <View style={styles.modalField}>
              <Text style={styles.modalLabel}>ALTURA (CM)</Text>
              <TextInput
                value={alturaInput}
                onChangeText={setAlturaInput}
                keyboardType="number-pad"
                style={styles.modalInput}
              />
            </View>

            <View style={styles.modalField}>
              <Text style={styles.modalLabel}>OBJETIVO PRINCIPAL</Text>
              <TextInput
                value={objetivoInput}
                onChangeText={setObjetivoInput}
                style={styles.modalInput}
              />
            </View>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setModalDatos(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={guardarDatosPersonales}
                style={styles.modalSaveBtn}
              >
                <Text style={styles.modalSaveText}>Guardar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Pase QR */}
      <Modal
        visible={modalQr}
        transparent
        animationType="fade"
        onRequestClose={() => setModalQr(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.qrModalCard]}>
            <View style={styles.qrLargeBox}>
              <AppIcon name="qr-code" size={76} color={COLORS.mint} />
            </View>
            <Text style={styles.modalTitle}>Pase de acceso Gymelyx</Text>
            <Text style={styles.qrCodeId}>ID ATLETA · GYM-2026-DC18</Text>
            <Pressable
              onPress={() => setModalQr(false)}
              style={[styles.modalSaveBtn, { width: '100%', flex: 0 }]}
            >
              <Text style={styles.modalSaveText}>Listo</Text>
            </Pressable>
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
  athleteCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },
  athleteTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: COLORS.mint,
    backgroundColor: COLORS.cardAlt,
  },
  athleteInfo: {
    flex: 1,
    gap: 2,
  },
  levelBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.mintDark,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  levelBadgeText: {
    color: COLORS.mint,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  athleteName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 1,
  },
  athleteMember: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  qrBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.cardAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  xpTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.mint,
  },
  xpLabel: {
    color: COLORS.mint,
    fontSize: 11,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 11,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },
  statValMint: {
    color: COLORS.mint,
    fontSize: 17,
    fontWeight: '800',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  settingsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 10,
  },
  settingRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingIconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: COLORS.mintDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTextCol: {
    flex: 1,
    gap: 1,
  },
  settingTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  settingSub: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  premiumCard: {
    backgroundColor: COLORS.mintDark,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(53, 242, 165, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  premiumLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  crownBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(7, 19, 14, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumTextCol: {
    gap: 1,
  },
  premiumTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  premiumSub: {
    color: '#BCE3D4',
    fontSize: 10,
  },
  activePill: {
    backgroundColor: COLORS.mint,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  activePillText: {
    color: COLORS.mintTextDark,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  logoutBtn: {
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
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
  qrModalCard: {
    alignItems: 'center',
  },
  qrLargeBox: {
    width: 120,
    height: 120,
    borderRadius: 18,
    backgroundColor: COLORS.mintDark,
    borderWidth: 1,
    borderColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCodeId: {
    color: COLORS.textSecondary,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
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
