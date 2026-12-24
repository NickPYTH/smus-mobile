import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  useDeleteEventMutation,
  useEventQuery,
  useMarkAttendanceMutation,
  useParticipantsQuery,
} from '../api';
import { errorText } from '../errors';
import { formatFull, plural } from '../format';
import type { RootStackParamList } from '../navigation';
import { colors } from '../theme';
import type { RegistrationStatus } from '../types';
import { Avatar, Button, Card, ErrorBox, Loader } from '../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'StudioEvent'>;

const marks: Partial<Record<RegistrationStatus, string>> = {
  attended: 'Был',
  missed: 'Не был',
  waitlist: 'Лист ожидания',
  going: 'Записан',
};

export const StudioEventScreen = ({ route, navigation }: Props) => {
  const id = route.params.id;
  const query = useEventQuery(id);
  const people = useParticipantsQuery(id);
  const [mark, { isLoading: saving }] = useMarkAttendanceMutation();
  const [remove, { isLoading: deleting }] = useDeleteEventMutation();
  const [selected, setSelected] = useState<number[]>([]);
  const event = query.data;

  if (query.isLoading) return <Loader />;
  if (!event) return <ErrorBox text={errorText(query.error)} onRetry={query.refetch} />;

  const going = people.data?.filter((item) => item.status === 'going') ?? [];
  const ids = selected.length ? selected : going.map((item) => item.id);

  const apply = async (status: RegistrationStatus) => {
    const result = await mark({ id, registration_ids: ids, status });
    if (result.error) Alert.alert('Не получилось', errorText(result.error));
    else {
      setSelected([]);
      Alert.alert(
        status === 'attended'
          ? `Отмечено: ${plural(result.data.updated, ['участник', 'участника', 'участников'])}. Баллы начислены.`
          : 'Отметки обновлены',
      );
    }
  };

  const destroy = () =>
    Alert.alert(`Удалить «${event.title}»?`, 'Записи участников и отзывы тоже удалятся.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          const result = await remove(event.id);
          if (result.error) Alert.alert('Не получилось', errorText(result.error));
          else navigation.navigate('Main');
        },
      },
    ]);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.lead}>
        {formatFull(event.starts_at)} · {event.location} · записано{' '}
        {plural(event.seats_taken, ['человек', 'человека', 'человек'])}
      </Text>
      <View style={styles.actions}>
        <Button title="Как видят участники" kind="ghost" onPress={() => navigation.navigate('Event', { id })} />
        <Button title="Изменить" kind="ghost" onPress={() => navigation.navigate('StudioEventForm', { id })} />
        <Button title="Удалить" kind="danger" loading={deleting} onPress={destroy} />
      </View>

      <Card>
        {event.is_past && going.length > 0 ? (
          <View style={{ marginBottom: 12, gap: 8 }}>
            <Text style={styles.hint}>
              {selected.length
                ? `Выбрано: ${selected.length}`
                : `Не отмечено: ${going.length}. Если никого не выбрать, действие применится ко всем.`}
            </Text>
            <Button title={selected.length ? 'Отметить выбранных' : 'Отметить всех'} loading={saving} onPress={() => apply('attended')} />
            <Button
              title={selected.length ? 'Выбранные не пришли' : 'Остальные не пришли'}
              kind="ghost"
              loading={saving}
              onPress={() => apply('missed')}
            />
          </View>
        ) : null}
        {!event.is_past ? <Text style={styles.hint}>Отметить явку можно после начала события.</Text> : null}
        {people.isLoading ? (
          <Loader />
        ) : people.error || !people.data ? (
          <ErrorBox text={errorText(people.error)} onRetry={people.refetch} />
        ) : people.data.length === 0 ? (
          <Text style={styles.hint}>Пока никто не записался</Text>
        ) : (
          people.data.map((item) => {
            const checked = selected.includes(item.id);
            const canSelect = event.is_past && item.status !== 'waitlist';
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  if (!canSelect) {
                    navigation.navigate('User', { id: item.user.id });
                    return;
                  }
                  setSelected((current) =>
                    current.includes(item.id) ? current.filter((value) => value !== item.id) : [...current, item.id],
                  );
                }}
                style={[styles.row, checked && styles.checked]}
              >
                <Avatar name={item.user.name} src={item.user.avatar} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.user.name}</Text>
                  <Text style={styles.hint}>{marks[item.status] ?? item.status}</Text>
                </View>
              </Pressable>
            );
          })
        )}
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: '800', color: colors.ink },
  lead: { color: colors.muted, marginTop: 6, marginBottom: 12 },
  actions: { gap: 8, marginBottom: 12 },
  hint: { color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  checked: { backgroundColor: '#EEF2FF', borderRadius: 12, paddingHorizontal: 8 },
  name: { fontWeight: '700', color: colors.ink },
});
