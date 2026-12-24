import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCategoriesQuery, useEventsQuery } from '../api';
import { EventCard } from '../eventUi';
import { errorText } from '../errors';
import { formatTime, monthTitle } from '../format';
import type { MemberTabParamList, RootStackParamList } from '../navigation';
import { colors } from '../theme';
import type { CategorySlug } from '../types';
import { Button, Chip, Empty, ErrorBox, Lead, Loader, Segmented, Title } from '../ui';

type Tab = 'upcoming' | 'calendar' | 'mine' | 'past';

export const EventsScreen = () => {
  const route = useRoute<RouteProp<MemberTabParamList, 'Events'>>();
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'upcoming');

  useEffect(() => {
    if (route.params?.tab) setTab(route.params.tab);
  }, [route.params?.tab]);
  const [category, setCategory] = useState<CategorySlug | undefined>();
  const [search, setSearch] = useState('');
  const { data: categories } = useCategoriesQuery();
  const period = tab === 'past' ? 'past' : tab === 'mine' ? 'all' : 'upcoming';
  const query = useEventsQuery({
    period,
    category,
    search: search || undefined,
    mine: tab === 'mine' ? 1 : undefined,
  });
  const events = query.data ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Title>События</Title>
        <Lead>Записывайтесь, приходите и получайте баллы</Lead>
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { label: 'Афиша', value: 'upcoming' },
            { label: 'Месяц', value: 'calendar' },
            { label: 'Мои', value: 'mine' },
            { label: 'Прошли', value: 'past' },
          ]}
        />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Найти событие"
          placeholderTextColor="#98A1B3"
          style={styles.search}
        />
        <View style={styles.chips}>
          <Chip label="Все" active={!category} onPress={() => setCategory(undefined)} />
          {categories?.map((item) => (
            <Chip
              key={item.slug}
              label={item.name}
              color={item.color}
              active={category === item.slug}
              onPress={() => setCategory(category === item.slug ? undefined : item.slug)}
            />
          ))}
        </View>
        {query.isLoading ? (
          <Loader />
        ) : query.error ? (
          <ErrorBox text={errorText(query.error)} onRetry={query.refetch} />
        ) : tab === 'calendar' ? (
          <MonthList events={events} />
        ) : events.length === 0 ? (
          <Empty
            title={tab === 'mine' ? 'Вы пока никуда не записаны' : 'Ничего не нашлось'}
            text={tab === 'mine' ? 'Загляните в афишу — там есть из чего выбрать.' : 'Попробуйте другое направление или слово.'}
          />
        ) : (
          events.map((event) => (
            <EventCard key={event.id} event={event} action={tab !== 'past' && !event.is_past} />
          ))
        )}
        {tab === 'mine' && events.length === 0 ? (
          <Button title="Открыть афишу" onPress={() => setTab('upcoming')} />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const MonthList = ({ events }: { events: { id: number; title: string; starts_at: string; category: { color: string } }[] }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const monthEvents = useMemo(
    () =>
      events.filter((event) => {
        const date = new Date(event.starts_at);
        return date.getFullYear() === cursor.year && date.getMonth() === cursor.month;
      }),
    [events, cursor],
  );

  const shift = (delta: number) => {
    const date = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: date.getFullYear(), month: date.getMonth() });
  };

  return (
    <View>
      <View style={styles.monthHead}>
        <Button title="‹" kind="ghost" onPress={() => shift(-1)} />
        <Text style={styles.monthTitle}>{monthTitle(cursor.year, cursor.month)}</Text>
        <Button title="›" kind="ghost" onPress={() => shift(1)} />
      </View>
      {monthEvents.length === 0 ? (
        <Empty title="В этом месяце событий нет" />
      ) : (
        monthEvents.map((event) => (
          <Pressable key={event.id} onPress={() => navigation.navigate('Event', { id: event.id })} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: event.category.color }]} />
            <Text style={styles.rowText}>
              {formatTime(event.starts_at)} · {new Date(event.starts_at).getDate()} · {event.title}
            </Text>
          </Pressable>
        ))
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },
  search: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 12,
    marginBottom: 12,
    color: colors.ink,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  monthHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  monthTitle: { fontWeight: '700', fontSize: 16, color: colors.ink },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  rowText: { color: colors.ink, flex: 1 },
});
