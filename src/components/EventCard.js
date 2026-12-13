import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { toggleFavorite } from '../redux/slices/eventsSlice';
import { COLORS } from '../styles/theme';

export default function EventCard({ event, onPress }) {
  const dispatch = useDispatch();

  const favorites = useSelector(
    (state) => state.events.favorites
  );

  const saved = favorites.includes(event.id);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={[styles.image, { backgroundColor: event.color }]}>
        <Text style={styles.emoji}>{event.emoji}</Text>

        <TouchableOpacity
          style={styles.favorite}
          onPress={() => dispatch(toggleFavorite(event.id))}
        >
          <Text style={styles.favoriteText}>
            {saved ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.category}>{event.category}</Text>
        <Text style={styles.title}>{event.title}</Text>

        <Text style={styles.info}>📅 {event.date}</Text>
        <Text style={styles.info}>📍 {event.location}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  image: {
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 55,
  },
  favorite: {
    position: 'absolute',
    right: 12,
    top: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteText: {
    fontSize: 23,
    color: '#D9534F',
  },
  content: {
    padding: 16,
  },
  category: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  title: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 10,
  },
  info: {
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 5,
  },
});
