import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { showAlert } from '../alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  useConfigQuery,
  useDemoLoginMutation,
  useLoginMutation,
  useRegisterMutation,
} from '../api';
import { errorText } from '../errors';
import { useSession } from '../store';
import { colors } from '../theme';
import type { Role } from '../types';
import { Button, Field, Logo, Segmented } from '../ui';

const formatPhone = (value: string) => {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  if (!digits) return value.startsWith('+') && value.length <= 2 ? value : '';
  const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 8), digits.slice(8, 10)];
  return `+7 ${parts[0]}${parts[1] ? ` ${parts[1]}` : ''}${parts[2] ? `-${parts[2]}` : ''}${parts[3] ? `-${parts[3]}` : ''}`;
};

export const WelcomeScreen = () => {
  const [tab, setTab] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [login, loginState] = useLoginMutation();
  const [register, registerState] = useRegisterMutation();
  const [demoLogin, demoState] = useDemoLoginMutation();
  const { data: config } = useConfigQuery();
  const { signIn } = useSession();

  const submit = async () => {
    if (tab === 'login') {
      const result = await login({ email: email.trim(), password });
      if (result.data) await signIn(result.data);
      else showAlert('Не получилось войти', errorText(result.error));
      return;
    }
    const result = await register({
      name: name.trim(),
      nickname: nickname.trim(),
      email: email.trim(),
      phone,
      password,
    });
    if (result.data) await signIn(result.data);
    else showAlert('Не получилось создать аккаунт', errorText(result.error));
  };

  const enterDemo = async (role: Role) => {
    const result = await demoLogin(role);
    if (result.data) await signIn(result.data);
    else showAlert('Демо недоступно', errorText(result.error));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Logo light />
            <Text style={styles.heroTitle}>
              Молодёжь{'\n'}компании{'\n'}
              <Text style={styles.heroAccent}>в одном месте</Text>
            </Text>
            <Text style={styles.heroText}>
              События, знакомства и первые шаги в коллективе. За участие — баллы, уровни и место в рейтинге.
            </Text>
          </View>

          <View style={styles.card}>
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { label: 'Регистрация', value: 'register' },
                { label: 'Вход', value: 'login' },
              ]}
            />
            <Text style={styles.heading}>{tab === 'register' ? 'Присоединиться к СМУС' : 'С возвращением'}</Text>
            {tab === 'register' ? (
              <>
                <Field label="Имя и фамилия" value={name} onChangeText={setName} placeholder="Анна Иванова" />
                <Field label="Никнейм" value={nickname} onChangeText={setNickname} placeholder="anna" autoCapitalize="none" />
              </>
            ) : null}
            <Field
              label="Почта"
              value={email}
              onChangeText={setEmail}
              placeholder="name@mail.ru"
              autoCapitalize="none"
              keyboardType="email-address"
            />
            {tab === 'register' ? (
              <Field
                label="Телефон"
                value={phone}
                onChangeText={(value) => setPhone(formatPhone(value))}
                placeholder="+7 999 123-45-67"
                keyboardType="phone-pad"
              />
            ) : null}
            <Field label="Пароль" value={password} onChangeText={setPassword} secureTextEntry placeholder="Не короче 8 символов" />
            <Button
              title={tab === 'register' ? 'Создать аккаунт' : 'Войти'}
              onPress={submit}
              loading={loginState.isLoading || registerState.isLoading}
              block
            />
            {config?.demo_mode ? (
              <View style={styles.demo}>
                <Text style={styles.demoLabel}>Посмотреть без регистрации</Text>
                <Button
                  title="Как участник"
                  kind="ghost"
                  loading={demoState.isLoading && demoState.originalArgs === 'member'}
                  onPress={() => enterDemo('member')}
                  block
                />
                <View style={{ height: 8 }} />
                <Button
                  title="Как организатор"
                  kind="ghost"
                  loading={demoState.isLoading && demoState.originalArgs === 'organizer'}
                  onPress={() => enterDemo('organizer')}
                  block
                />
              </View>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand },
  content: { padding: 20, paddingBottom: 40, width: '100%', maxWidth: 520, alignSelf: 'center' },
  hero: { marginBottom: 20, paddingTop: 8 },
  heroTitle: { color: colors.white, fontSize: 34, fontWeight: '800', lineHeight: 40, marginTop: 18 },
  heroAccent: { color: colors.lime },
  heroText: { color: '#D9E0FF', marginTop: 12, fontSize: 16, lineHeight: 22 },
  card: { backgroundColor: colors.page, borderRadius: 22, padding: 16 },
  heading: { fontSize: 22, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  demo: { marginTop: 18 },
  demoLabel: { textAlign: 'center', color: colors.muted, marginBottom: 10 },
});
