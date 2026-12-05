import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { COLORS } from '../constants/theme';
import { AppIcon, IconName } from './AppIcon';

interface ScreenShellProps {
  children: React.ReactNode;
  includeBottomInset?: boolean;
}

export function ScreenShell({ children, includeBottomInset = false }: ScreenShellProps) {
  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={includeBottomInset ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']}
    >
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.inner}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

interface ScreenHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  actionIcon: IconName;
  onActionPress?: () => void;
}

export function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  actionIcon,
  onActionPress,
}: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerTopRow}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Pressable
          onPress={onActionPress}
          style={({ pressed }) => [
            styles.actionCircle,
            pressed && styles.pressed,
          ]}
          hitSlop={8}
        >
          <AppIcon name={actionIcon} size={16} color={COLORS.text} />
        </Pressable>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

interface SegmentedSelectorProps<T extends string> {
  options: readonly T[];
  selected: T;
  onSelect: (option: T) => void;
}

export function SegmentedSelector<T extends string>({
  options,
  selected,
  onSelect,
}: SegmentedSelectorProps<T>) {
  return (
    <View style={styles.selectorWrap}>
      {options.map((opt) => {
        const active = opt === selected;
        return (
          <Pressable
            key={opt}
            onPress={() => onSelect(opt)}
            style={[styles.selectorTab, active && styles.selectorTabActive]}
          >
            <Text style={[styles.selectorLabel, active && styles.selectorLabelActive]}>
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  inner: {
    width: '100%',
    maxWidth: 430,
    gap: 12,
  },
  header: {
    width: '100%',
    gap: 4,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 30,
  },
  eyebrow: {
    color: COLORS.mint,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  actionCircle: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: COLORS.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  title: {
    color: COLORS.text,
    fontSize: 26,
    fontWeight: '400',
    lineHeight: 30,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  selectorWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 3,
    height: 36,
    gap: 3,
    width: '100%',
  },
  selectorTab: {
    flex: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorTabActive: {
    backgroundColor: COLORS.mint,
  },
  selectorLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  selectorLabelActive: {
    color: COLORS.mintTextDark,
  },
});
