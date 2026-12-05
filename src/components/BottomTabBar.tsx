import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS } from '../constants/theme';
import { AppIcon, IconName } from './AppIcon';

export interface CustomTabBarProps {
  state: {
    index: number;
    routes: readonly { name: string; key: string }[];
  };
  navigateToTab: (routeKey: string) => void;
}

interface TabItemConfig {
  routeName: string;
  href:
    | '/(tabs)'
    | '/(tabs)/nutricion'
    | '/(tabs)/entreno'
    | '/(tabs)/progreso'
    | '/(tabs)/perfil';
  label: string;
  icon: IconName;
  matchRoutes: string[];
}

const TABS: TabItemConfig[] = [
  {
    routeName: 'index',
    href: '/(tabs)',
    label: 'Inicio',
    icon: 'house',
    matchRoutes: ['index', 'actividad'],
  },
  {
    routeName: 'nutricion',
    href: '/(tabs)/nutricion',
    label: 'Nutrición',
    icon: 'utensils',
    matchRoutes: ['nutricion', 'registrar-comida'],
  },
  {
    routeName: 'entreno',
    href: '/(tabs)/entreno',
    label: 'Entreno',
    icon: 'dumbbell',
    matchRoutes: ['entreno', 'sesion-activa'],
  },
  {
    routeName: 'progreso',
    href: '/(tabs)/progreso',
    label: 'Progreso',
    icon: 'chart',
    matchRoutes: ['progreso', 'objetivos'],
  },
  {
    routeName: 'perfil',
    href: '/(tabs)/perfil',
    label: 'Perfil',
    icon: 'user',
    matchRoutes: ['perfil'],
  },
];

export function BottomTabBar({ state, navigateToTab }: CustomTabBarProps) {
  const insets = useSafeAreaInsets();
  const currentRouteName = state.routes[state.index]?.name ?? 'index';

  return (
    <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const isFocused = tab.matchRoutes.includes(currentRouteName);
          const color = isFocused ? COLORS.mint : COLORS.textMuted;

          return (
            <Pressable
              key={tab.routeName}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={() => {
                const targetRoute = state.routes.find(
                  (r) => r.name === tab.routeName
                );
                if (targetRoute) {
                  navigateToTab(targetRoute.key);
                } else {
                  router.navigate(tab.href);
                }
              }}
              style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
            >
              <AppIcon name={tab.icon} size={19} color={color} />
              <Text style={[styles.label, isFocused && styles.labelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 6,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    maxWidth: 430,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabItem: {
    width: 62,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  pressed: {
    opacity: 0.75,
  },
  label: {
    fontSize: 9,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
  labelActive: {
    fontWeight: '700',
    color: COLORS.mint,
  },
});
