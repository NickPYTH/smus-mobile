import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  useConfigQuery,
  useDemoLoginMutation,
  useMeQuery,
  useResetDemoMutation,
} from '../api';
import { errorText } from '../errors';
import type { RootStackParamList } from '../navigation';
import { tokenStorage } from '../storage';
import { useSession } from '../store';
import { colors } from '../theme';
import type { Role } from '../types';
import { Avatar, Button, Card, Segmented, Title } from '../ui';

export const MoreScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data: me } = useMeQuery();
  const { data: config } = useConfigQuery();
  const { signIn, signOut } = useSession();
  const [demoLogin, demoState] = useDemoLoginMutation();
  const [reset, resetState] = useResetDemoMutation();

  const changeRole = async (role: Role) => {
    if (!me || role === me.role) return;
    const saved = role === 'member' ? tokenStorage.getMember() : null;
    const current = tokenStorage.get();
    if (saved) {
      await tokenStorage.clearMember();
      await signIn(saved);
      return;
    }
    const result = await demoLogin(role);
    if (!result.data) {
      Alert.alert('Не получилось', errorText(result.error));
      return;
    }
    if (role === 'organizer' && current) await tokenStorage.setMember(current);
    await signIn(result.data);
  };

  const resetDemo = () =>
    Alert.alert(
      'Вернуть демо в исходное состояние?',
      'Удалим аккаунты, зарегистрированные за показ, их записи и отзывы.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Сбросить',
          style: 'destructive',
          onPress: async () => {
            const result = await reset();
            if (result.error) {
              Alert.alert('Не получилось', errorText(result.error));
              return;
            }
            const login = await demoLogin('organizer');
            if (login.data) {
              await signIn(login.data);
              Alert.alert('Демо сброшено');
            }
          },
        },
      ],
    );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Title>Ещё</Title>
        {me ? (
          <Pressable onPress={() => navigation.navigate('Profile')}>
            <Card>
              <View style={styles.me}>
                <Avatar name={me.name} src={me.avatar} size={52} />
                <View>
                  <Text style={styles.name}>{me.name}</Text>
                  <Text style={styles.hint}>{me.role === 'organizer' ? 'Организатор' : `${me.points} баллов`}</Text>
                </View>
              </View>
            </Card>
          </Pressable>
        ) : null}

        {me?.role === 'member' ? (
          <Pressable onPress={() => navigation.navigate('Achievements')}>
            <Card>
              <Text style={styles.link}>Достижения</Text>
            </Card>
          </Pressable>
        ) : null}
        <Pressable onPress={() => navigation.navigate('Next')}>
          <Card>
            <Text style={styles.link}>Что дальше</Text>
          </Card>
        </Pressable>
        {me?.role === 'member' ? (
          <Pressable onPress={() => navigation.navigate('Notifications')}>
            <Card>
              <Text style={styles.link}>Уведомления</Text>
            </Card>
          </Pressable>
        ) : null}

        {config?.demo_mode && me ? (
          <Card>
            <Text style={styles.hint}>Роль для показа</Text>
            <Segmented
              value={me.role}
              onChange={changeRole}
              options={[
                { label: 'Участник', value: 'member' },
                { label: 'СМУС', value: 'organizer' },
              ]}
            />
            {me.role === 'organizer' ? (
              <Button
                title="Сбросить демо"
                kind="ghost"
                loading={resetState.isLoading || demoState.isLoading}
                onPress={resetDemo}
              />
            ) : null}
          </Card>
        ) : null}

        <Button title="Выйти" kind="danger" onPress={() => signOut()} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },
  me: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontWeight: '700', fontSize: 18, color: colors.ink },
  hint: { color: colors.muted, marginBottom: 8 },
  link: { fontWeight: '700', fontSize: 16, color: colors.ink },
});
