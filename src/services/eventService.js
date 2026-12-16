import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';

import { db, ensureSignedIn } from './firebase';
import { EVENTS } from './mockEvents';

const eventsCollection = collection(db, 'events');

function normalizeTicketmasterEvent(event) {
  const venue = event._embedded?.venues?.[0];
  const classification = event.classifications?.[0];

  const city = venue?.city?.name;
  const state = venue?.state?.stateCode;
  const venueLocation = [venue?.name, city, state]
    .filter(Boolean)
    .join(', ');

  return {
    id: `tm_${event.id}`,
    title: event.name || 'Untitled event',
    category:
      classification?.segment?.name ||
      classification?.genre?.name ||
      'Event',
    date: event.dates?.start?.localDate || 'Date to be announced',
    time: event.dates?.start?.localTime || 'Time to be announced',
    location: venueLocation || 'Location to be announced',
    description:
      event.info ||
      event.pleaseNote ||
      'Visit the event website for more information.',
    emoji: '🎟️',
    color: '#E7EDFA',
    featured: false,
    source: 'ticketmaster',
    externalUrl: event.url || null,
  };
}

async function fetchTicketmasterEvents() {
  const apiKey = process.env.EXPO_PUBLIC_TICKETMASTER_API_KEY;

  if (!apiKey) {
    return {
      events: [],
      warning: 'Ticketmaster API key is not configured.',
    };
  }

  const url = new URL(
    'https://app.ticketmaster.com/discovery/v2/events.json'
  );

  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('countryCode', 'CA');
  url.searchParams.set('size', '30');
  url.searchParams.set('sort', 'date,asc');

  try {
    const response = await fetch(url.toString());

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return {
          events: [],
          warning: 'Ticketmaster access is not active yet.',
        };
      }

      throw new Error(`Ticketmaster request failed (${response.status}).`);
    }

    const data = await response.json();
    const events = (data._embedded?.events || []).map(
      normalizeTicketmasterEvent
    );

    return { events, warning: null };
  } catch (error) {
    console.warn('Ticketmaster unavailable:', error.message);

    return {
      events: [],
      warning: 'Live events are temporarily unavailable.',
    };
  }
}

export async function fetchEvents() {
  try {
    const user = await ensureSignedIn();

    const [firestoreSnapshot, ticketmasterResult] = await Promise.all([
      getDocs(eventsCollection),
      fetchTicketmasterEvents(),
    ]);

    const campusEvents = firestoreSnapshot.docs.map((document) => {
      const data = document.data();

      return {
        ...data,
        id: document.id,
        createdAt: data.createdAt?.toDate
          ? data.createdAt.toDate().toISOString()
          : data.createdAt ?? null,
        updatedAt: data.updatedAt?.toDate
          ? data.updatedAt.toDate().toISOString()
          : data.updatedAt ?? null,
        source: 'campus',
      };
    });

    return {
      events: [...campusEvents, ...ticketmasterResult.events],
      apiWarning: ticketmasterResult.warning,
    };
  } catch (error) {
    console.error('Event retrieval error:', error);
    return {
      events: EVENTS,
      apiWarning: 'Cloud sync is unavailable. Showing demo events.',
    };
  }
}

export async function createEvent(eventData) {
  try {
    const user = await ensureSignedIn();

    const createdAt = new Date().toISOString();

    const event = {
      title: eventData.title.trim(),
      location: eventData.location.trim(),
      description: eventData.description.trim(),
      category: 'Campus',
      date: 'Date to be announced',
      time: 'Time to be announced',
      emoji: '📅',
      color: '#E7EDFA',
      featured: false,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    };

    const documentRef = await addDoc(eventsCollection, event);

    return {
      id: documentRef.id,
      ...event,
      createdAt,
      source: 'campus',
    };
  } catch (error) {
    console.error('Firestore create error:', error);
    throw new Error('Unable to save your event to the cloud.');
  }
}

export async function updateEvent(eventId, eventData) {
  try {
    const user = await ensureSignedIn();
    const eventRef = doc(db, 'events', eventId);
    const snapshot = await getDoc(eventRef);

    if (!snapshot.exists()) {
      throw new Error('This event no longer exists.');
    }

    if (snapshot.data().createdBy !== user.uid) {
      throw new Error('You can only edit events you created.');
    }

    const updates = {
      title: eventData.title.trim(),
      location: eventData.location.trim(),
      description: eventData.description.trim(),
      updatedAt: serverTimestamp(),
    };

    await updateDoc(eventRef, updates);

    return {
      ...snapshot.data(),
      title: updates.title,
      location: updates.location,
      description: updates.description,
      id: eventId,
      source: 'campus',
    };
  } catch (error) {
    console.error('Firestore update error:', error);
    throw new Error(error.message || 'Unable to update your event.');
  }
}

export async function deleteEvent(eventId) {
  try {
    const user = await ensureSignedIn();
    const eventRef = doc(db, 'events', eventId);
    const snapshot = await getDoc(eventRef);

    if (!snapshot.exists()) {
      throw new Error('This event no longer exists.');
    }

    if (snapshot.data().createdBy !== user.uid) {
      throw new Error('You can only delete events you created.');
    }

    await deleteDoc(eventRef);
    return eventId;
  } catch (error) {
    console.error('Firestore delete error:', error);
    throw new Error(error.message || 'Unable to delete your event.');
  }
}

export async function fetchFavorites() {
  try {
    const user = await ensureSignedIn();

    const favoritesRef = doc(db, 'userFavorites', user.uid);
    const snapshot = await getDoc(favoritesRef);

    return snapshot.exists() ? snapshot.data().eventIds || [] : [];
  } catch (error) {
    console.error('Favorites retrieval error:', error);
    throw new Error('Unable to retrieve your saved events.');
  }
}

export async function persistFavorite(eventId, currentlySaved) {
  try {
    const user = await ensureSignedIn();
    const favoritesRef = doc(db, 'userFavorites', user.uid);

    await setDoc(
      favoritesRef,
      {
        eventIds: currentlySaved
          ? arrayRemove(eventId)
          : arrayUnion(eventId),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return !currentlySaved;
  } catch (error) {
    console.error('Favorite update error:', error);
    throw new Error('Unable to update your saved events.');
  }
}
