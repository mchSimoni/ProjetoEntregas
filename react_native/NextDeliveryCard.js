import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';

/**
 * NextDeliveryCard
 * Componente fixo no topo que destaca a próxima entrega.
 * Props:
 * - nextDelivery: { id, address, distance, etaMinutes }
 * - onMarkDelivered: function(nextDelivery) -> chamado quando usuário marca como entregue
 * - onPress (opcional): função chamada ao tocar no card
 *
 * Uso:
 * <NextDeliveryCard
 *   nextDelivery={next}
 *   onMarkDelivered={(d) => handleDelivered(d)}
 * />
 */

export default function NextDeliveryCard({ nextDelivery, onMarkDelivered, onPress }) {
  if (!nextDelivery) return null;

  const { address, distance, etaMinutes } = nextDelivery;

  function formatDistance(meters) {
    const n = Number(meters) || 0;
    if (n >= 1000) return `${(n / 1000).toFixed(2)} km`;
    return `${n} m`;
  }

  function formatETA(mins) {
    const m = Math.round(mins || 0);
    if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
    return `${m} min`;
  }

  return (
    <SafeAreaView pointerEvents="box-none" style={styles.safeArea}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.content} activeOpacity={0.9} onPress={() => onPress && onPress(nextDelivery)}>
          <View style={styles.left}>
            <Text style={styles.title}>Próxima entrega</Text>
            <Text style={styles.address} numberOfLines={2}>{address}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>ETA:</Text>
              <Text style={styles.metaValue}>{formatETA(etaMinutes)}</Text>
              <Text style={[styles.metaLabel, { marginLeft: 12 }]}>Distância:</Text>
              <Text style={styles.metaValue}>{formatDistance(distance)}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              // Se o pai fornecer onRequestMarkDelivered, use-o para permitir confirmação via modal
              if (typeof onRequestMarkDelivered === 'function') {
                onRequestMarkDelivered(nextDelivery);
                return;
              }
              // fallback: comportar como antes
              if (typeof onMarkDelivered === 'function') onMarkDelivered(nextDelivery);
            }}
          >
            <Text style={styles.buttonText}>Marcar como entregue</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    zIndex: 1000,
  },
  container: {
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 10,
    backgroundColor: 'transparent',
  },
  content: {
    backgroundColor: '#06A77D', // verde de destaque
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  left: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  address: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '600',
    marginRight: 6,
  },
  metaValue: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 13,
    fontWeight: '700',
  },
  button: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  buttonText: {
    color: '#06A77D',
    fontWeight: '800',
    fontSize: 13,
  },
});
