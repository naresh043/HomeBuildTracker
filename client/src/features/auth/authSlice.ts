// client/src/features/auth/authSlice.ts

import axios from "axios";
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import {
  getCurrentUserApi,
  guestLoginApi,
  loginApi,
  logoutApi,
} from "@/api/auth.api";

import type {
  AuthState,
  LoginPayload,
  User,
} from "./auth.types";

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  initialized: false,
  error: null,
};

// =========================================================
// LOGIN
// =========================================================

export const login = createAsyncThunk<
  User,
  LoginPayload,
  { rejectValue: string }
>("auth/login", async (payload, { rejectWithValue }) => {
  try {
    const response = await loginApi(payload);

    if (!response.success) {
      return rejectWithValue(response.message ?? "Login failed");
    }

    return response.data.user;
  } catch (error: unknown) {
    const message = axios.isAxiosError<{ message?: string }>(error)
      ? (error.response?.data?.message ?? "Login failed")
      : "Login failed";
    return rejectWithValue(message);
  }
});

// =========================================================
// GUEST LOGIN
// =========================================================

export const guestLogin = createAsyncThunk<
  User,
  void,
  { rejectValue: string }
>("auth/guestLogin", async (_, { rejectWithValue }) => {
  try {
    const response = await guestLoginApi();

    if (!response.success) {
      return rejectWithValue(
        response.message ?? "Unable to start guest session",
      );
    }

    return response.data.user;
  } catch (error: unknown) {
    const message = axios.isAxiosError<{ message?: string }>(error)
      ? (error.response?.data?.message ?? "Unable to start guest session")
      : "Unable to start guest session";
    return rejectWithValue(message);
  }
});

// =========================================================
// INITIALIZE AUTH
// =========================================================

export const initializeAuth = createAsyncThunk<User | null, void>(
  "auth/initialize",
  async () => {
    try {
      const response = await getCurrentUserApi();

      if (!response.success) {
        return null;
      }

      return response.data.user;
    } catch {
      return null;
    }
  },
);

// =========================================================
// LOGOUT
// =========================================================

export const logout = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await logoutApi();
  } catch (error: unknown) {
    const message = axios.isAxiosError<{ message?: string }>(error)
      ? (error.response?.data?.message ?? "Logout failed")
      : "Logout failed";
    return rejectWithValue(message);
  }
});

// =========================================================
// SLICE
// =========================================================

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },

    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },

    resetAuthState: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.initialized = true;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.initialized = true;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Login failed";
      })
      .addCase(guestLogin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(guestLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.initialized = true;
        state.error = null;
      })
      .addCase(guestLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Unable to start guest session";
      })
      .addCase(initializeAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.initialized = true;

        if (action.payload) {
          state.user = action.payload;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.initialized = true;
        state.error = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Logout failed";
      });
  },
});

export const { clearAuthError, setUser, resetAuthState } = authSlice.actions;

export default authSlice.reducer;
