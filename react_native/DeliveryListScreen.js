import React from 'react';
import { SafeAreaView, View, Text, FlatList, StyleSheet } from 'react-native';

const MOCK_DELIVERIES = [
  { id: 1, endereco: 'Av. Paulista, 1000, São Paulo, SP', tempoEstimadoMin: 12, distanciaKm: 1.5 },
  { id: 2, endereco: 'Rua da Consolação, 200, São Paulo, SP', tempoEstimadoMin: 8, distanciaKm: 0.9 },
  { id: 3, endereco: 'Praça da Sé, São Paulo, SP', tempoEstimadoMin: 20, distanciaKm: 2.2 },
  { id: 4, endereco: 'Avenida Ibirapuera, São Paulo, SP', tempoEstimadoMin: 15, distanciaKm: 1.8 },
];

export default function DeliveryListScreen({ deliveries = MOCK_DELIVERIES }) {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Roteirização de Entregas</Text>

      <FlatList
        data={deliveries}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📦 Entrega {item.id}</Text>
            <Text style={styles.address} numberOfLines={2}>{item.endereco}</Text>

            <View style={styles.row}>
              <Text style={styles.meta}>⏱️ {item.tempoEstimadoMin} min</Text>
              <Text style={styles.meta}>📍 {item.distanciaKm} km</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#062C30',
    marginBottom: 6,
  },
  address: {
    fontSize: 14,
    color: '#334155',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meta: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
});
