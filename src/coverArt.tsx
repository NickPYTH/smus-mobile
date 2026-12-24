import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { CategorySlug } from './types';

type Palette = { bg: string; a: string; b: string; c: string };

const palettes: Record<CategorySlug, Palette> = {
  science: { bg: '#6A4DF5', a: '#A896FF', b: '#D6F24B', c: '#3A21B8' },
  learning: { bg: '#0E7FD6', a: '#8FD0FF', b: '#FFD34E', c: '#07528F' },
  sport: { bg: '#0B8F5E', a: '#7BE3B6', b: '#FFF3C4', c: '#065A3B' },
  volunteer: { bg: '#E8622C', a: '#FFC09B', b: '#FFF0DC', c: '#A93A0D' },
  culture: { bg: '#C2318B', a: '#FF9FD5', b: '#FFD34E', c: '#7C1257' },
};

const ScienceArt = ({ p }: { p: Palette }) => (
  <G>
    <Circle cx="300" cy="90" r="150" fill={p.c} opacity={0.45} />
    <Ellipse cx="290" cy="112" rx="122" ry="42" stroke={p.a} strokeWidth="5" fill="none" />
    <G rotation="60" origin="290, 112">
      <Ellipse cx="290" cy="112" rx="122" ry="42" stroke={p.a} strokeWidth="5" fill="none" />
    </G>
    <G rotation="120" origin="290, 112">
      <Ellipse cx="290" cy="112" rx="122" ry="42" stroke={p.a} strokeWidth="5" fill="none" />
    </G>
    <Circle cx="290" cy="112" r="25" fill={p.b} />
    <Circle cx="178" cy="162" r="11" fill="#fff" />
    <Circle cx="391" cy="184" r="8" fill={p.b} />
  </G>
);

const LearningArt = ({ p }: { p: Palette }) => (
  <G>
    <G rotation="14" origin="310, 110">
      <Rect x="196" y="-30" width="230" height="300" rx="36" fill={p.c} opacity={0.5} />
    </G>
    <G rotation="-10" origin="285, 130">
      <Rect x="216" y="44" width="138" height="176" rx="18" fill={p.a} />
    </G>
    <G rotation="5" origin="305, 124">
      <Rect x="236" y="36" width="138" height="176" rx="18" fill="#fff" />
    </G>
    <Rect x="258" y="64" width="62" height="12" rx="6" fill={p.bg} />
    <Rect x="258" y="92" width="94" height="8" rx="4" fill={p.a} />
    <Rect x="258" y="112" width="80" height="8" rx="4" fill={p.a} />
    <Circle cx="332" cy="168" r="22" fill={p.b} />
  </G>
);

const SportArt = ({ p }: { p: Palette }) => (
  <G>
    <Path d="M130 250C150 60 270 20 440 30" stroke={p.c} strokeWidth="19" fill="none" />
    <Path d="M165 250C186 96 290 60 440 66" stroke={p.a} strokeWidth="19" fill="none" />
    <Path d="M201 250C222 130 312 98 440 102" stroke={p.c} strokeWidth="19" fill="none" />
    <Circle cx="238" cy="98" r="30" fill={p.b} />
  </G>
);

const VolunteerArt = ({ p }: { p: Palette }) => (
  <G>
    <Circle cx="302" cy="120" r="132" fill={p.c} opacity={0.38} />
    <Path
      d="M302 172c-60-38-76-66-76-92 0-24 18-40 39-40 16 0 29 8 37 23 8-15 21-23 37-23 21 0 39 16 39 40 0 26-16 54-76 92Z"
      fill={p.b}
    />
    <Path d="M186 158c28 46 66 62 116 62s88-16 116-62" stroke="#fff" strokeWidth="15" strokeLinecap="round" fill="none" />
  </G>
);

const CultureArt = ({ p }: { p: Palette }) => (
  <G>
    <Path d="M250 -20 130 250h150L276-20Z" fill={p.a} opacity={0.34} />
    <Path d="M320 -20 300 250h160L346-20Z" fill={p.b} opacity={0.34} />
    <Ellipse cx="300" cy="214" rx="150" ry="36" fill={p.c} />
    <Circle cx="262" cy="136" r="44" fill={p.b} />
    <Circle cx="342" cy="150" r="44" fill="#fff" />
  </G>
);

const art: Record<CategorySlug, (p: Palette) => ReactNode> = {
  science: (p) => <ScienceArt p={p} />,
  learning: (p) => <LearningArt p={p} />,
  sport: (p) => <SportArt p={p} />,
  volunteer: (p) => <VolunteerArt p={p} />,
  culture: (p) => <CultureArt p={p} />,
};

/** Рисунок категории на обложке, как в веб-версии. */
export const CategoryCoverArt = ({ category }: { category: CategorySlug }) => {
  const palette = palettes[category] ?? palettes.science;
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 420 220" preserveAspectRatio="xMaxYMid slice">
      {(art[category] ?? art.science)(palette)}
    </Svg>
  );
};