import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  useCancelRegistrationMutation,
  useRegisterForEventMutation,
} from './api';
import { errorText } from './errors';
import { formatDayTime, plural } from './format';
import type { RootStackParamList } from './navigation';
import { colors } from './theme';
import type { EventItem, RegistrationStatus } from './types';
import { Button, Cover } from './ui';

export const statusLabels: Record<RegistrationStatus, string> = {
  going: 'Вы записаны',
  waitlist: 'В листе ожидания',
  attended: 'Вы были',
  missed: 'Не были',
};

export const seatsText = (event: EventItem) => {
  if (event.capacity === null) return 'Без ограничений';
  const left = event.capacity - event.seats_taken;
  if (left <= 0) return 'Мест нет';
  return left <= 10
    ? `Осталось ${plural(left, ['место', 'места', 'мест'])}`
    : `Свободно ${left} из ${event.capacity}`;
};

export const RegisterButton = ({ event }: { event: EventItem }) => {
  const [register, { isLoading: registering }] = useRegisterForEventMutation();
  const [cancel, { isLoading: cancelling }] = useCancelRegistrationMutation();

  if (event.is_past || event.my_status === 'attended' || event.my_status === 'missed') return null;

  const join = async () => {
    const result = await register(event.id);
    if (result.error) Alert.alert('Не получилось', errorText(result.error));
    else if (result.data.my_status === 'waitlist') {
      Alert.alert('Лист ожидания', 'Мест нет, вы в листе ожидания. Сообщим, если место освободится.');
    } else {
      Alert.alert('Готово', 'Вы записаны. Напомним о событии заранее.');
    }
  };

  const leave = () =>
    Alert.alert(`Отменить запись на «${event.title}»?`, undefined, [
      { text: 'Остаться', style: 'cancel' },
      {
        text: 'Отменить запись',
        style: 'destructive',
        onPress: async () => {
          const result = await cancel(event.id);
          if (result.error) Alert.alert('Не получилось', errorText(result.error));
        },
      },
    ]);

  if (event.my_status) {
    return <Button title="Отменить запись" kind="ghost" loading={cancelling} onPress={leave} />;
  }
  return (
    <Button
      title={event.capacity !== null && event.seats_taken >= event.capacity ? 'В лист ожидания' : 'Записаться'}
      loading={registering}
      onPress={join}
    />
  );
};

export const EventCard = ({
  event,
  action,
  studio,
}: {
  event: EventItem;
  action?: boolean;
  studio?: boolean;
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <Pressable
      onPress={() =>
        studio ? navigation.navigate('StudioEvent', { id: event.id }) : navigation.navigate('Event', { id: event.id })
      }
      style={styles.card}
    >
      <Cover category={event.category.slug} image={event.cover}>
        <View style={styles.coverRow}>
          <Text style={styles.tag}>{event.category.name}</Text>
          <Text style={styles.points}>+{event.points}</Text>
        </View>
      </Cover>
      <View style={styles.body}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.summary}>{event.summary}</Text>
        <Text style={styles.meta}>{formatDayTime(event.starts_at)}</Text>
        <Text style={styles.meta}>{event.format === 'online' ? 'Онлайн' : event.location}</Text>
        <Text style={styles.meta}>
          {event.is_past && event.rating ? `★ ${event.rating.toFixed(1)}` : event.is_past ? `Участников: ${event.seats_taken}` : seatsText(event)}
        </Text>
        {event.my_status ? <Text style={styles.status}>{statusLabels[event.my_status]}</Text> : null}
        {action && !event.is_past ? (
          <View style={styles.action}>
            <RegisterButton event={event} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  coverRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { color: colors.white, fontWeight: '700' },
  points: {
    backgroundColor: colors.lime,
    color: colors.ink,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
  },
  body: { padding: 14 },
  title: { fontSize: 18, fontWeight: '700', color: colors.ink, marginBottom: 4 },
  summary: { color: colors.muted, marginBottom: 8 },
  meta: { color: colors.ink, marginBottom: 2 },
  status: { marginTop: 8, color: colors.brand, fontWeight: '700' },
  action: { marginTop: 12 },
});
