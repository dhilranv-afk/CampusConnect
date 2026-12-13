import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { EVENTS } from '../../services/mockEvents';
import { fetchEvents } from '../../services/eventService';

export const loadEvents = createAsyncThunk(
  'events/loadEvents',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchEvents();
    } catch (error) {
      return rejectWithValue(
        error.message || 'Unable to retrieve events.'
      );
    }
  }
);

const initialState = {
  items: EVENTS,
  favorites: [],
  searchQuery: '',
  selectedCategory: 'All',
  status: 'idle',
  error: null,
};

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    toggleFavorite: (state, action) => {
      const eventId = action.payload;

      if (state.favorites.includes(eventId)) {
        state.favorites = state.favorites.filter(
          (id) => id !== eventId
        );
      } else {
        state.favorites.push(eventId);
      }
    },

    setEvents: (state, action) => {
      state.items = action.payload;
      state.status = 'succeeded';
      state.error = null;
    },

    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },

    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },

    setLoading: (state) => {
      state.status = 'loading';
      state.error = null;
    },

    setError: (state, action) => {
      state.status = 'failed';
      state.error = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(loadEvents.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadEvents.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(loadEvents.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      });
  },
});

export const {
  toggleFavorite,
  setEvents,
  setSearchQuery,
  setSelectedCategory,
  setLoading,
  setError,
} = eventsSlice.actions;

export default eventsSlice.reducer;
