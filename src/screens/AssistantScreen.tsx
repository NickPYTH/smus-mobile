import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAskMutation, useChatQuery, useClearChatMutation } from '../api';
import { EventCard } from '../eventUi';
import { AssistantMessage } from '../assistantText';
import { showAlert } from '../alert';
import { errorText } from '../errors';
import { colors } from '../theme';
import { SendIcon } from '../tabIcons';
import { Button, ErrorBox, Lead, Loader, Title } from '../ui';

const suggestions = [
  'Что посоветуешь?',
  'Что будет на этой неделе?',
  'Есть что-нибудь спортивное?',
  'Куда я записан?',
  'Сколько у меня баллов?',
];

export const AssistantScreen = () => {
  const chat = useChatQuery();
  const [ask, { isLoading: thinking }] = useAskMutation();
  const [clear] = useClearChatMutation();
  const [text, setText] = useState('');
  const messages = chat.data?.messages ?? [];
  const llm = chat.data?.mode === 'llm';

  const send = async (question: string) => {
    const value = question.trim();
    if (!value || thinking) return;
    setText('');
    const result = await ask(value);
    if (result.error) {
      setText(value);
      showAlert('Не получилось', errorText(result.error));
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Title>Консультант</Title>
            <Lead>Поможет выбрать событие, расскажет о программе и ваших баллах</Lead>
          </View>
          {messages.length > 0 ? <Button title="Очистить" kind="ghost" onPress={() => clear()} /> : null}
        </View>
        <Text style={styles.mode}>
          {llm
            ? 'Отвечает языковая модель. Записывает на событие только человек — кнопкой на карточке.'
            : 'Языковая модель не подключена: отвечает встроенный консультант на правилах.'}
        </Text>
        {chat.isLoading ? (
          <View style={styles.chatScroll}>
            <Loader />
          </View>
        ) : chat.error ? (
          <ErrorBox text={errorText(chat.error)} onRetry={chat.refetch} />
        ) : (
          <ScrollView style={styles.chatScroll} contentContainerStyle={styles.chat}>
            {messages.length === 0 ? (
              <View>
                <Text style={styles.hello}>Привет! С чего начнём?</Text>
                <Text style={styles.hint}>Спросите своими словами или выберите вопрос.</Text>
              </View>
            ) : null}
            {messages.map((item) => (
              <View key={item.id} style={[styles.bubble, item.role === 'user' ? styles.user : styles.assistant]}>
                {item.role === 'user' ? (
                  <Text style={[styles.bubbleText, styles.userText]}>{item.content}</Text>
                ) : (
                  <AssistantMessage text={item.content} />
                )}
                {item.events.map((event) => (
                  <View key={event.id} style={{ marginTop: 8 }}>
                    <EventCard event={event} action={!event.is_past} />
                  </View>
                ))}
              </View>
            ))}
            {thinking ? <Text style={styles.hint}>Консультант печатает…</Text> : null}
          </ScrollView>
        )}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.suggestionsScroll}
          contentContainerStyle={styles.suggestions}
        >
          {suggestions.map((item) => (
            <Pressable key={item} disabled={thinking} onPress={() => send(item)} style={styles.suggestion}>
              <Text style={styles.suggestionText}>{item}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.form}>
          <TextInput
            value={text}
            onChangeText={setText}
            maxLength={500}
            placeholder="Например: что интересного в январе?"
            placeholderTextColor="#98A1B3"
            style={styles.input}
          />
          <Pressable
            onPress={() => send(text)}
            disabled={thinking || !text.trim()}
            accessibilityLabel="Отправить"
            style={[styles.send, (thinking || !text.trim()) && styles.sendOff]}
          >
            <SendIcon color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  head: { paddingHorizontal: 16, paddingTop: 8, flexDirection: 'row', gap: 8 },
  mode: { marginHorizontal: 16, marginBottom: 8, color: colors.muted },
  chatScroll: { flex: 1 },
  chat: { padding: 16, paddingBottom: 24 },
  hello: { fontSize: 20, fontWeight: '700', color: colors.ink },
  hint: { color: colors.muted, marginTop: 6 },
  bubble: { borderRadius: 16, padding: 12, marginBottom: 10, maxWidth: '100%' },
  user: { backgroundColor: colors.brand, alignSelf: 'flex-end' },
  assistant: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  bubbleText: { color: colors.ink, lineHeight: 21 },
  userText: { color: colors.white },
  suggestionsScroll: { flexGrow: 0, flexShrink: 0 },
  suggestions: { paddingHorizontal: 16, gap: 8, paddingBottom: 8, alignItems: 'center' },
  suggestion: {
    backgroundColor: colors.white,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.line,
    marginRight: 8,
    alignSelf: 'center',
  },
  suggestionText: { color: colors.ink },
  form: { flexDirection: 'row', gap: 8, padding: 12, alignItems: 'center' },
  send: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendOff: { backgroundColor: '#B7C0D4' },
  input: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 12,
    color: colors.ink,
  },
});
