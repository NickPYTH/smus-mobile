import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useProfileQuery } from '../api';
import { errorText } from '../errors';
import { plural } from '../format';
import type { RootStackParamList } from '../navigation';
import { colors } from '../theme';
import { Avatar, Card, Chip, ErrorBox, Loader } from '../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'User'>;

export const UserScreen = ({ route }: Props) => {
  const query = useProfileQuery(route.params.id);
  const user = query.data;

  if (query.isLoading) return <Loader />;
  if (!user) return <ErrorBox text={errorText(query.error)} onRetry={query.refetch} />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.head}>
          <Avatar name={user.name} src={user.avatar} size={84} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.hint}>
              @{user.nickname}
              {user.position ? ` · ${user.position}` : ''}
              {user.branch_name ? ` · ${user.branch_name}` : ''}
            </Text>
            {user.about ? <Text style={styles.about}>{user.about}</Text> : null}
          </View>
        </View>
        <View style={styles.wrap}>
          {user.interests.map((category) => (
            <Chip key={category.id} label={category.name} color={category.color} />
          ))}
        </View>
        <View style={styles.stats}>
          <Stat label="Баллы" value={String(user.points)} />
          <Stat label="Уровень" value={user.level.title} />
          <Stat label="Место" value={user.rank ? String(user.rank) : '—'} />
          <Stat label="Посещено" value={String(user.attended)} />
        </View>
      </Card>
      <Card>
        <Text style={styles.section}>
          Достижения · {plural(user.achievements.length, ['достижение', 'достижения', 'достижений'])}
        </Text>
        {user.achievements.length ? (
          user.achievements.map(({ achievement }) => (
            <Text key={achievement.id} style={styles.item}>
              {achievement.title}
            </Text>
          ))
        ) : (
          <Text style={styles.hint}>Пока нет достижений.</Text>
        )}
      </Card>
    </ScrollView>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.stat}>
    <Text style={styles.hint}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  head: { flexDirection: 'row', gap: 12 },
  name: { fontSize: 22, fontWeight: '800', color: colors.ink },
  hint: { color: colors.muted, marginTop: 4 },
  about: { color: colors.ink, marginTop: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  stat: { width: '50%', marginTop: 10 },
  statValue: { fontWeight: '800', color: colors.ink, fontSize: 16 },
  section: { fontWeight: '700', fontSize: 16, color: colors.ink, marginBottom: 8 },
  item: { color: colors.ink, marginBottom: 6 },
});
