import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNotificationsQuery, useReadAllMutation } from '../api';
import { fromNow } from '../format';
import type { EventsTab, RootStackParamList } from '../navigation';
import { colors } from '../theme';
import { Empty, Loader } from '../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

const eventsTabFromLink = (link: string): EventsTab | undefined => {
  if (link.includes('tab=mine')) return 'mine';
  if (link.includes('tab=past')) return 'past';
  return undefined;
};

export const NotificationsScreen = ({ navigation }: Props) => {
  const { data, isLoading } = useNotificationsQuery(undefined, { pollingInterval: 10000 });
  const [readAll] = useReadAllMutation();

  useEffect(() => {
    if (data?.unread) void readAll();
  }, [data?.unread, readAll]);

  const follow = (link: string) => {
    if (!link) return;
    const event = link.match(/events\/(\d+)/);
    if (event) {
      navigation.navigate('Event', { id: Number(event[1]) });
      return;
    }
    if (link.includes('achievement')) {
      navigation.navigate('Achievements');
      return;
    }
    if (link.startsWith('/rating') || link.includes('rating')) {
      navigation.navigate('Main', { screen: 'Rating' });
      return;
    }
    if (link.startsWith('/events') || link.includes('/events')) {
      const tab = eventsTabFromLink(link);
      navigation.navigate('Main', { screen: 'Events', params: tab ? { tab } : undefined });
      return;
    }
    if (link.startsWith('/assistant')) {
      navigation.navigate('Main', { screen: 'Assistant' });
    }
  };

  if (isLoading) return <Loader />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {!data?.items.length ? (
        <Empty title="Пока тихо" />
      ) : (
        data.items.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => follow(item.link)}
            style={[styles.item, !item.is_read && styles.fresh]}
          >
            <Text style={styles.title}>{item.title}</Text>
            {item.text ? <Text style={styles.text}>{item.text}</Text> : null}
            <Text style={styles.time}>{fromNow(item.created_at)}</Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  item: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  fresh: { borderColor: colors.brand },
  title: { fontWeight: '700', color: colors.ink },
  text: { color: colors.muted, marginTop: 4 },
  time: { color: colors.muted, marginTop: 6, fontSize: 12 },
});