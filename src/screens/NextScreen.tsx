import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { Card, Lead, Title } from '../ui';

const ideas = [
  { title: 'Научный трек', text: 'Путь от первого доклада до публикации: наставник, этапы, статусы заявки на конференцию.', tone: '#6A4DF5' },
  { title: 'Паспорт специалиста', text: 'Навыки, проекты и достижения молодого сотрудника на одной странице — для руководителя и кадровой службы.', tone: '#0E7FD6' },
  { title: 'Клубы по интересам', text: 'Бег, английский, настольные игры: постоянные сообщества со своим расписанием и чатом.', tone: '#0B8F5E' },
  { title: 'Магазин призов', text: 'Баллы можно обменять на мерч, билеты или дополнительный выходной. Нужно решение о бюджете.', tone: '#C2318B' },
  { title: 'Адаптация новичка', text: 'План первых 90 дней: знакомство с отделом, наставник, первые события. Сознательно отложено до пилота.', tone: '#D9501E' },
  { title: 'Интеграции', text: 'Вход через корпоративную учётную запись, календарь, рассылка в почту и мессенджер.', tone: '#101828' },
];

export const NextScreen = () => (
  <ScrollView contentContainerStyle={styles.content}>
    <Title>Что дальше</Title>
    <Lead>Пилот проверяет главное: приходят ли люди на события и возвращаются ли. Если да — платформу можно развивать так.</Lead>
    {ideas.map((idea, index) => (
      <Card key={idea.title}>
        <View style={[styles.num, { backgroundColor: idea.tone }]}>
          <Text style={styles.numText}>{index + 1}</Text>
        </View>
        <Text style={styles.title}>{idea.title}</Text>
        <Text style={styles.text}>{idea.text}</Text>
      </Card>
    ))}
    <Card>
      <Text style={styles.title}>Как поймём, что пилот удался</Text>
      <Text style={styles.metric}>60% молодых сотрудников зарегистрировались за первый квартал</Text>
      <Text style={styles.metric}>40% из них побывали хотя бы на одном событии</Text>
      <Text style={styles.metric}>4,3 средняя оценка событий по отзывам</Text>
      <Text style={styles.text}>Цифры — предложение для обсуждения, их можно поменять под цели компании.</Text>
    </Card>
  </ScrollView>
);

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  num: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  numText: { color: colors.white, fontWeight: '800' },
  title: { fontWeight: '700', fontSize: 16, color: colors.ink, marginBottom: 6 },
  text: { color: colors.muted, lineHeight: 20 },
  metric: { color: colors.ink, marginBottom: 8 },
});
