import { createAction } from '@reduxjs/toolkit';
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { API_URL } from './config';
import { tokenStorage } from './storage';
import type {
  Achievement,
  Branch,
  BranchRow,
  Category,
  Chat,
  ChatMessage,
  EventFilters,
  EventItem,
  Me,
  MeUpdate,
  NewsItem,
  NotificationItem,
  Participant,
  PointRecord,
  PublicProfile,
  RatingPeriod,
  RatingRow,
  RegisterData,
  RegistrationStatus,
  Review,
  Role,
  Stats,
  Tokens,
} from './types';

export const sessionExpired = createAction('session/expired');

const rawQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers) => {
    const tokens = tokenStorage.get();
    if (tokens) headers.set('Authorization', `Bearer ${tokens.access}`);
    return headers;
  },
});

let refreshing: Promise<boolean> | null = null;

const queryWithRefresh: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extra,
) => {
  const before = tokenStorage.get();
  const result = await rawQuery(args, api, extra);
  const url = typeof args === 'string' ? args : args.url;
  if (result.error?.status !== 401 || !before || url.startsWith('auth/')) return result;

  const alreadyRenewed = tokenStorage.get()?.access !== before.access;
  if (!alreadyRenewed) {
    refreshing ??= (async () => {
      const response = await rawQuery(
        { url: 'auth/refresh/', method: 'POST', body: { refresh: before.refresh } },
        api,
        extra,
      );
      const data = response.data as Partial<Tokens> | undefined;
      if (!data?.access) return false;
      await tokenStorage.set({ access: data.access, refresh: data.refresh ?? before.refresh });
      return true;
    })().finally(() => {
      refreshing = null;
    });
    if (!(await refreshing)) {
      api.dispatch(sessionExpired());
      return result;
    }
  }
  return rawQuery(args, api, extra);
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: queryWithRefresh,
  tagTypes: [
    'Me',
    'Event',
    'Review',
    'Participants',
    'Rating',
    'Achievement',
    'Points',
    'Notification',
    'Chat',
    'Stats',
    'Profile',
  ],
  endpoints: (build) => ({
    config: build.query<{ demo_mode: boolean }, void>({ query: () => 'config/' }),
    branches: build.query<Branch[], void>({ query: () => 'branches/' }),
    categories: build.query<Category[], void>({ query: () => 'categories/' }),
    news: build.query<NewsItem[], void>({ query: () => 'news/' }),
    register: build.mutation<Tokens, RegisterData>({
      query: (body) => ({ url: 'auth/register/', method: 'POST', body }),
    }),
    login: build.mutation<Tokens, { email: string; password: string }>({
      query: (body) => ({ url: 'auth/login/', method: 'POST', body }),
    }),
    demoLogin: build.mutation<Tokens, Role>({
      query: (role) => ({ url: 'auth/demo/', method: 'POST', body: { role } }),
    }),
    resetDemo: build.mutation<void, void>({
      query: () => ({ url: 'demo/reset/', method: 'POST' }),
    }),
    me: build.query<Me, void>({ query: () => 'me/', providesTags: ['Me'] }),
    updateMe: build.mutation<Me, MeUpdate>({
      query: (body) => ({ url: 'me/', method: 'PATCH', body }),
      invalidatesTags: ['Me', 'Profile', 'Points', 'Rating', 'Achievement'],
    }),
    updateAvatar: build.mutation<Me, FormData>({
      query: (body) => ({ url: 'me/', method: 'PATCH', body }),
      invalidatesTags: ['Me', 'Profile', 'Rating'],
    }),
    profile: build.query<PublicProfile, number>({
      query: (id) => `users/${id}/`,
      providesTags: ['Profile'],
    }),
    points: build.query<PointRecord[], void>({ query: () => 'points/', providesTags: ['Points'] }),
    events: build.query<EventItem[], EventFilters | void>({
      query: (params) => ({ url: 'events/', params: params ?? undefined }),
      providesTags: ['Event'],
    }),
    event: build.query<EventItem, number>({
      query: (id) => `events/${id}/`,
      providesTags: ['Event'],
    }),
    saveEvent: build.mutation<EventItem, { id?: number; body: FormData }>({
      query: ({ id, body }) => ({
        url: id ? `events/${id}/` : 'events/',
        method: id ? 'PATCH' : 'POST',
        body,
      }),
      invalidatesTags: ['Event', 'Participants', 'Stats'],
    }),
    deleteEvent: build.mutation<void, number>({
      query: (id) => ({ url: `events/${id}/`, method: 'DELETE' }),
      invalidatesTags: ['Event', 'Stats'],
    }),
    registerForEvent: build.mutation<EventItem, number>({
      query: (id) => ({ url: `events/${id}/register/`, method: 'POST' }),
      invalidatesTags: ['Event', 'Stats'],
    }),
    cancelRegistration: build.mutation<EventItem, number>({
      query: (id) => ({ url: `events/${id}/cancel/`, method: 'POST' }),
      invalidatesTags: ['Event', 'Stats'],
    }),
    reviews: build.query<Review[], number>({
      query: (id) => `events/${id}/reviews/`,
      providesTags: ['Review'],
    }),
    leaveReview: build.mutation<Review, { id: number; rating: number; text: string }>({
      query: ({ id, ...body }) => ({ url: `events/${id}/reviews/`, method: 'POST', body }),
      invalidatesTags: ['Review', 'Event', 'Me', 'Points', 'Rating', 'Achievement'],
    }),
    participants: build.query<Participant[], number>({
      query: (id) => `events/${id}/participants/`,
      providesTags: ['Participants'],
    }),
    markAttendance: build.mutation<
      { updated: number },
      { id: number; registration_ids: number[]; status: RegistrationStatus }
    >({
      query: ({ id, ...body }) => ({ url: `events/${id}/attendance/`, method: 'POST', body }),
      invalidatesTags: ['Participants', 'Event', 'Stats', 'Rating'],
    }),
    rating: build.query<
      { rows: RatingRow[]; me: RatingRow | null; total: number },
      { period: RatingPeriod; branch?: number }
    >({
      query: (params) => ({ url: 'rating/', params }),
      providesTags: ['Rating'],
    }),
    branchRating: build.query<BranchRow[], RatingPeriod>({
      query: (period) => ({ url: 'rating/branches/', params: { period } }),
      providesTags: ['Rating'],
    }),
    achievements: build.query<Achievement[], void>({
      query: () => 'achievements/',
      providesTags: ['Achievement'],
    }),
    chat: build.query<Chat, void>({ query: () => 'assistant/', providesTags: ['Chat', 'Event'] }),
    ask: build.mutation<ChatMessage[], string>({
      query: (text) => ({ url: 'assistant/', method: 'POST', body: { text } }),
      async onQueryStarted(text, { dispatch, queryFulfilled }) {
        const draft: ChatMessage = {
          id: -Date.now(),
          role: 'user',
          content: text,
          created_at: new Date().toISOString(),
          events: [],
        };
        const patch = dispatch(
          api.util.updateQueryData('chat', undefined, (chat) => {
            chat.messages.push(draft);
          }),
        );
        try {
          const { data } = await queryFulfilled;
          dispatch(
            api.util.updateQueryData('chat', undefined, (chat) => {
              const known = new Set(data.map((message) => message.id));
              chat.messages = chat.messages.filter(
                (message) => message.id !== draft.id && !known.has(message.id),
              );
              chat.messages.push(...data);
            }),
          );
        } catch {
          patch.undo();
        }
      },
    }),
    clearChat: build.mutation<void, void>({
      query: () => ({ url: 'assistant/', method: 'DELETE' }),
      invalidatesTags: ['Chat'],
    }),
    notifications: build.query<{ unread: number; items: NotificationItem[] }, void>({
      query: () => 'notifications/',
      providesTags: ['Notification'],
    }),
    readAll: build.mutation<void, void>({
      query: () => ({ url: 'notifications/read-all/', method: 'POST' }),
      invalidatesTags: ['Notification'],
    }),
    stats: build.query<Stats, void>({ query: () => 'stats/', providesTags: ['Stats'] }),
  }),
});

export const {
  useConfigQuery,
  useBranchesQuery,
  useCategoriesQuery,
  useNewsQuery,
  useRegisterMutation,
  useLoginMutation,
  useDemoLoginMutation,
  useResetDemoMutation,
  useMeQuery,
  useUpdateMeMutation,
  useUpdateAvatarMutation,
  useProfileQuery,
  usePointsQuery,
  useEventsQuery,
  useEventQuery,
  useSaveEventMutation,
  useDeleteEventMutation,
  useRegisterForEventMutation,
  useCancelRegistrationMutation,
  useReviewsQuery,
  useLeaveReviewMutation,
  useParticipantsQuery,
  useMarkAttendanceMutation,
  useRatingQuery,
  useBranchRatingQuery,
  useAchievementsQuery,
  useChatQuery,
  useAskMutation,
  useClearChatMutation,
  useNotificationsQuery,
  useReadAllMutation,
  useStatsQuery,
} = api;
