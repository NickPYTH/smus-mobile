import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAchievementsQuery, useEventsQuery, useMeQuery, useNewsQuery, useNotificationsQuery } from '../api';
import { EventCard } from '../eventUi';
import { errorText } from '../errors';
import { daysUntil, formatDay, pointsText } from '../format';
import type { MemberTabParamList, RootStackParamList } from '../navigation';
import { colors } from '../theme';
import { BellIcon, Card, Empty, ErrorBox, Lead, Loader, Title } from '../ui';

export const HomeScreen = () => {
  const navigation =
    useNavigation<
      CompositeNavigationProp<
        BottomTabNavigationProp<MemberTabParamList, 'Home'>,
        NativeStackNavigationProp<RootStackParamList>
      >
    >();
  const { data: me } = useMeQuery();
  const events = useEventsQuery({ period: 'upcoming' });
  const { data: achievements } = useAchievementsQuery();
  const { data: news } = useNewsQuery();
  const { data: notes } = useNotificationsQuery(undefined, { pollingInterval: 10000 });

  const upcoming = events.data ?? [];
  const mine = upcoming.filter((event) => event.my_status === 'going' || event.my_status === 'waitlist');
  const interests = new Set(me?.interests.map((category) => category.slug));
  const picks = upcoming
    .filter((event) => !event.my_status)
    .sort((a, b) => Number(interests.has(b.category.slug)) - Number(interests.has(a.category.slug)))
    .slice(0, 3);
  const nearest = achievements
    ?.filter((item) => !item.earned_at)
    .sort(
      (a, b) =>
        Number(b.progress > 0) - Number(a.progress > 0) ||
        b.progress / b.threshold - a.progress / a.threshold ||
        a.threshold - b.threshold,
    )[0];
  const earned = achievements?.filter((item) => item.earned_at).length ?? 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Title>Привет, {me?.name.split(' ')[0] ?? ''}!</Title>
            <Lead>{me?.branch ? `${me.branch.name}, ${me.branch.city}` : 'Выберите филиал в профиле'}</Lead>
          </View>
          <Pressable onPress={() => navigation.navigate('Notifications')} style={styles.bell} accessibilityLabel="Уведомления">
            <BellIcon />
            {notes?.unread ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{notes.unread}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        {mine.length > 0 ? (
          <Pressable onPress={() => navigation.navigate('Event', { id: mine[0].id })}>
            <Card style={styles.next}>
              <Text style={styles.nextLabel}>Ближайшее, куда вы идёте · {daysUntil(mine[0].starts_at)}</Text>
              <Text style={styles.nextTitle}>{mine[0].title}</Text>
              <Text style={styles.nextMeta}>
                {formatDay(mine[0].starts_at)}, {mine[0].location}
              </Text>
            </Card>
          </Pressable>
        ) : null}

        {me ? (
          <Card>
            <Text style={styles.points}>{me.points.toLocaleString('ru-RU')}</Text>
            <Text style={styles.level}>
              {me.level.title} · уровень {me.level.number}
            </Text>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${Math.max(me.level.progress, 3)}%` }]} />
            </View>
            <Text style={styles.levelHint}>
              {me.level.next_points
                ? `Ещё ${pointsText(me.level.next_points - me.points)} до уровня «${me.level.next_title}»`
                : 'Это высший уровень'}
            </Text>
          </Card>
        ) : null}

        <Text style={styles.section}>{interests.size ? 'Подобрали для вас' : 'Ближайшие события'}</Text>
        {events.isLoading ? (
          <Loader />
        ) : events.error ? (
          <ErrorBox text={errorText(events.error)} onRetry={events.refetch} />
        ) : picks.length ? (
          picks.map((event) => <EventCard key={event.id} event={event} action />)
        ) : (
          <Empty title="Вы записаны на всё ближайшее" text="Новые события появятся в афише." />
        )}

        <Pressable onPress={() => navigation.navigate('Assistant')}>
          <Card>
            <Text style={styles.askTitle}>Не знаете, куда пойти?</Text>
            <Text style={styles.askText}>Спросите консультанта: «Что посоветуешь на выходных?»</Text>
          </Card>
        </Pressable>

        {nearest ? (
          <Pressable onPress={() => navigation.navigate('Achievements')}>
            <Card>
              <Text style={styles.sectionInline}>Ближайшее достижение · {earned} из {achievements?.length}</Text>
              <Text style={styles.askTitle}>{nearest.title}</Text>
              <Text style={styles.askText}>{nearest.description}</Text>
              <View style={styles.bar}>
                <View style={[styles.barFill, { width: `${(nearest.progress / nearest.threshold) * 100}%` }]} />
              </View>
              <Text style={styles.levelHint}>
                {nearest.progress} из {nearest.threshold} · +{nearest.bonus} баллов
              </Text>
            </Card>
          </Pressable>
        ) : null}

        {news?.length ? (
          <Card>
            <Text style={styles.sectionInline}>Новости СМУС</Text>
            {news.map((item) => (
              <View key={item.id} style={{ marginTop: 10 }}>
                <Text style={styles.levelHint}>{formatDay(item.published_at)}</Text>
                <Text style={styles.askTitle}>{item.title}</Text>
                <Text style={styles.askText}>{item.text}</Text>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },
  head: { flexDirection: 'row', alignItems: 'flex-start' },
  bell: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.danger,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  next: { backgroundColor: colors.brand, borderColor: colors.brand },
  nextLabel: { color: colors.lime, fontWeight: '700', marginBottom: 6 },
  nextTitle: { color: colors.white, fontSize: 20, fontWeight: '800' },
  nextMeta: { color: '#D9E0FF', marginTop: 6 },
  points: { fontSize: 32, fontWeight: '800', color: colors.ink },
  level: { color: colors.muted, marginBottom: 8 },
  bar: { height: 8, backgroundColor: colors.line, borderRadius: 8, overflow: 'hidden', marginTop: 8 },
  barFill: { height: 8, backgroundColor: colors.brand },
  levelHint: { color: colors.muted, marginTop: 8 },
  section: { fontSize: 20, fontWeight: '700', color: colors.ink, marginBottom: 10, marginTop: 6 },
  sectionInline: { color: colors.muted, marginBottom: 6 },
  askTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  askText: { color: colors.muted, marginTop: 4 },
});
