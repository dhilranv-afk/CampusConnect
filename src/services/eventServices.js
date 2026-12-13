
import { EVENTS } from './mockEvents';

// Temporary provider until Ticketmaster access is approved.
export async function fetchEvents() {
  try {
    // Simulates an asynchronous API request.
    return EVENTS;
  } catch (error) {
    throw new Error('Unable to retrieve events.');
  }
}
