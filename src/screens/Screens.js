import { createEvent, updateEvent, deleteEvent } from '../services/eventService';
import {
  setSearchQuery,
  setSelectedCategory,
  loadEvents,
  loadFavorites,
} from '../redux/slices/eventsSlice';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import EventCard from '../components/EventCard';
import { CLUBS } from '../services/mockEvents';
import { COLORS } from '../styles/theme';
import { auth } from '../services/firebase';
import { ActivityIndicator } from 'react-native';
function Header({ title, subtitle }) {
  return (
    <View style={styles.header}>
      <Text style={styles.heading}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}


export function HomeScreen({ navigation }) {
  const favorites = useSelector(
    (state) => state.events.favorites
  );

  const events = useSelector(
    (state) => state.events.items
  );

  const dispatch = useDispatch();

  const status = useSelector(
    (state) => state.events.status
  );

  const error = useSelector(
    (state) => state.events.error
  );

  const favoritesStatus = useSelector(
    (state) => state.events.favoritesStatus
  );

  const apiWarning = useSelector(
    (state) => state.events.apiWarning
  );

  useEffect(() => {
    if (status === 'idle') {
      dispatch(loadEvents());
    }

    if (favoritesStatus === 'idle') {
      dispatch(loadFavorites());
    }
  }, [dispatch, status, favoritesStatus]);

  const featured = events.find((event) => event.featured);


  return (
    <ScrollView style={styles.screen}>
      <Header
        title="CampusConnect"
        subtitle="Discover. Connect. Experience campus life."
      />
            {status === 'loading' && (
        <ActivityIndicator size="large" color={COLORS.primary} />
      )}

      {status === 'failed' && (
        <Text style={styles.empty}>
          {error || 'Unable to load events. Please try again.'}
        </Text>
      )}

      {status === 'succeeded' && apiWarning && (
        <Text style={styles.empty}>
          {apiWarning} Campus events remain available.
        </Text>
      )}

      <View style={styles.welcome}>
        <Text style={styles.welcomeLabel}>
          YOUR CAMPUS, YOUR COMMUNITY
        </Text>
        <Text style={styles.welcomeTitle}>
          Make every campus moment count.
        </Text>
        <Text style={styles.welcomeText}>
          Find events, meet people and explore new opportunities.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => navigation.navigate('CreateEvent')}
      >
        <Text style={styles.buttonText}>
          + Create a Campus Event
        </Text>
      </TouchableOpacity>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Event</Text>
        <Text style={styles.count}>01 FEATURED</Text>
      </View>

      {featured && (
        <EventCard
          event={featured}
          onPress={() =>
            navigation.navigate('EventDetails', { event: featured })
          }
        />
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming Events</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
          <Text style={styles.link}>See all</Text>
        </TouchableOpacity>
      </View>

      {events.filter((event) => !event.featured).map((event) => (
        <EventCard
          key={event.id}
          event={event}
          onPress={() =>
            navigation.navigate('EventDetails', { event })
          }
        />
      ))}

      <Text style={styles.footer}>
        {favorites.length} events saved to your collection
      </Text>
    </ScrollView>
  );
}

export function ExploreScreen({ navigation }) {
  const dispatch = useDispatch();

  const events = useSelector(
    (state) => state.events.items
  );

  const search = useSelector(
    (state) => state.events.searchQuery
  );

  const selectedCategory = useSelector(
    (state) => state.events.selectedCategory
  );

  const status = useSelector((state) => state.events.status);
  const error = useSelector((state) => state.events.error);
  const apiWarning = useSelector((state) => state.events.apiWarning);

  const categories = [
    'All',
    ...new Set(events.map((event) => event.category)),
  ];

  const filtered = events.filter((event) => {
    const matchesSearch =
      `${event.title} ${event.category} ${event.location}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      event.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <ScrollView style={styles.screen}>
      <Header
        title="Explore"
        subtitle="Find something happening around you."
      />

      {status === 'loading' && (
        <ActivityIndicator size="large" color={COLORS.primary} />
      )}

      {status === 'failed' && (
        <View style={styles.emptyBox}>
          <Text style={styles.empty}>
            {error || 'Unable to load events.'}
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => dispatch(loadEvents())}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      {status === 'succeeded' && apiWarning && (
        <Text style={styles.empty}>{apiWarning}</Text>
      )}

      <TextInput
        style={styles.search}
        placeholder="Search events or categories..."
        placeholderTextColor={COLORS.secondary}
        value={search}
        onChangeText={(value) => dispatch(setSearchQuery(value))}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 18 }}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            onPress={() =>
              dispatch(setSelectedCategory(category))
            }
            style={{
              backgroundColor:
                selectedCategory === category
                  ? COLORS.primary
                  : COLORS.surface,
              borderWidth: 1,
              borderColor: COLORS.border,
              borderRadius: 20,
              paddingHorizontal: 16,
              paddingVertical: 9,
              marginRight: 8,
            }}
          >
            <Text
              style={{
                color:
                  selectedCategory === category
                    ? '#FFFFFF'
                    : COLORS.text,
                fontWeight: '700',
              }}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>
        {filtered.length} Events Found
      </Text>

      {status === 'succeeded' && filtered.length > 0 ? (
        filtered.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onPress={() =>
              navigation.navigate('EventDetails', { event })
            }
          />
        ))
      ) : status === 'succeeded' ? (
        <Text style={styles.empty}>
          No events found. Try another search.
        </Text>
      ) : null}
    </ScrollView>
  );
}


export function EventDetailsScreen({ route, navigation }) {
  const { event } = route.params;
  const dispatch = useDispatch();

  const [displayEvent, setDisplayEvent] = useState(event);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(event.title || '');
  const [location, setLocation] = useState(event.location || '');
  const [description, setDescription] = useState(event.description || '');
  const [submitting, setSubmitting] = useState(false);

  const isOwner =
    event.source === 'campus' &&
    Boolean(event.createdBy) &&
    auth.currentUser?.uid === event.createdBy;

  const saveChanges = async () => {
    if (!title.trim() || !location.trim() || !description.trim()) {
      Alert.alert('Missing information', 'Please complete all required fields.');
      return;
    }

    if (submitting) return;

    try {
      setSubmitting(true);

      const updated = await updateEvent(event.id, {
        title,
        location,
        description,
      });

      setDisplayEvent(updated);
      await dispatch(loadEvents()).unwrap();
      setEditing(false);
      Alert.alert('Success', 'Your event has been updated.');
    } catch (error) {
      Alert.alert(
        'Unable to update event',
        error.message || 'Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete event?',
      'This will permanently remove your event from CampusConnect.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEvent(event.id);
              await dispatch(loadEvents()).unwrap();
              Alert.alert('Deleted', 'Your event has been removed.');
              navigation.goBack();
            } catch (error) {
              Alert.alert(
                'Unable to delete event',
                error.message || 'Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  const cancelEditing = () => {
    setTitle(displayEvent.title || '');
    setLocation(displayEvent.location || '');
    setDescription(displayEvent.description || '');
    setEditing(false);
  };

  return (
    <ScrollView style={styles.screen}>
      <View style={[styles.detailBanner, { backgroundColor: displayEvent.color }]}>
        <Text style={styles.detailEmoji}>{displayEvent.emoji}</Text>
      </View>

      <Text style={styles.category}>{displayEvent.category}</Text>

      {editing ? (
        <>
          <Text style={styles.inputLabel}>Event Title *</Text>
          <TextInput
            style={styles.formInput}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
            placeholder="Event title"
          />

          <Text style={styles.inputLabel}>Location *</Text>
          <TextInput
            style={styles.formInput}
            value={location}
            onChangeText={setLocation}
            placeholder="Event location"
          />

          <Text style={styles.inputLabel}>Description *</Text>
          <TextInput
            style={[styles.formInput, styles.multiline]}
            value={description}
            onChangeText={setDescription}
            multiline
            placeholder="Event description"
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={saveChanges}
            disabled={submitting}
          >
            <Text style={styles.buttonText}>
              {submitting ? 'Saving Changes...' : 'Save Changes'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={cancelEditing}
            disabled={submitting}
          >
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.detailTitle}>{displayEvent.title}</Text>

          <View style={styles.detailBox}>
            <Text style={styles.detailInfo}>📅  {displayEvent.date}</Text>
            <Text style={styles.detailInfo}>🕒  {displayEvent.time}</Text>
            <Text style={styles.detailInfo}>📍  {displayEvent.location}</Text>
          </View>

          <Text style={styles.sectionTitle}>About this event</Text>
          <Text style={styles.description}>{displayEvent.description}</Text>

          {isOwner && (
            <>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setEditing(true)}
              >
                <Text style={styles.buttonText}>Edit Event</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: '#B42318' }]}
                onPress={confirmDelete}
              >
                <Text style={styles.buttonText}>Delete Event</Text>
              </TouchableOpacity>
            </>
          )}

          <Text style={styles.footer}>
            {displayEvent.source === 'ticketmaster'
              ? 'Event information provided by Ticketmaster.'
              : 'Event shared by the CampusConnect community.'}
          </Text>
        </>
      )}
    </ScrollView>
  );
}

export function SavedEventsScreen({ navigation }) {
  const favorites = useSelector((state) => state.events.favorites);
  const events = useSelector((state) => state.events.items);
  const favoritesStatus = useSelector((state) => state.events.favoritesStatus);
  const favoritesError = useSelector((state) => state.events.favoritesError);
  const dispatch = useDispatch();

  useEffect(() => {
    if (favoritesStatus === 'idle') {
      dispatch(loadFavorites());
    }
  }, [dispatch, favoritesStatus]);

  const savedEvents = events.filter((event) =>
    favorites.includes(event.id)
  );

  return (
    <ScrollView style={styles.screen}>
      <Header
        title="Saved Events"
        subtitle="Your personal event collection."
      />

      <Text style={styles.sectionTitle}>
        {savedEvents.length} Saved Events
      </Text>

      {favoritesStatus === 'loading' && (
        <ActivityIndicator size="large" color={COLORS.primary} />
      )}

      {favoritesStatus === 'failed' && (
        <View style={styles.emptyBox}>
          <Text style={styles.empty}>
            {favoritesError || 'Unable to load saved events.'}
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => dispatch(loadFavorites())}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      {favoritesStatus === 'succeeded' && savedEvents.length > 0
        ? savedEvents.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          onPress={() => navigation.navigate('EventDetails', { event })}
        />
      )) : favoritesStatus === 'succeeded' ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyEmoji}>♡</Text>
          <Text style={styles.emptyTitle}>Nothing saved yet</Text>
          <Text style={styles.empty}>
            Explore events and tap the heart to save your favourites.
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

export function ClubsScreen() {
  return (
    <ScrollView style={styles.screen}>
      <Header
        title="Student Clubs"
        subtitle="Find your community and interests."
      />

      {CLUBS.map((club) => (
        <View key={club.id} style={styles.clubCard}>
          <View style={styles.clubEmojiBox}>
            <Text style={styles.clubEmoji}>{club.emoji}</Text>
          </View>

          <View style={styles.clubContent}>
            <Text style={styles.category}>{club.category}</Text>
            <Text style={styles.clubTitle}>{club.name}</Text>
            <Text style={styles.description}>{club.description}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

export function CreateEventScreen() {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const dispatch = useDispatch();

  const submit = async () => {
    if (!title.trim() || !location.trim() || !description.trim()) {
      Alert.alert('Missing information', 'Please complete all required fields.');
      return;
    }

    if (submitting) return;

    try {
      setSubmitting(true);

      await createEvent({ title, location, description });
      await dispatch(loadEvents()).unwrap();

      setTitle('');
      setLocation('');
      setDescription('');

      Alert.alert('Success', 'Your event has been saved to CampusConnect!');
    } catch (error) {
      console.error('Create event failed:', error);
      Alert.alert(
        'Unable to create event',
        error.message || 'Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.screen}>
      <Header
        title="Create Event"
        subtitle="Share an activity with your campus community."
      />

      <Text style={styles.inputLabel}>Event Title *</Text>
      <TextInput
        style={styles.formInput}
        placeholder="Enter event title"
        value={title}
        onChangeText={setTitle}
        maxLength={100}
      />

      <Text style={styles.inputLabel}>Location *</Text>
      <TextInput
        style={styles.formInput}
        placeholder="Enter event location"
        value={location}
        onChangeText={setLocation}
      />

      <Text style={styles.inputLabel}>Description *</Text>
      <TextInput
        style={[styles.formInput, styles.multiline]}
        placeholder="Describe your event"
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={submit}
        disabled={submitting}
      >
        <Text style={styles.buttonText}>
          {submitting ? 'Saving Event...' : 'Create Event'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

export function ProfileScreen() {
  return (
    <ScrollView style={styles.screen}>
      <Header
        title="My Profile"
        subtitle="Your CampusConnect account."
      />

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>S</Text>
        </View>

        <Text style={styles.profileName}>Student</Text>
        <Text style={styles.subtitle}>CampusConnect Member</Text>
      </View>

      <Text style={styles.sectionTitle}>Account Settings</Text>

      {['Personal Information', 'Notifications', 'Privacy Settings', 'About CampusConnect'].map((item) => (
        <View key={item} style={styles.settingRow}>
          <Text style={styles.settingText}>{item}</Text>
          <Text style={styles.link}>›</Text>
        </View>
      ))}

      <Text style={styles.footer}>CampusConnect · Version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 22,
    paddingBottom: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 14,
    marginTop: 6,
  },
  welcome: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 22,
    marginBottom: 26,
  },
  welcomeLabel: {
    color: '#BFCDE5',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
    marginTop: 13,
    lineHeight: 33,
  },
  welcomeText: {
    color: '#DFE7F5',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 14,
  },
  count: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '700',
  },
  link: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  search: {
    backgroundColor: COLORS.surface,
    borderRadius: 13,
    padding: 16,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
  },
  empty: {
    color: COLORS.secondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    padding: 12,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 45,
  },
  emptyEmoji: {
    fontSize: 55,
    color: COLORS.primary,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 15,
  },
  footer: {
    color: COLORS.secondary,
    textAlign: 'center',
    paddingVertical: 25,
    fontSize: 12,
  },
  detailBanner: {
    height: 220,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 24,
  },
  detailEmoji: {
    fontSize: 95,
  },
  detailTitle: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: '800',
    marginBottom: 20,
  },
  detailBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 25,
  },
  detailInfo: {
    color: COLORS.text,
    fontSize: 14,
    marginVertical: 8,
  },
  description: {
    color: COLORS.secondary,
    fontSize: 14,
    lineHeight: 23,
  },
  clubCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 15,
    borderRadius: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  clubEmojiBox: {
    backgroundColor: COLORS.primaryLight,
    width: 60,
    height: 60,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  clubEmoji: {
    fontSize: 27,
  },
  clubContent: {
    flex: 1,
  },
  clubTitle: {
    fontWeight: '800',
    color: COLORS.text,
    fontSize: 16,
    marginBottom: 5,
  },
  inputLabel: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 20,
  },
  multiline: {
    height: 120,
    textAlignVertical: 'top',
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    padding: 17,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 25,
    alignItems: 'center',
    marginBottom: 30,
  },
  avatar: {
    backgroundColor: COLORS.primary,
    width: 85,
    height: 85,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 35,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  profileName: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
  },
  settingRow: {
    backgroundColor: COLORS.surface,
    padding: 18,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  settingText: {
    color: COLORS.text,
    fontWeight: '600',
    fontSize: 14,
  },
});
