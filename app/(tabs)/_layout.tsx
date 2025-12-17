import React from 'react';
import { Tabs } from 'expo-router';

import CustomTabBar from '../../src/components/CustomTabBar';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="shared" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
