import { Alert, Platform, Vibration } from 'react-native';

export async function enviarNotificacionPrueba(): Promise<void> {
  if (Platform.OS === 'android') {
    try {
      Vibration.vibrate(300);
    } catch {
      // Ignoramos si el dispositivo o entorno no permite vibrar.
    }
  }

  const titulo = 'Gymelyx 💪';
  const mensaje = '¡Es momento de cumplir tus objetivos!';

  if (Platform.OS === 'web') {
    const webAlert = (globalThis as { alert?: (message?: string) => void }).alert;
    webAlert?.(`${titulo}\n\n${mensaje}`);
    return;
  }

  return new Promise((resolve) => {
    Alert.alert(
      titulo,
      mensaje,
      [{ text: 'Entendido', onPress: () => resolve() }],
      { onDismiss: () => resolve() }
    );
  });
}
