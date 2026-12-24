import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { showAlert } from '../alert';
import * as ImagePicker from 'expo-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBranchesQuery, useCategoriesQuery, useEventQuery, useSaveEventMutation } from '../api';
import { errorText } from '../errors';
import { combineLocal, toDateInput, toTimeInput } from '../format';
import type { RootStackParamList } from '../navigation';
import { colors } from '../theme';
import { Button, Chip, Field, Loader, Segmented } from '../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'StudioEventForm'>;

export const StudioEventFormScreen = ({ route, navigation }: Props) => {
  const id = route.params?.id;
  const query = useEventQuery(id ?? 0, { skip: !id });
  const { data: categories } = useCategoriesQuery();
  const { data: branches } = useBranchesQuery();
  const [save, { isLoading }] = useSaveEventMutation();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [branchId, setBranchId] = useState<number | undefined>();
  const [format, setFormat] = useState<'offline' | 'online'>('offline');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(toDateInput());
  const [start, setStart] = useState('18:00');
  const [end, setEnd] = useState('20:00');
  const [capacity, setCapacity] = useState('');
  const [points, setPoints] = useState('50');
  const [program, setProgram] = useState<{ time: string; title: string }[]>([]);
  const [cover, setCover] = useState<{ uri: string; name: string; type: string } | null>(null);

  useEffect(() => {
    const event = query.data;
    if (!event) return;
    setTitle(event.title);
    setSummary(event.summary);
    setDescription(event.description);
    setCategoryId(event.category.id);
    setBranchId(event.branch?.id);
    setFormat(event.format);
    setLocation(event.location);
    setDate(toDateInput(event.starts_at));
    setStart(toTimeInput(event.starts_at));
    setEnd(toTimeInput(event.ends_at, '20:00'));
    setCapacity(event.capacity ? String(event.capacity) : '');
    setPoints(String(event.points));
    setProgram(event.program);
  }, [query.data]);

  if (id && query.isLoading) return <Loader />;

  const pickCover = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert('Нужен доступ к фото');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    setCover({
      uri: asset.uri,
      name: asset.fileName ?? 'cover.jpg',
      type: asset.mimeType ?? 'image/jpeg',
    });
  };

  const submit = async () => {
    if (!title.trim() || !summary.trim() || !categoryId || !location.trim()) {
      showAlert('Проверьте поля формы');
      return;
    }
    const starts = combineLocal(date, start);
    const ends = combineLocal(date, end);
    if (new Date(ends) <= new Date(starts)) {
      showAlert('Окончание должно быть позже начала');
      return;
    }
    const body = new FormData();
    body.append('title', title.trim());
    body.append('summary', summary.trim());
    body.append('description', description);
    body.append('category_id', String(categoryId));
    body.append('branch_id', branchId ? String(branchId) : '');
    body.append('format', format);
    body.append('location', location.trim());
    body.append('starts_at', starts);
    body.append('ends_at', ends);
    if (capacity) body.append('capacity', capacity);
    body.append('points', points || '0');
    body.append(
      'program',
      JSON.stringify(program.filter((item) => item.title.trim()).map((item) => ({ time: item.time, title: item.title }))),
    );
    if (cover) {
      body.append('cover', { uri: cover.uri, name: cover.name, type: cover.type } as unknown as Blob);
    }
    const result = await save({ id, body });
    if (result.data) {
      showAlert(id ? 'Событие сохранено' : 'Событие опубликовано');
      navigation.replace('Event', { id: result.data.id });
    } else {
      showAlert('Проверьте поля формы', errorText(result.error));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Field label="Название" value={title} onChangeText={setTitle} placeholder="Например, Новогодний квиз" />
      <Field label="Коротко" value={summary} onChangeText={setSummary} placeholder="Одна строка для карточки" />
      <Field label="Описание" value={description} onChangeText={setDescription} multiline />
      <Text style={styles.label}>Направление</Text>
      <View style={styles.wrap}>
        {categories?.map((item) => (
          <Chip key={item.id} label={item.name} color={item.color} active={categoryId === item.id} onPress={() => setCategoryId(item.id)} />
        ))}
      </View>
      <Text style={styles.label}>Для кого</Text>
      <View style={styles.wrap}>
        <Chip label="Все филиалы" active={!branchId} onPress={() => setBranchId(undefined)} />
        {branches?.map((item) => (
          <Chip key={item.id} label={item.name} active={branchId === item.id} onPress={() => setBranchId(item.id)} />
        ))}
      </View>
      <Segmented
        value={format}
        onChange={setFormat}
        options={[
          { label: 'Очно', value: 'offline' },
          { label: 'Онлайн', value: 'online' },
        ]}
      />
      <Field label="Место" value={location} onChangeText={setLocation} placeholder="Зал, адрес или «Видеоконференция»" />
      <Field label="Дата" value={date} onChangeText={setDate} placeholder="ГГГГ-ММ-ДД" />
      <Field label="Начало" value={start} onChangeText={setStart} placeholder="18:00" />
      <Field label="Окончание" value={end} onChangeText={setEnd} placeholder="20:00" />
      <Field label="Количество мест" value={capacity} onChangeText={setCapacity} keyboardType="number-pad" placeholder="Пусто — без ограничений" />
      <Field label="Баллы за посещение" value={points} onChangeText={setPoints} keyboardType="number-pad" />
      <Text style={styles.label}>Программа</Text>
      {program.map((item, index) => (
        <View key={index}>
          <Field
            label={`Пункт ${index + 1}: время`}
            value={item.time}
            onChangeText={(value) =>
              setProgram((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, time: value } : row)))
            }
          />
          <Field
            label="Что будет"
            value={item.title}
            onChangeText={(value) =>
              setProgram((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, title: value } : row)))
            }
          />
        </View>
      ))}
      <Button title="Добавить пункт" kind="ghost" onPress={() => setProgram((current) => [...current, { time: '', title: '' }])} />
      <View style={{ height: 12 }} />
      <Button title={cover ? cover.name : 'Загрузить обложку'} kind="ghost" onPress={pickCover} />
      <View style={{ height: 12 }} />
      <Button title={id ? 'Сохранить' : 'Опубликовать'} onPress={submit} loading={isLoading} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  label: { fontWeight: '700', color: colors.ink, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
});
