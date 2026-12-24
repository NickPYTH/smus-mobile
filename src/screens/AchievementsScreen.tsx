import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAchievementsQuery, useMeQuery } from '../api';
import { errorText } from '../errors';
import { formatDay, plural, pointsText } from '../format';
import { colors } from '../theme';
import type { Tier } from '../types';
import { Card, ErrorBox, Lead, Loader, Title } from '../ui';

const tierNames: Record<Tier, string> = { bronze: 'Бронза', silver: 'Серебро', gold: 'Золото' };
const tierColors: Record<Tier, string> = { bronze: '#B86A38', silver: '#5B6577', gold: '#C77700' };

export const AchievementsScreen = () => {
  const query = useAchievementsQuery();
  const { data: me } = useMeQuery();

  if (query.isLoading) return <Loader />;
  if (!query.data) return <ErrorBox text={errorText(query.error)} onRetry={query.refetch} />;

  const earned = query.data.filter((item) => item.earned_at).length;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Title>Достижения</Title>
      <Lead>
        Получено {earned} из {query.data.length}. За каждое — дополнительные баллы.
      </Lead>
      {me?.role === 'member' ? (
        <Card>
          <Text style={styles.points}>{me.points.toLocaleString('ru-RU')}</Text>
          <Text style={styles.hint}>
            {me.level.title} · {pointsText(me.points)}
          </Text>
        </Card>
      ) : null}
      {query.data.map((item) => {
        const done = Boolean(item.earned_at);
        return (
          <Card key={item.id} style={!done ? { opacity: 0.78 } : undefined}>
            <View style={styles.row}>
              <View style={[styles.medal, { backgroundColor: done ? tierColors[item.tier] : colors.line }]}>
                <Text style={styles.medalText}>{item.title.slice(0, 1)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.tier, { color: tierColors[item.tier] }]}>{tierNames[item.tier]}</Text>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.hint}>{item.description}</Text>
                {done ? (
                  <Text style={styles.hint}>
                    Получено {formatDay(item.earned_at!)} · +{item.bonus}
                  </Text>
                ) : (
                  <>
                    <View style={styles.bar}>
                      <View style={[styles.barFill, { width: `${(item.progress / item.threshold) * 100}%` }]} />
                    </View>
                    <Text style={styles.hint}>
                      {item.progress} из {item.threshold} · +{item.bonus}
                    </Text>
                  </>
                )}
                <Text style={styles.hint}>
                  {plural(item.owners, ['участник получил', 'участника получили', 'участников получили'])}
                </Text>
              </View>
            </View>
          </Card>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  points: { fontSize: 28, fontWeight: '800', color: colors.ink },
  hint: { color: colors.muted, marginTop: 4 },
  row: { flexDirection: 'row', gap: 12 },
  medal: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  medalText: { color: colors.white, fontWeight: '800', fontSize: 20 },
  tier: { fontWeight: '700', fontSize: 12 },
  title: { fontWeight: '700', fontSize: 16, color: colors.ink },
  bar: { height: 8, backgroundColor: colors.line, borderRadius: 8, overflow: 'hidden', marginTop: 8 },
  barFill: { height: 8, backgroundColor: colors.brand },
});
