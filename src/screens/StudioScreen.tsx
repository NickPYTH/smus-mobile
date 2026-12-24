import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api, useEventsQuery, useStatsQuery } from '../api';
import { errorText } from '../errors';
import { formatDayTime } from '../format';
import type { RootStackParamList } from '../navigation';
import { useAppDispatch } from '../store';
import { colors } from '../theme';
import type { EventItem } from '../types';
import { Button, Card, ErrorBox, Lead, Loader, Title } from '../ui';

export const StudioScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const stats = useStatsQuery();
  const { data: past } = useEventsQuery({ period: 'past' });
  const [unmarked, setUnmarked] = useState<EventItem[]>([]);

  const data = stats.data;

  useEffect(() => {
    if (!past || !data?.unmarked_events) {
      setUnmarked([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const found: EventItem[] = [];
      for (const event of past) {
        if (found.length >= data.unmarked_events) break;
        const result = await dispatch(api.endpoints.participants.initiate(event.id));
        if (cancelled) return;
        if ('data' in result && result.data?.some((person) => person.status === 'going')) {
          found.push(event);
        }
      }
      if (!cancelled) setUnmarked(found);
    })();
    return () => {
      cancelled = true;
    };
  }, [past, data?.unmarked_events, dispatch]);

  if (stats.isLoading) return <Loader />;
  if (!data) return <ErrorBox text={errorText(stats.error)} onRetry={stats.refetch} />;

  const cards = [
    { label: 'Участников', value: String(data.members), hint: `+${data.new_members} за 30 дней` },
    { label: 'Активных за 30 дней', value: String(data.active_members), hint: 'были хотя бы на одном событии' },
    { label: 'Явка', value: data.attendance === null ? '—' : `${data.attendance}%`, hint: 'по отмеченным событиям' },
    { label: 'Средняя оценка', value: data.rating ? data.rating.toFixed(1) : '—', hint: 'по отзывам' },
    { label: 'Записей на ближайшие', value: String(data.upcoming_registrations), hint: `${data.upcoming_events} событий впереди` },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Title>Кабинет СМУС</Title>
        <Lead>Вовлечённость молодых сотрудников по всем филиалам</Lead>
        <Button title="Новое событие" onPress={() => navigation.navigate('StudioEventForm', {})} />
        {data.unmarked_events > 0 ? (
          <Card style={styles.warn}>
            <Text style={styles.warnTitle}>Не отмечена явка: {data.unmarked_events}</Text>
            <Text style={styles.hint}>Пока явка не отмечена, участники не получают баллы.</Text>
            {unmarked.map((event) => (
              <Pressable key={event.id} onPress={() => navigation.navigate('StudioEvent', { id: event.id })}>
                <Text style={styles.link}>{event.title}</Text>
              </Pressable>
            ))}
          </Card>
        ) : null}
        <View style={styles.grid}>
          {cards.map((card) => (
            <Card key={card.label} style={styles.stat}>
              <Text style={styles.hint}>{card.label}</Text>
              <Text style={styles.value}>{card.value}</Text>
              <Text style={styles.hint}>{card.hint}</Text>
            </Card>
          ))}
        </View>
        <Card>
          <Text style={styles.section}>Записи и посещения по месяцам</Text>
          {data.months.map((item) => (
            <Text key={item.month} style={styles.line}>
              {item.month.slice(0, 7)} · записались {item.registered}, пришли {item.attended}
            </Text>
          ))}
        </Card>
        <Card>
          <Text style={styles.section}>Посещения по направлениям</Text>
          {data.categories.map((item) => (
            <Text key={item.slug} style={styles.line}>
              {item.name}: {item.attended}
            </Text>
          ))}
        </Card>
        <Card>
          <Text style={styles.section}>Филиалы</Text>
          {data.branches.map((branch) => (
            <Text key={branch.id} style={styles.line}>
              {branch.name}: {branch.members} участников, активных {branch.active}, явка{' '}
              {branch.attendance === null ? '—' : `${branch.attendance}%`}
            </Text>
          ))}
        </Card>
        {past?.length ? (
          <Card>
            <Text style={styles.section}>Последние события</Text>
            {past.slice(0, 5).map((event) => (
              <Pressable key={event.id} onPress={() => navigation.navigate('StudioEvent', { id: event.id })}>
                <Text style={styles.link}>{event.title}</Text>
                <Text style={styles.hint}>
                  {formatDayTime(event.starts_at)} · {event.rating ? `★ ${event.rating.toFixed(1)}` : 'без оценок'}
                </Text>
              </Pressable>
            ))}
          </Card>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32, gap: 0 },
  warn: { backgroundColor: '#FFF7E8', borderColor: '#F3D7A1', marginTop: 12 },
  warnTitle: { fontWeight: '800', color: colors.warning, marginBottom: 6 },
  hint: { color: colors.muted, marginTop: 2 },
  link: { color: colors.brand, fontWeight: '700', marginTop: 8 },
  grid: { marginTop: 12 },
  stat: { marginBottom: 8 },
  value: { fontSize: 26, fontWeight: '800', color: colors.ink },
  section: { fontWeight: '700', fontSize: 16, color: colors.ink, marginBottom: 8 },
  line: { color: colors.ink, marginBottom: 6 },
});