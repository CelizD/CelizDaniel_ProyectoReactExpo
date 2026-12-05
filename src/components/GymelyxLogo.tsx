import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

export function GymelyxLogo({ width = 50, height = 36 }: { width?: number; height?: number }) {
  return (
    <View style={[styles.badge, { width, height }]}>
      <Svg width={width} height={height} viewBox="0 0 50 36">
        <Rect x="0" y="0" width="50" height="36" rx="4" fill="#00D47E" />
        {/* Barras laterales de mancuerna */}
        <Rect x="6" y="14" width="2.2" height="8" rx="1" fill="#07130E" />
        <Rect x="9.5" y="11" width="2.5" height="14" rx="1" fill="#07130E" />
        <Rect x="38" y="11" width="2.5" height="14" rx="1" fill="#07130E" />
        <Rect x="41.8" y="14" width="2.2" height="8" rx="1" fill="#07130E" />
        {/* G estilizada central */}
        <Path
          d="M31 10H21.5L15 18L21.5 26H29.5L34.5 19.5H25.5L23.5 22H28L26.5 23.5H22.8L18.5 18L22.8 12.5H29.2L31 10Z"
          fill="#07130E"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    overflow: 'hidden',
    borderRadius: 4,
  },
});
