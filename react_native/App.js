import React, { useState } from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import DeliveryETA from './DeliveryETA';

export default function App() {
  const [deliveries, setDeliveries] = useState([
    { id: 1, address: 'Av. Paulista, 1000, São Paulo, SP', distance: 1500 },
    { id: 2, address: 'Rua da Consolação, 200, São Paulo, SP', distance: 900 },
    { id: 3, address: 'Praça da Sé, São Paulo, SP', distance: 2200 },
    { id: 4, address: 'Avenida Ibirapuera, São Paulo, SP', distance: 1800 },
  ]);

  // exemplo de tempo total estimado (minutos)
  const totalTimeMinutes = 42;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" />
      <DeliveryETA
        deliveries={deliveries}
        totalTimeMinutes={totalTimeMinutes}
        onDeliveriesChange={setDeliveries}
      />
    </SafeAreaView>
  );
}
