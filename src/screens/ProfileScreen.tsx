import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { showAlert } from '../alert';
import * as ImagePicker from 'expo-image-picker';
import {
  useBranchesQuery,
  useCategoriesQuery,
  useMeQuery,
  usePointsQuery,
  useUpdateAvatarMutation,
  useUpdateMeMutation,
} from '../api';
import { errorText } from '../errors';
import { formatDayTime } from '../format';
import { colors } from '../theme';
import { Avatar, Button, Card, Chip, Field, Loader } from '../ui';

export const ProfileScreen = () => {
  const { data: me } = useMeQuery();
  const points = usePointsQuery(undefined, { skip: me?.role !== 'member' });
  const { data: branches } = useBranchesQuery();
  const { data: categories } = useCategoriesQuery();
  const [update, { isLoading }] = useUpdateMeMutation();
  const [upload, avatarState] = useUpdateAvatarMutation();
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState('');
  const [about, setAbout] = useState('');
  const [branchId, setBranchId] = useState<number | undefined>();
  const [interests, setInterests] = useState<number[]>([]);

  useEffect(() => {
    if (!me) return;
    setName(me.name);
    setNickname(me.nickname);
    setPhone(me.phone);
    setPosition(me.position);
    setAbout(me.about);
    setBranchId(me.branch?.id);
    setInterests(me.interests.map((item) => item.id));
  }, [me]);

  if (!me) return <Loader />;

  const pickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert('Нужен доступ к фото');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    const body = new FormData();
    body.append('avatar', {
      uri: asset.uri,
      name: asset.fileName ?? 'avatar.jpg',
      type: asset.mimeType ?? 'image/jpeg',
    } as unknown as Blob);
    const uploaded = await upload(body);
    if (uploaded.error) showAlert('Не удалось загрузить фото', errorText(uploaded.error));
  };

  const save = async () => {
    const result = await update({
      name,
      nickname,
      phone,
      position,
      about,
      branch_id: branchId,
      interest_ids: interests,
    });
    if (result.data) showAlert('Профиль сохранён');
    else showAlert('Не получилось сохранить', errorText(result.error));
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Card>
        <Pressable onPress={pickAvatar} style={styles.head}>
          <Avatar name={me.name} src={me.avatar} size={72} />
          <View>
            <Text style={styles.name}>{me.name}</Text>
            <Text style={styles.hint}>
              @{me.nickname}
              {me.role === 'member' ? ` · ${me.points} баллов` : ' · Организатор'}
            </Text>
            <Text style={styles.hint}>{avatarState.isLoading ? 'Загружаем фото…' : 'Нажмите на фото, чтобы сменить'}</Text>
          </View>
        </Pressable>
      </Card>
      <Field label="Имя и фамилия" value={name} onChangeText={setName} />
      <Field label="Никнейм" value={nickname} onChangeText={setNickname} autoCapitalize="none" />
      <Field label="Телефон" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label="Должность" value={position} onChangeText={setPosition} placeholder="Например, инженер" />
      <Text style={styles.label}>Филиал</Text>
      <View style={styles.wrap}>
        {branches?.map((branch) => (
          <Chip
            key={branch.id}
            label={branch.name}
            active={branchId === branch.id}
            onPress={() => setBranchId(branch.id)}
          />
        ))}
      </View>
      <Text style={styles.label}>Интересы</Text>
      <View style={styles.wrap}>
        {categories?.map((category) => (
          <Chip
            key={category.id}
            label={category.name}
            color={category.color}
            active={interests.includes(category.id)}
            onPress={() =>
              setInterests((current) =>
                current.includes(category.id) ? current.filter((id) => id !== category.id) : [...current, category.id],
              )
            }
          />
        ))}
      </View>
      <Field label="О себе" value={about} onChangeText={setAbout} multiline placeholder="Чем занимаетесь, что интересно" />
      <Button title="Сохранить" onPress={save} loading={isLoading} />

      {me.role === 'member' ? (
        <Card style={{ marginTop: 16 }}>
          <Text style={styles.section}>История баллов</Text>
          {points.data?.length ? (
            points.data.map((item) => (
              <View key={item.id} style={styles.point}>
                <View>
                  <Text style={styles.pointTitle}>{item.title}</Text>
                  <Text style={styles.hint}>{formatDayTime(item.created_at)}</Text>
                </View>
                <Text style={styles.amount}>+{item.amount}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.hint}>Баллы появятся после первого события.</Text>
          )}
        </Card>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  head: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  name: { fontSize: 20, fontWeight: '800', color: colors.ink },
  hint: { color: colors.muted, marginTop: 2 },
  label: { fontWeight: '700', color: colors.ink, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  section: { fontWeight: '700', fontSize: 16, color: colors.ink, marginBottom: 8 },
  point: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  pointTitle: { fontWeight: '700', color: colors.ink },
  amount: { fontWeight: '800', color: colors.brand },
});
