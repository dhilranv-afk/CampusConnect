import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchEvents,
  fetchFavorites as fetchSavedFavorites,
  persistFavorite,
} from '../../services/eventService';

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

export const loadFavorites = createAsyncThunk(
  'events/loadFavorites',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchSavedFavorites();
    } catch (error) {
      return rejectWithValue(
        error.message || 'Unable to retrieve saved events.'
      );
    }
  }
);

export const toggleFavorite = createAsyncThunk(
  'events/toggleFavorite',
  async (eventId, { getState, rejectWithValue }) => {
    const currentlySaved = getState().events.favorites.includes(eventId);

    try {
      const saved = await persistFavorite(eventId, currentlySaved);
      return { eventId, saved };
    } catch (error) {
      return rejectWithValue(
        error.message || 'Unable to update saved events.'
      );
    }
  }
);

const initialState = {
  items: [],
  favorites: [],
  searchQuery: '',
  selectedCategory: 'All',
  status: 'idle',
  favoritesStatus: 'idle',
  apiWarning: null,
  error: null,
  favoritesError: null,
};

const eventsSlice = createSlice({
  name: 'events',
  initialState,

  reducers: {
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
        state.items = action.payload.events;
        state.apiWarning = action.payload.apiWarning;
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(loadEvents.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      })

      .addCase(loadFavorites.pending, (state) => {
        state.favoritesStatus = 'loading';
        state.favoritesError = null;
      })
      .addCase(loadFavorites.fulfilled, (state, action) => {
        state.favorites = action.payload;
        state.favoritesStatus = 'succeeded';
      })
      .addCase(loadFavorites.rejected, (state, action) => {
        state.favoritesStatus = 'failed';
        state.favoritesError = action.payload || action.error.message;
      })

      .addCase(toggleFavorite.fulfilled, (state, action) => {
        const { eventId, saved } = action.payload;

        if (saved && !state.favorites.includes(eventId)) {
          state.favorites.push(eventId);
        } else if (!saved) {
          state.favorites = state.favorites.filter(
            (id) => id !== eventId
          );
        }
      });
  },
});

export const {
  setEvents,
  setSearchQuery,
  setSelectedCategory,
  setLoading,
  setError,
} = eventsSlice.actions;

export default eventsSlice.reducer;
