import { Text, View, StyleSheet } from 'react-native';
import { colors } from './theme';

const stripMd = (text: string) => text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/[#*_`]/g, '');

/** Разбивает ответ консультанта на абзацы и маркированные строки. */
export const AssistantMessage = ({ text, light }: { text: string; light?: boolean }) => {
  const cleaned = stripMd(text);
  const blocks = cleaned.split(/\n+/).map((line) => line.trim()).filter(Boolean);

  return (
    <View style={styles.wrap}>
      {blocks.map((block, index) => {
        const bullet = block.startsWith('- ');
        const line = bullet ? block.slice(2) : block;
        return (
          <Text
            key={index}
            style={[styles.line, light && styles.light, bullet && styles.bullet]}
          >
            {bullet ? `• ${line}` : line}
          </Text>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  line: { color: colors.ink, lineHeight: 21 },
  light: { color: colors.white },
  bullet: { paddingLeft: 4 },
});