import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UserProfileData {
  id: string;
  publicId: string;
  email: string;
  profile?: {
    displayName: string;
    avatarUrl?: string | null;
    bio?: string | null;
    statusMessage?: string | null;
    themePreference?: string;
  };
}

interface AuthState {
  user: UserProfileData | null;
  token: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('together_token') : null,
  isAuthenticated: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: UserProfileData; token: string }>,
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      if (typeof window !== 'undefined') {
        localStorage.setItem('together_token', action.payload.token);
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('together_token');
      }
    },
    setUser: (state, action: PayloadAction<UserProfileData>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
  },
});

export const { setCredentials, logout, setUser } = authSlice.actions;
export default authSlice.reducer;
