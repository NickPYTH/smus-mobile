import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppTabBar } from './AppTabBar';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { useMeQuery } from './api';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { AssistantScreen } from './screens/AssistantScreen';
import { EventScreen } from './screens/EventScreen';
import { EventsScreen } from './screens/EventsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MoreScreen } from './screens/MoreScreen';
import { NextScreen } from './screens/NextScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RatingScreen } from './screens/RatingScreen';
import { StudioEventFormScreen } from './screens/StudioEventFormScreen';
import { StudioEventScreen } from './screens/StudioEventScreen';
import { StudioEventsScreen } from './screens/StudioEventsScreen';
import { StudioScreen } from './screens/StudioScreen';
import { UserScreen } from './screens/UserScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { hydrateSession, useAppDispatch, useIsAuthorized, useSession, useSessionReady } from './store';
import { colors } from './theme';
import { ErrorBox, Loader, Screen } from './ui';

export type EventsTab = 'upcoming' | 'calendar' | 'mine' | 'past';

export type MemberTabParamList = {
  Home: undefined;
  Events: { tab?: EventsTab } | undefined;
  Assistant: undefined;
  Rating: undefined;
  More: undefined;
};

export type OrganizerTabParamList = {
  Studio: undefined;
  StudioEvents: undefined;
  Rating: undefined;
  More: undefined;
};

export type MainTabParamList = MemberTabParamList & OrganizerTabParamList;

export type RootStackParamList = {
  Welcome: undefined;
  Onboarding: undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Event: { id: number };
  User: { id: number };
  Notifications: undefined;
  Profile: undefined;
  Achievements: undefined;
  Next: undefined;
  StudioEvent: { id: number };
  StudioEventForm: { id?: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const MemberTabs = createBottomTabNavigator<MemberTabParamList>();
const OrganizerTabs = createBottomTabNavigator<OrganizerTabParamList>();

const tabScreenOptions = {
  headerShown: false,
  lazy: true,
};

const MemberNav = () => (
  <MemberTabs.Navigator
    tabBar={(props) => <AppTabBar {...props} />}
    screenOptions={tabScreenOptions}
    detachInactiveScreens
  >
    <MemberTabs.Screen name="Home" component={HomeScreen} options={{ title: 'Главная' }} />
    <MemberTabs.Screen name="Events" component={EventsScreen} options={{ title: 'События' }} />
    <MemberTabs.Screen name="Assistant" component={AssistantScreen} options={{ title: 'AI' }} />
    <MemberTabs.Screen name="Rating" component={RatingScreen} options={{ title: 'Рейтинг' }} />
    <MemberTabs.Screen name="More" component={MoreScreen} options={{ title: 'Ещё' }} />
  </MemberTabs.Navigator>
);

const OrganizerNav = () => (
  <OrganizerTabs.Navigator
    tabBar={(props) => <AppTabBar {...props} />}
    screenOptions={tabScreenOptions}
    detachInactiveScreens
  >
    <OrganizerTabs.Screen name="Studio" component={StudioScreen} options={{ title: 'Показатели' }} />
    <OrganizerTabs.Screen name="StudioEvents" component={StudioEventsScreen} options={{ title: 'События' }} />
    <OrganizerTabs.Screen name="Rating" component={RatingScreen} options={{ title: 'Рейтинг' }} />
    <OrganizerTabs.Screen name="More" component={MoreScreen} options={{ title: 'Ещё' }} />
  </OrganizerTabs.Navigator>
);

const MainTabs = () => {
  const { data: me } = useMeQuery();
  return me?.role === 'organizer' ? <OrganizerNav /> : <MemberNav />;
};

const Root = () => {
  const dispatch = useAppDispatch();
  const ready = useSessionReady();
  const authorized = useIsAuthorized();
  const me = useMeQuery(undefined, { skip: !authorized });
  const { signOut } = useSession();

  useEffect(() => {
    void dispatch(hydrateSession());
  }, [dispatch]);

  useEffect(() => {
    if (authorized && (me.error as { status?: number } | undefined)?.status === 401) {
      void signOut();
    }
  }, [authorized, me.error, signOut]);

  if (!ready) return <Loader />;
  if (!authorized) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
      </Stack.Navigator>
    );
  }
  if (me.isLoading) return <Loader />;
  if (!me.data) {
    return (
      <Screen>
        <ErrorBox text="Не удалось загрузить профиль" onRetry={me.refetch} />
      </Screen>
    );
  }
  if (me.data.role === 'member' && !me.data.onboarded) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.ink,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.page },
        contentStyle: { backgroundColor: colors.page },
      }}
    >
      <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="Event" component={EventScreen} options={{ title: 'Событие' }} />
      <Stack.Screen name="User" component={UserScreen} options={{ title: 'Участник' }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Уведомления' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Профиль' }} />
      <Stack.Screen name="Achievements" component={AchievementsScreen} options={{ title: 'Достижения' }} />
      <Stack.Screen name="Next" component={NextScreen} options={{ title: 'Что дальше' }} />
      <Stack.Screen name="StudioEvent" component={StudioEventScreen} options={{ title: 'Участники' }} />
      <Stack.Screen
        name="StudioEventForm"
        component={StudioEventFormScreen}
        options={({ route }) => ({ title: route.params?.id ? 'Изменить событие' : 'Новое событие' })}
      />
    </Stack.Navigator>
  );
};

export const AppNavigation = () => (
  <NavigationContainer>
    <Root />
  </NavigationContainer>
);
