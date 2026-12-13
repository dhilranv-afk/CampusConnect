import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  HomeScreen,
  ExploreScreen,
  EventDetailsScreen,
  SavedEventsScreen,
  ClubsScreen,
  CreateEventScreen,
  ProfileScreen,
} from '../screens/Screens';

import { COLORS } from '../styles/theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.secondary,
        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 7,
          backgroundColor: '#FFFFFF',
          borderTopColor: COLORS.border,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon symbol="⌂" color={color} />,
        }}
      />

      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon symbol="⌕" color={color} />,
        }}
      />

      <Tab.Screen
        name="Clubs"
        component={ClubsScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon symbol="♧" color={color} />,
        }}
      />

      <Tab.Screen
        name="Saved"
        component={SavedEventsScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon symbol="♡" color={color} />,
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon symbol="◎" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

function TabIcon({ symbol, color }) {
  const { Text } = require('react-native');

  return (
    <Text style={{ color, fontSize: 23, fontWeight: '700' }}>
      {symbol}
    </Text>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.surface },
        headerTintColor: COLORS.primary,
        headerTitleStyle: { fontWeight: '800' },
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="EventDetails"
        component={EventDetailsScreen}
        options={{ title: 'Event Details' }}
      />

      <Stack.Screen
        name="CreateEvent"
        component={CreateEventScreen}
        options={{ title: 'Create Event' }}
      />
    </Stack.Navigator>
  );
}
