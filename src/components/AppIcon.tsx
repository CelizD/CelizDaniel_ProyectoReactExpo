import React from 'react';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

export type IconName =
  | 'house'
  | 'utensils'
  | 'dumbbell'
  | 'chart'
  | 'user'
  | 'user-round'
  | 'mail'
  | 'lock'
  | 'arrow-right'
  | 'bell'
  | 'play'
  | 'pause'
  | 'flame'
  | 'calendar-days'
  | 'sunrise'
  | 'sun'
  | 'apple'
  | 'moon'
  | 'plus'
  | 'droplets'
  | 'chevron-right'
  | 'scan-line'
  | 'search'
  | 'check'
  | 'notebook-pen'
  | 'more-horizontal'
  | 'circle-check'
  | 'circle'
  | 'share-2'
  | 'trending-up'
  | 'trophy'
  | 'radio'
  | 'person-standing'
  | 'goal'
  | 'bike'
  | 'route'
  | 'settings-2'
  | 'target'
  | 'beef'
  | 'settings'
  | 'qr-code'
  | 'activity'
  | 'watch'
  | 'crown'
  | 'log-out';

interface AppIconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function AppIcon({
  name,
  size = 18,
  color = '#F4F8F6',
  strokeWidth = 2,
}: AppIconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'house' && (
        <>
          <Path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" {...common} />
          <Path
            d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
            {...common}
          />
        </>
      )}

      {name === 'utensils' && (
        <>
          <Path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" {...common} />
          <Path d="M7 2v20" {...common} />
          <Path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" {...common} />
        </>
      )}

      {name === 'dumbbell' && (
        <>
          <Path d="M14.4 14.4 9.6 9.6" {...common} />
          <Path
            d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"
            {...common}
          />
          <Path d="m21.5 21.5-1.4-1.4" {...common} />
          <Path d="M3.9 3.9 2.5 2.5" {...common} />
          <Path
            d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"
            {...common}
          />
        </>
      )}

      {name === 'chart' && (
        <>
          <Line x1="18" y1="20" x2="18" y2="4" {...common} />
          <Line x1="12" y1="20" x2="12" y2="10" {...common} />
          <Line x1="6" y1="20" x2="6" y2="15" {...common} />
        </>
      )}

      {(name === 'user' || name === 'user-round') && (
        <>
          <Circle cx="12" cy="8" r="5" {...common} />
          <Path d="M20 21a8 8 0 0 0-16 0" {...common} />
        </>
      )}

      {name === 'mail' && (
        <>
          <Rect x="2" y="4" width="20" height="16" rx="2" {...common} />
          <Path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" {...common} />
        </>
      )}

      {name === 'lock' && (
        <>
          <Rect width="18" height="11" x="3" y="11" rx="2" ry="2" {...common} />
          <Path d="M7 11V7a5 5 0 0 1 10 0v4" {...common} />
        </>
      )}

      {name === 'arrow-right' && (
        <>
          <Path d="M5 12h14" {...common} />
          <Path d="m12 5 7 7-7 7" {...common} />
        </>
      )}

      {name === 'bell' && (
        <>
          <Path d="M10.268 21a2 2 0 0 0 3.464 0" {...common} />
          <Path
            d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"
            {...common}
          />
        </>
      )}

      {name === 'play' && (
        <Path d="M6 4l14 8-14 8V4z" {...common} />
      )}

      {name === 'pause' && (
        <>
          <Rect x="6" y="4" width="4" height="16" rx="1" {...common} />
          <Rect x="14" y="4" width="4" height="16" rx="1" {...common} />
        </>
      )}

      {name === 'flame' && (
        <Path
          d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
          {...common}
        />
      )}

      {name === 'calendar-days' && (
        <>
          <Path d="M8 2v4" {...common} />
          <Path d="M16 2v4" {...common} />
          <Rect width="18" height="18" x="3" y="4" rx="2" {...common} />
          <Path d="M3 10h18" {...common} />
          <Path d="M8 14h.01" {...common} />
          <Path d="M12 14h.01" {...common} />
          <Path d="M16 14h.01" {...common} />
          <Path d="M8 18h.01" {...common} />
          <Path d="M12 18h.01" {...common} />
          <Path d="M16 18h.01" {...common} />
        </>
      )}

      {name === 'sunrise' && (
        <>
          <Path d="M12 2v8" {...common} />
          <Path d="m4.93 10.93 1.41 1.41" {...common} />
          <Path d="M2 18h2" {...common} />
          <Path d="M20 18h2" {...common} />
          <Path d="m19.07 10.93-1.41 1.41" {...common} />
          <Path d="M22 22H2" {...common} />
          <Path d="m8 6 4-4 4 4" {...common} />
          <Path d="M16 18a4 4 0 0 0-8 0" {...common} />
        </>
      )}

      {name === 'sun' && (
        <>
          <Circle cx="12" cy="12" r="4" {...common} />
          <Path d="M12 2v2" {...common} />
          <Path d="M12 20v2" {...common} />
          <Path d="m4.93 4.93 1.41 1.41" {...common} />
          <Path d="m17.66 17.66 1.41 1.41" {...common} />
          <Path d="M2 12h2" {...common} />
          <Path d="M20 12h2" {...common} />
          <Path d="m6.34 17.66-1.41 1.41" {...common} />
          <Path d="m19.07 4.93-1.41 1.41" {...common} />
        </>
      )}

      {name === 'apple' && (
        <>
          <Path
            d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"
            {...common}
          />
          <Path d="M10 2c1 .5 2 2 2 5" {...common} />
        </>
      )}

      {name === 'moon' && (
        <Path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" {...common} />
      )}

      {name === 'plus' && (
        <>
          <Path d="M5 12h14" {...common} />
          <Path d="M12 5v14" {...common} />
        </>
      )}

      {name === 'droplets' && (
        <>
          <Path
            d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"
            {...common}
          />
          <Path
            d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"
            {...common}
          />
        </>
      )}

      {name === 'chevron-right' && <Path d="m9 18 6-6-6-6" {...common} />}

      {name === 'scan-line' && (
        <>
          <Path d="M3 7V5a2 2 0 0 1 2-2h2" {...common} />
          <Path d="M17 3h2a2 2 0 0 1 2 2v2" {...common} />
          <Path d="M21 17v2a2 2 0 0 1-2 2h-2" {...common} />
          <Path d="M7 21H5a2 2 0 0 1-2-2v-2" {...common} />
          <Path d="M7 12h10" {...common} />
        </>
      )}

      {name === 'search' && (
        <>
          <Circle cx="11" cy="11" r="8" {...common} />
          <Path d="m21 21-4.3-4.3" {...common} />
        </>
      )}

      {name === 'check' && <Path d="M20 6 9 17l-5-5" {...common} />}

      {name === 'notebook-pen' && (
        <>
          <Path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" {...common} />
          <Path d="M2 6h4" {...common} />
          <Path d="M2 10h4" {...common} />
          <Path d="M2 14h4" {...common} />
          <Path d="M2 18h4" {...common} />
          <Path
            d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"
            {...common}
          />
        </>
      )}

      {name === 'more-horizontal' && (
        <>
          <Circle cx="12" cy="12" r="1.5" fill={color} />
          <Circle cx="19" cy="12" r="1.5" fill={color} />
          <Circle cx="5" cy="12" r="1.5" fill={color} />
        </>
      )}

      {name === 'circle-check' && (
        <>
          <Path d="M21.801 10A10 10 0 1 1 17 3.335" {...common} />
          <Path d="m9 11 3 3L22 4" {...common} />
        </>
      )}

      {name === 'circle' && <Circle cx="12" cy="12" r="9" {...common} />}

      {name === 'share-2' && (
        <>
          <Circle cx="18" cy="5" r="3" {...common} />
          <Circle cx="6" cy="12" r="3" {...common} />
          <Circle cx="18" cy="19" r="3" {...common} />
          <Line x1="8.59" y1="13.51" x2="15.42" y2="17.49" {...common} />
          <Line x1="15.41" y1="6.51" x2="8.59" y2="10.49" {...common} />
        </>
      )}

      {name === 'trending-up' && (
        <>
          <Polyline points="22 7 13.5 15.5 8.5 10.5 2 17" {...common} />
          <Polyline points="16 7 22 7 22 13" {...common} />
        </>
      )}

      {name === 'trophy' && (
        <>
          <Path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" {...common} />
          <Path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" {...common} />
          <Path d="M4 22h16" {...common} />
          <Path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" {...common} />
          <Path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" {...common} />
          <Path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" {...common} />
        </>
      )}

      {name === 'radio' && (
        <>
          <Path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" {...common} />
          <Path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" {...common} />
          <Circle cx="12" cy="12" r="2" fill={color} />
          <Path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" {...common} />
          <Path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" {...common} />
        </>
      )}

      {name === 'person-standing' && (
        <>
          <Circle cx="12" cy="5" r="2" {...common} />
          <Path d="m9 20 3-6 3 6" {...common} />
          <Path d="m6 8 6 2 6-2" {...common} />
          <Path d="M12 10v4" {...common} />
        </>
      )}

      {name === 'goal' && (
        <>
          <Path d="M12 13V2l8 4-8 4" {...common} />
          <Path d="M20.561 10.222a9 9 0 1 1-12.55-5.29" {...common} />
          <Path d="M8.002 9.997a5 5 0 1 0 8.9 2.02" {...common} />
        </>
      )}

      {name === 'bike' && (
        <>
          <Circle cx="18.5" cy="17.5" r="3.5" {...common} />
          <Circle cx="5.5" cy="17.5" r="3.5" {...common} />
          <Circle cx="15" cy="5" r="1" {...common} />
          <Path d="M12 17.5V14l-3-3 4-3 2 3h2" {...common} />
        </>
      )}

      {name === 'route' && (
        <>
          <Circle cx="6" cy="19" r="3" {...common} />
          <Path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" {...common} />
          <Circle cx="18" cy="5" r="3" {...common} />
        </>
      )}

      {name === 'settings-2' && (
        <>
          <Path d="M20 7h-9" {...common} />
          <Path d="M14 17H5" {...common} />
          <Circle cx="17" cy="17" r="3" {...common} />
          <Circle cx="7" cy="7" r="3" {...common} />
        </>
      )}

      {name === 'target' && (
        <>
          <Circle cx="12" cy="12" r="10" {...common} />
          <Circle cx="12" cy="12" r="6" {...common} />
          <Circle cx="12" cy="12" r="2" {...common} />
        </>
      )}

      {name === 'beef' && (
        <>
          <Circle cx="12.5" cy="8.5" r="2.5" {...common} />
          <Path
            d="M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z"
            {...common}
          />
          <Path
            d="m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"
            {...common}
          />
        </>
      )}

      {name === 'settings' && (
        <>
          <Path
            d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
            {...common}
          />
          <Circle cx="12" cy="12" r="3" {...common} />
        </>
      )}

      {name === 'qr-code' && (
        <>
          <Rect width="5" height="5" x="3" y="3" rx="1" {...common} />
          <Rect width="5" height="5" x="16" y="3" rx="1" {...common} />
          <Rect width="5" height="5" x="3" y="16" rx="1" {...common} />
          <Path d="M21 16h-3a2 2 0 0 0-2 2v3" {...common} />
          <Path d="M21 21v.01" {...common} />
          <Path d="M12 7v3a2 2 0 0 1-2 2H7" {...common} />
          <Path d="M3 12h.01" {...common} />
          <Path d="M12 3h.01" {...common} />
          <Path d="M12 16v.01" {...common} />
          <Path d="M16 12h1" {...common} />
          <Path d="M21 12v.01" {...common} />
          <Path d="M12 21v-1" {...common} />
        </>
      )}

      {name === 'activity' && (
        <Path
          d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"
          {...common}
        />
      )}

      {name === 'watch' && (
        <>
          <Circle cx="12" cy="12" r="6" {...common} />
          <Polyline points="12 10 12 12 13 13" {...common} />
          <Path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05" {...common} />
          <Path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05" {...common} />
        </>
      )}

      {name === 'crown' && (
        <>
          <Path
            d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"
            {...common}
          />
          <Path d="M5 21h14" {...common} />
        </>
      )}

      {name === 'log-out' && (
        <>
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...common} />
          <Polyline points="16 17 21 12 16 7" {...common} />
          <Line x1="21" y1="12" x2="9" y2="12" {...common} />
        </>
      )}
    </Svg>
  );
}
