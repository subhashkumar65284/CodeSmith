import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";

const extractErrorMessage = (err, fallback) => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (typeof err?.response?.data === "string" && err.response.data.trim()) {
    return err.response.data;
  }
  return err?.message || fallback;
};

export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post("auth/register", userData);
      return response.data.user;
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, "Registration failed. Please try again.")
      );
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post("auth/login", userData);
      return response.data.user;
    } catch (err) {
      console.log(err);
      return rejectWithValue(
        extractErrorMessage(err, "Login failed. Please try again.")
      );
    }
  }
);

export const checkAuth = createAsyncThunk(
  "auth/check",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get("auth/check");
      return response.data.user;
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, "Not authenticated")
      );
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await axiosClient.post("auth/logout");
      return null;
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, "Logout failed")
      );
    }
  }
);

const getPayloadMessage = (payload, fallback = "Something went wrong") => {
  if (typeof payload === "string" && payload.trim()) return payload;
  if (payload?.message) return payload.message;
  return fallback;
};

export const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    isAuthenticated: false,
    loading: true,
    submitting: false,
    error: null,
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // register user cases
    builder.addCase(registerUser.pending, (state) => {
      state.submitting = true;
      state.error = null;
    });
    builder.addCase(registerUser.fulfilled, (state, action) => {
      state.submitting = false;
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.error = null;
    });
    builder.addCase(registerUser.rejected, (state, action) => {
      state.submitting = false;
      state.user = null;
      state.isAuthenticated = false;
      state.error = getPayloadMessage(
        action.payload,
        "Registration failed. Please try again."
      );
    });

    // login user cases
    builder.addCase(loginUser.pending, (state) => {
      state.submitting = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.submitting = false;
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.error = null;
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.submitting = false;
      state.user = null;
      state.isAuthenticated = false;
      state.error = getPayloadMessage(
        action.payload,
        "Invalid email or password."
      );
    });

    // check user cases (only controls initial app loading, never form error)
    builder.addCase(checkAuth.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(checkAuth.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    });
    builder.addCase(checkAuth.rejected, (state) => {
      state.loading = false;
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    });

    // logout user cases
    builder.addCase(logoutUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(logoutUser.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    });
    builder.addCase(logoutUser.rejected, (state, action) => {
      state.loading = false;
      state.isAuthenticated = false;
      state.error = getPayloadMessage(action.payload);
    });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
