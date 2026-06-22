import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api.js";

export const fetchFavorites = createAsyncThunk(
  "favorites/fetch",
  async (_, thunkAPI) => {
    try {
      const res = await api.get("/favorites");
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const addFavorite = createAsyncThunk(
  "favorites/add",
  async (payload, thunkAPI) => {
    try {
      const res = await api.post("/favorites", payload);
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const removeFavorite = createAsyncThunk(
  "favorites/remove",
  async (id, thunkAPI) => {
    try {
      await api.delete(`/favorites/${id}`);
      return id;
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

const slice = createSlice({
  name: "favorites",
  initialState: { items: [], isLoading: false, message: "" },
  reducers: {
    clearFavorites: (s) => {
      s.items = [];
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchFavorites.pending, (s) => {
      s.isLoading = true;
    })
      .addCase(fetchFavorites.fulfilled, (s, a) => {
        s.isLoading = false;
        s.items = a.payload;
      })
      .addCase(fetchFavorites.rejected, (s, a) => {
        s.isLoading = false;
        s.message = a.payload;
      })
      .addCase(addFavorite.fulfilled, (s, a) => {
        s.items.unshift(a.payload);
      })
      .addCase(removeFavorite.fulfilled, (s, a) => {
        s.items = s.items.filter((f) => f._id !== a.payload);
      });
  },
});

export const { clearFavorites } = slice.actions;
export default slice.reducer;
