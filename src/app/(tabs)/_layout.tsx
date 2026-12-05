import React from 'react';
import { Redirect, Tabs } from 'expo-router';

import { BottomTabBar } from '../../components/BottomTabBar';
import { COLORS } from '../../constants/theme';
import { useGymelyx } from '../../context/GymelyxContext';

export default function TabsLayout() {
  const { autenticado } = useGymelyx();

  if (!autenticado) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: COLORS.bg },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="nutricion" />
      <Tabs.Screen name="registrar-comida" />
      <Tabs.Screen name="entreno" />
      <Tabs.Screen name="sesion-activa" />
      <Tabs.Screen name="progreso" />
      <Tabs.Screen name="actividad" />
      <Tabs.Screen name="objetivos" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}
