import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';
import { logout } from './authSlice';

const initialState = { items: [], total: 0, loading: false };

const makeThunk = (name, request, fallback) =>
  createAsyncThunk(`cart/${name}`, async (arg, { rejectWithValue }) => {
    try {
      const { data } = await request(arg);
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || fallback);
    }
  });

export const fetchCart = makeThunk('fetch', () => api.get('/cart'), 'Could not load cart');
export const addToCart = makeThunk('add', (body) => api.post('/cart/items', body), 'Could not add to cart');
export const updateItem = makeThunk(
  'update',
  ({ itemId, quantity }) => api.put(`/cart/items/${itemId}`, { quantity }),
  'Could not update item'
);
export const removeItem = makeThunk('remove', (itemId) => api.delete(`/cart/items/${itemId}`), 'Could not remove item');

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    [fetchCart, addToCart, updateItem, removeItem].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.loading = false;
          state.items = action.payload.items;
          state.total = action.payload.total;
        })
        .addCase(thunk.rejected, (state) => {
          state.loading = false;
        });
    });
    builder.addCase(logout, () => initialState);
  },
});

export default cartSlice.reducer;