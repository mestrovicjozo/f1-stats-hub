import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import authService from "./authService.js";

const stored = JSON.parse(localStorage.getItem("user") || "null");

const initialState = {
  user: stored,
  isLoading: false,
  isError: false,
  isSuccess: false,
  message: "",
};

export const register = createAsyncThunk("auth/register", async (data, thunkAPI) => {
  try {
    return await authService.register(data);
  } catch (e) {
    return thunkAPI.rejectWithValue(
      e.response?.data?.message || e.message || "Greška"
    );
  }
});

export const login = createAsyncThunk("auth/login", async (data, thunkAPI) => {
  try {
    return await authService.login(data);
  } catch (e) {
    return thunkAPI.rejectWithValue(
      e.response?.data?.message || e.message || "Greška"
    );
  }
});

export const logout = createAsyncThunk("auth/logout", async () => {
  authService.logout();
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    reset: (s) => {
      s.isLoading = false;
      s.isError = false;
      s.isSuccess = false;
      s.message = "";
    },
  },
  extraReducers: (b) => {
    b.addCase(register.pending, (s) => {
      s.isLoading = true;
    })
      .addCase(register.fulfilled, (s, a) => {
        s.isLoading = false;
        s.isSuccess = true;
        s.user = a.payload;
      })
      .addCase(register.rejected, (s, a) => {
        s.isLoading = false;
        s.isError = true;
        s.message = a.payload;
        s.user = null;
      })
      .addCase(login.pending, (s) => {
        s.isLoading = true;
      })
      .addCase(login.fulfilled, (s, a) => {
        s.isLoading = false;
        s.isSuccess = true;
        s.user = a.payload;
      })
      .addCase(login.rejected, (s, a) => {
        s.isLoading = false;
        s.isError = true;
        s.message = a.payload;
        s.user = null;
      })
      .addCase(logout.fulfilled, (s) => {
        s.user = null;
      });
  },
});

export const { reset } = authSlice.actions;
export default authSlice.reducer;
