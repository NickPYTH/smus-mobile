import { configureStore, createSlice } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { api, sessionExpired } from './api';
import { tokenStorage } from './storage';
import type { Tokens } from './types';

const sessionSlice = createSlice({
  name: 'session',
  initialState: { ready: false, isAuthorized: false },
  reducers: {
    hydrated: (state, action: { payload: boolean }) => {
      state.ready = true;
      state.isAuthorized = action.payload;
    },
    signedIn: (state) => {
      state.isAuthorized = true;
    },
    signedOut: (state) => {
      state.isAuthorized = false;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(sessionExpired, (state) => {
      void tokenStorage.clear();
      state.isAuthorized = false;
    });
  },
});

export const store = configureStore({
  reducer: {
    session: sessionSlice.reducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useIsAuthorized = () => useSelector((state: RootState) => state.session.isAuthorized);
export const useSessionReady = () => useSelector((state: RootState) => state.session.ready);

export const hydrateSession = () => async (dispatch: AppDispatch) => {
  await tokenStorage.hydrate();
  dispatch(sessionSlice.actions.hydrated(Boolean(tokenStorage.get())));
};

export const useSession = () => {
  const dispatch = useAppDispatch();
  return {
    signIn: async (tokens: Tokens) => {
      await tokenStorage.set(tokens);
      dispatch(api.util.resetApiState());
      dispatch(sessionSlice.actions.signedIn());
    },
    signOut: async () => {
      await tokenStorage.clear();
      await tokenStorage.clearMember();
      dispatch(sessionSlice.actions.signedOut());
      dispatch(api.util.resetApiState());
    },
  };
};
