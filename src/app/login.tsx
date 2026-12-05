import React, { useState } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

import { AppIcon } from '../components/AppIcon';
import { GymelyxLogo } from '../components/GymelyxLogo';
import { ScreenShell } from '../components/ScreenShell';
import { COLORS } from '../constants/theme';
import { useGymelyx } from '../context/GymelyxContext';

const HERO_IMAGE = require('../../assets/images/hero-athlete.jpg');

export default function LoginScreen() {
  const { iniciarSesion } = useGymelyx();
  const [modoRegistro, setModoRegistro] = useState(false);
  const [nombre, setNombre] = useState('Daniel Celiz');
  const [correo, setCorreo] = useState('daniel@correo.com');
  const [contrasena, setContrasena] = useState('gymelyx2026');
  const [cargando, setCargando] = useState(false);

  const mostrarAviso = (titulo: string, mensaje: string) => {
    if (Platform.OS === 'web') {
      const webAlert = (globalThis as { alert?: (msg?: string) => void }).alert;
      webAlert?.(`${titulo}\n\n${mensaje}`);
      return;
    }
    Alert.alert(titulo, mensaje);
  };

  const manejarAcceso = async () => {
    if (!correo.trim() || !contrasena.trim()) {
      mostrarAviso(
        'Campos incompletos',
        'Por favor ingresa tu correo y tu contraseña para continuar.'
      );
      return;
    }
    if (modoRegistro && !nombre.trim()) {
      mostrarAviso('Nombre requerido', 'Ingresa tu nombre para crear tu cuenta.');
      return;
    }

    setCargando(true);
    try {
      await iniciarSesion(correo, modoRegistro ? nombre : undefined);
      router.replace('/(tabs)');
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScreenShell includeBottomInset>
      <View style={styles.container}>
        {/* Hero Card */}
        <View style={styles.heroCard}>
          <Image source={HERO_IMAGE} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={['rgba(7,11,13,0.18)', 'rgba(7,11,13,0.65)', 'rgba(7,11,13,0.96)']}
            locations={[0, 0.52, 1]}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.brandRow}>
            <GymelyxLogo width={50} height={36} />
            <Text style={styles.brandTitle}>Gymelyx</Text>
          </View>

          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>RENDIMIENTO SIN EXCUSAS</Text>
            <Text style={styles.heroHeadline}>{'TU MEJOR VERSIÓN\nEMPIEZA HOY'}</Text>
            <Text style={styles.heroSubtitle}>
              Entrena, come mejor y convierte cada dato en progreso real.
            </Text>
          </View>
        </View>

        {/* Formulario de acceso / registro */}
        <View style={styles.formSection}>
          {modoRegistro && (
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>NOMBRE COMPLETO</Text>
              <View style={styles.inputBox}>
                <AppIcon name="user-round" size={16} color={COLORS.textSecondary} />
                <TextInput
                  value={nombre}
                  onChangeText={setNombre}
                  placeholder="Tu nombre"
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.input}
                  autoCapitalize="words"
                />
              </View>
            </View>
          )}

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>CORREO</Text>
            <View style={styles.inputBox}>
              <AppIcon name="mail" size={16} color={COLORS.textSecondary} />
              <TextInput
                value={correo}
                onChangeText={setCorreo}
                placeholder="daniel@correo.com"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>CONTRASEÑA</Text>
            <View style={styles.inputBox}>
              <AppIcon name="lock" size={16} color={COLORS.textSecondary} />
              <TextInput
                value={contrasena}
                onChangeText={setContrasena}
                placeholder="••••••••••"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry
                style={styles.input}
              />
            </View>
          </View>

          <Pressable
            onPress={() => void manejarAcceso()}
            disabled={cargando}
            style={({ pressed }) => [
              styles.primaryButton,
              (pressed || cargando) && styles.pressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>
              {modoRegistro ? 'Crear y entrar a Gymelyx' : 'Entrar a Gymelyx'}
            </Text>
            <AppIcon name="arrow-right" size={17} color={COLORS.mintTextDark} strokeWidth={2.4} />
          </Pressable>

          <Pressable
            onPress={() => setModoRegistro((prev) => !prev)}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>
              {modoRegistro ? 'Ya tengo cuenta · Iniciar sesión' : 'Crear cuenta'}
            </Text>
          </Pressable>

          <Text style={styles.legalText}>
            Al continuar aceptas los Términos y la Política de privacidad.
          </Text>
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    paddingTop: 4,
  },
  heroCard: {
    height: 330,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  heroCopy: {
    gap: 6,
  },
  heroEyebrow: {
    color: COLORS.greenAccent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  heroHeadline: {
    color: COLORS.text,
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 37,
    letterSpacing: -0.6,
  },
  heroSubtitle: {
    color: '#C7D3D0',
    fontSize: 12,
    lineHeight: 17,
    maxWidth: 290,
  },
  formSection: {
    gap: 12,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  inputBox: {
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    paddingVertical: 0,
  },
  primaryButton: {
    marginTop: 4,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.mint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: COLORS.mintTextDark,
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryButton: {
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.82,
  },
  legalText: {
    color: COLORS.textMuted,
    fontSize: 10,
    lineHeight: 14,
    textAlign: 'center',
    marginTop: 2,
  },
});
