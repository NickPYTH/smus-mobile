import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNotificationsQuery, useReadAllMutation } from '../api';
import { fromNow } from '../format';
import type { RootStackParamList } from '../navigation';
import { colors } from '../theme';
import { Empty, Loader } from '../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

export const NotificationsScreen = ({ navigation }: Props) => {
  const { data, isLoading } = useNotificationsQuery(undefined, { pollingInterval: 10000 });
  const [readAll] = useReadAllMutation();

  useEffect(() => {
    if (data?.unread) void readAll();
  }, [data?.unread, readAll]);

  const follow = (link: string) => {
    const event = link.match(/events\/(\d+)/);
    if (event) navigation.navigate('Event', { id: Number(event[1]) });
    else if (link.includes('achievement')) navigation.navigate('Achievements');
  };

  if (isLoading) return <Loader />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {!data?.items.length ? (
        <Empty title="Пока тихо" />
      ) : (
        data.items.map((item) => (
          <Pressable key={item.id} onPress={() => follow(item.link)} style={[styles.item, !item.is_read && styles.fresh]}>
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
