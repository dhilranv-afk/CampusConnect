import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { db, ensureSignedIn } from './firebase';

const eventsCollection = collection(db, 'events');

export async function fetchEvents() {
  try {
    await ensureSignedIn();

    const snapshot = await getDocs(eventsCollection);

    return snapshot.docs.map((document) => ({
      id: document.id,
      ...document.data(),
    }));
  } catch (error) {
    console.error('Firestore fetch error:', error);
    throw new Error('Unable to retrieve events from the cloud.');
  }
}

export async function createEvent(eventData) {
  try {
    const user = await ensureSignedIn();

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
      ...eventData,
      category: event.category,
      date: event.date,
      time: event.time,
      emoji: event.emoji,
      color: event.color,
      featured: event.featured,
      createdBy: user.uid,
    };
  } catch (error) {
    console.error('Firestore create error:', error);
    throw new Error('Unable to save your event to the cloud.');
  }
}
