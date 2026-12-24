import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEventsQuery } from '../api';
import { EventCard } from '../eventUi';
import { errorText } from '../errors';
import type { RootStackParamList } from '../navigation';
import { colors } from '../theme';
import { Button, Empty, ErrorBox, Loader, Segmented, Title } from '../ui';

export const StudioEventsScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const query = useEventsQuery({ period: tab });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Title>События</Title>
        <Button title="Новое событие" onPress={() => navigation.navigate('StudioEventForm', {})} />
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { label: 'Будущие', value: 'upcoming' },
            { label: 'Прошедшие', value: 'past' },
          ]}
        />
        {query.isLoading ? (
          <Loader />
        ) : query.error || !query.data ? (
          <ErrorBox text={errorText(query.error)} onRetry={query.refetch} />
        ) : query.data.length === 0 ? (
          <Empty title="Событий пока нет" />
        ) : (
          query.data.map((event) => <EventCard key={event.id} event={event} studio />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32, gap: 12 },
});
