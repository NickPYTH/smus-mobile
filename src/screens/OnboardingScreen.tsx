import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { showAlert } from '../alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBranchesQuery, useCategoriesQuery, useMeQuery, useUpdateMeMutation } from '../api';
import { errorText } from '../errors';
import { colors } from '../theme';
import { Button, Chip, Loader, Logo } from '../ui';

export const OnboardingScreen = () => {
  const { data: me } = useMeQuery();
  const { data: branches } = useBranchesQuery();
  const { data: categories } = useCategoriesQuery();
  const [update, { isLoading }] = useUpdateMeMutation();
  const [branchId, setBranchId] = useState<number | null>(null);
  const [interests, setInterests] = useState<number[]>([]);

  if (!branches || !categories) return <Loader />;

  const submit = async () => {
    if (!branchId) {
      showAlert('Выберите филиал');
      return;
    }
    if (!interests.length) {
      showAlert('Выберите хотя бы одно направление');
      return;
    }
    const result = await update({ branch_id: branchId, interest_ids: interests, onboarded: true });
    if (result.error) showAlert('Не получилось сохранить', errorText(result.error));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Logo />
        <Text style={styles.title}>Привет, {me?.name.split(' ')[0] ?? ''}!</Text>
        <Text style={styles.lead}>Два вопроса, чтобы подобрать события рядом с вами и по интересам.</Text>
        <Text style={styles.label}>Филиал</Text>
        <View style={styles.wrap}>
          {branches.map((branch) => (
            <Chip
              key={branch.id}
              label={`${branch.name}, ${branch.city}`}
              active={branchId === branch.id}
              onPress={() => setBranchId(branch.id)}
            />
          ))}
        </View>
        <Text style={styles.label}>Что вам интересно</Text>
        <Text style={styles.hint}>По интересам подберём события. Можно выбрать несколько.</Text>
        <View style={styles.wrap}>
          {categories.map((category) => (
            <Chip
              key={category.id}
              label={category.name}
              color={category.color}
              active={interests.includes(category.id)}
              onPress={() =>
                setInterests((current) =>
                  current.includes(category.id)
                    ? current.filter((id) => id !== category.id)
                    : [...current, category.id],
                )
              }
            />
          ))}
        </View>
        <Button title="Показать события" onPress={submit} loading={isLoading} block />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  content: { padding: 20 },
  title: { fontSize: 28, fontWeight: '800', color: colors.ink, marginTop: 18 },
  lead: { color: colors.muted, marginTop: 8, marginBottom: 20, fontSize: 16, lineHeight: 22 },
  label: { fontWeight: '700', color: colors.ink, marginBottom: 8 },
  hint: { color: colors.muted, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
});
