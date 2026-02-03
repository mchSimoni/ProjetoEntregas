import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import DeliveryListScreen from './DeliveryListScreen';

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" />
      <DeliveryListScreen />
    </SafeAreaView>
  );
}
