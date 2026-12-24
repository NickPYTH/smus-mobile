import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { mediaUrl } from './config';
import { CategoryCoverArt } from './coverArt';
import { colors, palettes } from './theme';
import type { CategorySlug } from './types';
import Svg, { Path } from 'react-native-svg';

export const Screen = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => (
  <View style={[styles.screen, style]}>{children}</View>
);

export const Title = ({ children }: { children: ReactNode }) => <Text style={styles.title}>{children}</Text>;
export const Lead = ({ children }: { children: ReactNode }) => <Text style={styles.lead}>{children}</Text>;
export const Muted = ({ children }: { children: ReactNode }) => <Text style={styles.muted}>{children}</Text>;

export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export const Button = ({
  title,
  onPress,
  loading,
  disabled,
  kind = 'primary',
  block,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  kind?: 'primary' | 'ghost' | 'danger' | 'lime';
  block?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled || loading}
    style={[
      styles.button,
      kind === 'ghost' && styles.buttonGhost,
      kind === 'danger' && styles.buttonDanger,
      kind === 'lime' && styles.buttonLime,
      block && { alignSelf: 'stretch' },
      (disabled || loading) && { opacity: 0.55 },
    ]}
  >
    {loading ? (
      <ActivityIndicator color={kind === 'ghost' ? colors.brand : colors.white} />
    ) : (
      <Text
        style={[
          styles.buttonText,
          kind === 'ghost' && { color: colors.ink },
          kind === 'lime' && { color: colors.ink },
        ]}
      >
        {title}
      </Text>
    )}
  </Pressable>
);

export const Field = ({
  label,
  ...props
}: TextInputProps & { label: string }) => (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput placeholderTextColor="#98A1B3" style={styles.input} {...props} />
  </View>
);

export const Chip = ({
  label,
  active,
  color,
  onPress,
}: {
  label: string;
  active?: boolean;
  color?: string;
  onPress?: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.chip, active && { backgroundColor: color ?? colors.brand, borderColor: color ?? colors.brand }]}
  >
    {color ? <View style={[styles.dot, { backgroundColor: active ? colors.white : color }]} /> : null}
    <Text style={[styles.chipText, active && { color: colors.white }]}>{label}</Text>
  </Pressable>
);

export const Segmented = <T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
}) => (
  <View style={styles.segmented}>
    {options.map((option) => (
      <Pressable
        key={option.value}
        onPress={() => onChange(option.value)}
        style={[styles.segment, value === option.value && styles.segmentActive]}
      >
        <Text style={[styles.segmentText, value === option.value && styles.segmentTextActive]}>{option.label}</Text>
      </Pressable>
    ))}
  </View>
);

export const Avatar = ({ name, src, size = 40 }: { name: string; src?: string | null; size?: number }) => {
  const uri = mediaUrl(src);
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  }
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.38 }]}>{name.trim().slice(0, 1).toUpperCase()}</Text>
    </View>
  );
};

export const Cover = ({
  category,
  image,
  children,
  height = 148,
}: {
  category: CategorySlug;
  image?: string | null;
  children?: ReactNode;
  height?: number;
}) => {
  const uri = mediaUrl(image);
  return (
    <View style={[styles.cover, { height, backgroundColor: palettes[category] ?? colors.brand }]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <CategoryCoverArt category={category} />
      )}
      <View style={styles.coverShade} />
      {children}
    </View>
  );
};

export const BellIcon = ({ size = 20, color = colors.brand }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3a5 5 0 0 0-5 5v2.2c0 .5-.2 1-.5 1.4L5 13.5h14l-1.5-2.9c-.3-.4-.5-.9-.5-1.4V8a5 5 0 0 0-5-5Z"
      stroke={color}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <Path d="M9.5 17a2.5 2.5 0 0 0 5 0" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </Svg>
);

export const Loader = () => (
  <View style={styles.center}>
    <ActivityIndicator size="large" color={colors.brand} />
  </View>
);

export const Empty = ({ title, text }: { title: string; text?: string }) => (
  <Card>
    <Text style={styles.emptyTitle}>{title}</Text>
    {text ? <Muted>{text}</Muted> : null}
  </Card>
);

export const ErrorBox = ({ text, onRetry }: { text: string; onRetry?: () => void }) => (
  <Card>
    <Text style={styles.emptyTitle}>{text}</Text>
    {onRetry ? <Button title="Повторить" onPress={onRetry} kind="ghost" /> : null}
  </Card>
);

export const Logo = ({ light = false }: { light?: boolean }) => (
  <View style={styles.logo}>
    <View style={styles.logoMark}>
      <Text style={styles.logoC}>C</Text>
      <View style={styles.logoDot} />
    </View>
    <Text style={[styles.logoText, light && { color: colors.white }]}>СМУС</Text>
  </View>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink, marginBottom: 6 },
  lead: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: 16 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  button: {
    backgroundColor: colors.brand,
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonGhost: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  buttonDanger: { backgroundColor: colors.danger },
  buttonLime: { backgroundColor: colors.lime },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  field: { marginBottom: 12 },
  label: { color: colors.ink, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: { color: colors.ink, fontWeight: '600' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: '#E8EBF3',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10 },
  segmentActive: { backgroundColor: colors.white },
  segmentText: { color: colors.muted, fontWeight: '600', fontSize: 13 },
  segmentTextActive: { color: colors.ink },
  avatar: { backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontWeight: '700' },
  cover: { borderRadius: 16, overflow: 'hidden', justifyContent: 'flex-end', padding: 12 },
  coverShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(16,24,40,0.18)' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.page },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 6 },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoC: { color: colors.white, fontWeight: '800', fontSize: 18 },
  logoDot: {
    position: 'absolute',
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.lime,
  },
  logoText: { fontSize: 20, fontWeight: '800', color: colors.ink },
});
