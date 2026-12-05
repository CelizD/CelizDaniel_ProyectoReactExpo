import { Alert, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

async function limpiarTokenSesion(): Promise<void> {
  if (Platform.OS === 'web') {
    const webStorage = (
      globalThis as { localStorage?: { removeItem: (key: string) => void } }
    ).localStorage;
    webStorage?.removeItem('accessToken');
    return;
  }

  // Elimina el token de acceso guardado.
  await SecureStore.deleteItemAsync('accessToken');
}

async function ejecutarCierreSesion(
  cerrarSesion: () => void | Promise<void>
): Promise<void> {
  try {
    await limpiarTokenSesion();

    // Ejecuta el cierre de sesión de la aplicación.
    await cerrarSesion();
  } catch (error) {
    console.error('Error al cerrar la sesión:', error);

    if (Platform.OS === 'web') {
      const webAlert = (globalThis as { alert?: (message?: string) => void }).alert;
      webAlert?.('Error: No se pudo cerrar la sesión.');
      return;
    }

    Alert.alert(
      'Error',
      'No se pudo cerrar la sesión.'
    );
  }
}

// Muestra la confirmación antes de cerrar la sesión.
export function confirmarCierreSesion(
  cerrarSesion: () => void | Promise<void>
) {
  if (Platform.OS === 'web') {
    const webConfirm = (
      globalThis as { confirm?: (message?: string) => boolean }
    ).confirm;
    const confirmado = webConfirm
      ? webConfirm('¿Estás seguro de que deseas salir de Gymelyx?')
      : true;

    if (confirmado) {
      void ejecutarCierreSesion(cerrarSesion);
    }
    return;
  }

  Alert.alert(
    'Cerrar sesión',
    '¿Estás seguro de que deseas salir de Gymelyx?',
    [
      {
        text: 'Cancelar',
        style: 'cancel',
        onPress: () => {
          // No cerramos la sesión si el usuario cancela.
        },
      },
      {
        text: 'Confirmar',
        style: 'destructive',
        onPress: () => {
          void ejecutarCierreSesion(cerrarSesion);
        },
      },
    ],
    {
      cancelable: false,
    }
  );
}
