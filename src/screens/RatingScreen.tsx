import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useBranchRatingQuery, useBranchesQuery, useMeQuery, useRatingQuery } from '../api';
import { errorText } from '../errors';
import type { RootStackParamList } from '../navigation';
import { colors } from '../theme';
import type { RatingPeriod } from '../types';
import { Avatar, Card, Chip, ErrorBox, Lead, Loader, Segmented, Title } from '../ui';

export const RatingScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [period, setPeriod] = useState<RatingPeriod>('all');
  const [view, setView] = useState<'people' | 'branches'>('people');
  const [branch, setBranch] = useState<number | undefined>();
  const { data: me } = useMeQuery();
  const { data: branches } = useBranchesQuery();
  const rating = useRatingQuery({ period, branch }, { skip: view !== 'people' });
  const branchRating = useBranchRatingQuery(period, { skip: view !== 'branches' });
  const showChange = period === 'all' && !branch;
  const meOutside = rating.data?.me && !rating.data.rows.some((row) => row.user.id === me?.id);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Title>Рейтинг</Title>
        <Lead>Баллы за посещения, отзывы и достижения. Обновляется сразу.</Lead>
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { label: 'Участники', value: 'people' },
            { label: 'Филиалы', value: 'branches' },
          ]}
        />
        <Segmented
          value={period}
          onChange={setPeriod}
          options={[
            { label: 'Месяц', value: 'month' },
            { label: 'Полгода', value: 'half' },
            { label: 'Всё время', value: 'all' },
          ]}
        />
        {view === 'people' ? (
          <View style={styles.chips}>
            <Chip label="Все филиалы" active={!branch} onPress={() => setBranch(undefined)} />
            {branches?.map((item) => (
              <Chip key={item.id} label={item.name} active={branch === item.id} onPress={() => setBranch(item.id)} />
            ))}
          </View>
        ) : null}

        {view === 'people' ? (
          rating.isLoading ? (
            <Loader />
          ) : rating.error || !rating.data ? (
            <ErrorBox text={errorText(rating.error)} onRetry={rating.refetch} />
          ) : (
            <Card>
              {showChange ? <Text style={styles.hint}>Стрелки — изменение места за неделю.</Text> : null}
              {rating.data.rows.map((row) => (
                <Pressable
                  key={row.user.id}
                  onPress={() => navigation.navigate('User', { id: row.user.id })}
                  style={[styles.row, row.user.id === me?.id && styles.me]}
                >
                  <Text style={styles.rank}>{row.rank}</Text>
                  <Avatar name={row.user.name} src={row.user.avatar} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{row.user.name}</Text>
                    <Text style={styles.hint}>
                      {row.level ?? row.user.branch_name}
                      {showChange && row.change ? ` · ${row.change > 0 ? '↑' : '↓'} ${Math.abs(row.change)}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.points}>{row.points}</Text>
                </Pressable>
              ))}
              {meOutside && rating.data.me ? (
                <>
                  <Text style={[styles.hint, { marginTop: 12 }]}>Ваше место</Text>
                  <View style={[styles.row, styles.me]}>
                    <Text style={styles.rank}>{rating.data.me.rank}</Text>
                    <Avatar name={rating.data.me.user.name} src={rating.data.me.user.avatar} size={36} />
                    <Text style={[styles.name, { flex: 1 }]}>{rating.data.me.user.name}</Text>
                    <Text style={styles.points}>{rating.data.me.points}</Text>
                  </View>
                </>
              ) : null}
            </Card>
          )
        ) : branchRating.isLoading ? (
          <Loader />
        ) : branchRating.error || !branchRating.data ? (
          <ErrorBox text={errorText(branchRating.error)} onRetry={branchRating.refetch} />
        ) : (
          <Card>
            <Text style={styles.hint}>Филиалы сравниваются по среднему баллу участника, чтобы размер не решал.</Text>
            {branchRating.data.map((row, index) => {
              const max = branchRating.data![0].average || 1;
              return (
                <View key={row.id} style={[styles.branch, row.id === me?.branch?.id && styles.me]}>
                  <Text style={styles.rank}>{index + 1}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{row.name}</Text>
                    <Text style={styles.hint}>
                      {row.city} · {row.members} участников
                    </Text>
                    <View style={styles.bar}>
                      <View style={[styles.barFill, { width: `${(row.average / max) * 100}%` }]} />
                    </View>
                  </View>
                  <Text style={styles.points}>{row.average}</Text>
                </View>
              );
            })}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  hint: { color: colors.muted, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  me: { backgroundColor: '#EEF2FF', borderRadius: 12, paddingHorizontal: 8 },
  rank: { width: 24, fontWeight: '800', color: colors.ink },
  name: { fontWeight: '700', color: colors.ink },
  points: { fontWeight: '800', color: colors.ink },
  branch: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  bar: { height: 8, backgroundColor: colors.line, borderRadius: 8, overflow: 'hidden', marginTop: 6 },
  barFill: { height: 8, backgroundColor: colors.brand },
});
