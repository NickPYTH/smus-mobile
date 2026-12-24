import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { confirm, showAlert } from '../alert';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  useDeleteEventMutation,
  useEventQuery,
  useLeaveReviewMutation,
  useMeQuery,
  useReviewsQuery,
} from '../api';
import { RegisterButton, seatsText, statusLabels } from '../eventUi';
import { errorText } from '../errors';
import { formatFull, formatTime, fromNow, plural } from '../format';
import type { RootStackParamList } from '../navigation';
import { colors } from '../theme';
import { Avatar, Button, Card, Cover, ErrorBox, Loader } from '../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'Event'>;

export const EventScreen = ({ route, navigation }: Props) => {
  const id = route.params.id;
  const { data: me } = useMeQuery();
  const query = useEventQuery(id);
  const { data: reviews } = useReviewsQuery(id, { skip: !query.data?.is_past });
  const [remove, { isLoading: deleting }] = useDeleteEventMutation();
  const event = query.data;

  if (query.isLoading) return <Loader />;
  if (!event) return <ErrorBox text={errorText(query.error)} onRetry={query.refetch} />;

  const organizer = me?.role === 'organizer';
  const canReview =
    event.is_past && event.my_status === 'attended' && !reviews?.some((review) => review.user.id === me?.id);
  const fill = event.capacity ? Math.min(100, (event.seats_taken / event.capacity) * 100) : 0;

  const destroy = async () => {
    const ok = await confirm(`Удалить «${event.title}»?`, 'Записи участников и отзывы тоже удалятся.', {
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!ok) return;
    const result = await remove(event.id);
    if (result.error) showAlert('Не получилось', errorText(result.error));
    else navigation.navigate('Main');
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Cover category={event.category.slug} image={event.cover} height={180}>
        <Text style={styles.tag}>{event.category.name}</Text>
      </Cover>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.lead}>{event.summary}</Text>
      {event.description && event.description.trim() !== event.summary.trim() ? (
        <Text style={styles.body}>{event.description}</Text>
      ) : null}

      <Card>
        <Text style={styles.meta}>
          {formatFull(event.starts_at)} — {formatTime(event.ends_at)}
        </Text>
        <Text style={styles.meta}>{event.location}</Text>
        <Text style={styles.meta}>
          {event.is_past ? 'Было' : 'Записалось'} {plural(event.seats_taken, ['человек', 'человека', 'человек'])}
          {event.waitlist_count > 0 ? `, в листе ожидания ${event.waitlist_count}` : ''}
        </Text>
        {event.capacity !== null && !event.is_past ? (
          <>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${fill}%` }]} />
            </View>
            <Text style={styles.hint}>{seatsText(event)}</Text>
          </>
        ) : null}
        <Text style={styles.points}>+{event.points} баллов за посещение</Text>
        {event.branch ? <Text style={styles.hint}>Для участников: {event.branch.name}</Text> : null}
        {!organizer ? (
          <View style={{ marginTop: 12 }}>
            {event.my_status ? <Text style={styles.status}>{statusLabels[event.my_status]}</Text> : null}
            {event.is_past && !event.my_status ? <Text style={styles.hint}>Событие уже прошло</Text> : null}
            <RegisterButton event={event} />
          </View>
        ) : (
          <View style={{ marginTop: 12, gap: 8 }}>
            <Button title="Участники и явка" onPress={() => navigation.navigate('StudioEvent', { id: event.id })} />
            <Button title="Изменить" kind="ghost" onPress={() => navigation.navigate('StudioEventForm', { id: event.id })} />
            <Button title="Удалить" kind="danger" loading={deleting} onPress={destroy} />
          </View>
        )}
      </Card>

      {event.program.length > 0 ? (
        <Card>
          <Text style={styles.section}>Программа</Text>
          {event.program.map((item, index) => (
            <Text key={index} style={styles.meta}>
              {item.time} · {item.title}
            </Text>
          ))}
        </Card>
      ) : null}

      {event.is_past ? (
        <Card>
          <Text style={styles.section}>Отзывы {event.rating ? `· ★ ${event.rating.toFixed(1)}` : ''}</Text>
          {canReview ? <ReviewForm eventId={event.id} /> : null}
          {reviews?.length ? (
            reviews.map((review) => (
              <Pressable key={review.id} onPress={() => navigation.navigate('User', { id: review.user.id })} style={styles.review}>
                <Avatar name={review.user.name} src={review.user.avatar} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewName}>{review.user.name}</Text>
                  <Text style={styles.hint}>
                    {'★'.repeat(review.rating)} · {fromNow(review.created_at)}
                  </Text>
                  {review.text ? <Text style={styles.body}>{review.text}</Text> : null}
                </View>
              </Pressable>
            ))
          ) : !canReview ? (
            <Text style={styles.hint}>Отзывов пока нет.</Text>
          ) : null}
        </Card>
      ) : null}
    </ScrollView>
  );
};

const ReviewForm = ({ eventId }: { eventId: number }) => {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [leave, { isLoading }] = useLeaveReviewMutation();
  const [done, setDone] = useState(false);

  if (done) return <Text style={styles.hint}>Спасибо! Ваш отзыв опубликован.</Text>;

  const submit = async () => {
    if (!rating) {
      showAlert('Поставьте оценку');
      return;
    }
    const result = await leave({ id: eventId, rating, text });
    if (result.error) showAlert('Не получилось', errorText(result.error));
    else {
      setDone(true);
      showAlert('Спасибо за отзыв! +10 баллов');
    }
  };

  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.section}>Как прошло?</Text>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((value) => (
          <Pressable key={value} onPress={() => setRating(value)}>
            <Text style={[styles.star, rating >= value && styles.starOn]}>★</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Что понравилось, что улучшить"
        placeholderTextColor="#98A1B3"
        multiline
        style={styles.area}
      />
      <Button title="Отправить отзыв" onPress={submit} loading={isLoading} />
      <Text style={styles.hint}>За отзыв +10 баллов</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  tag: { color: colors.white, fontWeight: '700' },
  title: { fontSize: 26, fontWeight: '800', color: colors.ink, marginTop: 14 },
  lead: { color: colors.muted, fontSize: 16, marginTop: 6, marginBottom: 10 },
  body: { color: colors.ink, lineHeight: 22, marginBottom: 8 },
  meta: { color: colors.ink, marginBottom: 6 },
  hint: { color: colors.muted, marginTop: 6 },
  points: { marginTop: 10, fontWeight: '800', color: colors.ink, fontSize: 16 },
  status: { color: colors.brand, fontWeight: '700', marginBottom: 8 },
  bar: { height: 8, backgroundColor: colors.line, borderRadius: 8, overflow: 'hidden', marginTop: 8 },
  barFill: { height: 8, backgroundColor: colors.brand },
  section: { fontWeight: '700', fontSize: 16, color: colors.ink, marginBottom: 8 },
  review: { flexDirection: 'row', gap: 10, marginTop: 12 },
  reviewName: { fontWeight: '700', color: colors.ink },
  stars: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  star: { fontSize: 28, color: colors.line },
  starOn: { color: '#E5A100' },
  area: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    textAlignVertical: 'top',
    color: colors.ink,
  },
});
