import Svg, { Circle, Path, Rect } from 'react-native-svg';

type IconProps = { color: string; size?: number };

const stroke = (color: string) => ({
  fill: 'none' as const,
  stroke: color,
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const HomeIcon = ({ color, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" {...stroke(color)} />
  </Svg>
);

export const EventsIcon = ({ color, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="4" y="5" width="16" height="15" rx="2" {...stroke(color)} />
    <Path d="M8 3.5V7M16 3.5V7M4 10h16" {...stroke(color)} />
  </Svg>
);

export const AssistantIcon = ({ color, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 2.4v2.4" {...stroke(color)} />
    <Circle cx="12" cy="2.2" r="1.15" fill={color} />
    <Rect x="4.6" y="5.4" width="14.8" height="12.4" rx="3.4" {...stroke(color)} />
    <Rect x="2.6" y="9.2" width="2" height="4.2" rx="1" fill={color} />
    <Rect x="19.4" y="9.2" width="2" height="4.2" rx="1" fill={color} />
    <Circle cx="9.3" cy="11.2" r="1.25" fill={color} />
    <Circle cx="14.7" cy="11.2" r="1.25" fill={color} />
    <Path d="M9.4 14.8h5.2" {...stroke(color)} />
  </Svg>
);

export const SendIcon = ({ color, size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 18.4V6.2" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    <Path d="M6.8 11.2 12 5.8l5.2 5.4" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const RatingIcon = ({ color, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M4 19V5M4 19h16" {...stroke(color)} />
    <Path d="M7 15l3.2-3.4 2.6 2.2L19 7" {...stroke(color)} />
  </Svg>
);

export const MoreIcon = ({ color, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="6" cy="12" r="1.4" fill={color} />
    <Circle cx="12" cy="12" r="1.4" fill={color} />
    <Circle cx="18" cy="12" r="1.4" fill={color} />
  </Svg>
);

export const StudioIcon = ({ color, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="4" y="4" width="7" height="7" rx="1.5" {...stroke(color)} />
    <Rect x="13" y="4" width="7" height="4" rx="1.5" {...stroke(color)} />
    <Rect x="13" y="10" width="7" height="10" rx="1.5" {...stroke(color)} />
    <Rect x="4" y="13" width="7" height="7" rx="1.5" {...stroke(color)} />
  </Svg>
);

const icons = {
  Home: HomeIcon,
  Events: EventsIcon,
  Assistant: AssistantIcon,
  Rating: RatingIcon,
  More: MoreIcon,
  Studio: StudioIcon,
  StudioEvents: EventsIcon,
};

export const TabGlyph = ({ name, color }: { name: string; color: string }) => {
  const Icon = icons[name as keyof typeof icons] ?? MoreIcon;
  return <Icon color={color} />;
};
