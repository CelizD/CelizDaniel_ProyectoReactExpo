import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { COLORS } from '../constants/theme';
import { GymelyxProvider } from '../context/GymelyxContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GymelyxProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.bg },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="login" />
        </Stack>
      </GymelyxProvider>
    </SafeAreaProvider>
  );
}
