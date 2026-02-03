import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, LayoutAnimation, Platform, UIManager, SafeAreaView, Modal, TouchableOpacity } from 'react-native';
import NextDeliveryCard from './NextDeliveryCard';

// deliveries: [{ id, address, distance }] distance in meters (or any consistent unit)
// totalTimeMinutes: total route time in minutes (number)
// returns list of deliveries with cumulative ETA in minutes
export function computeETAs(deliveries, totalTimeMinutes) {
  if (!Array.isArray(deliveries) || deliveries.length === 0) return [];

  const totalDistance = deliveries.reduce((s, d) => s + (Number(d.distance) || 0), 0);
  const results = [];
  let cumulative = 0;

  if (totalDistance <= 0) {
    // fallback: distribute time equally
    const per = totalTimeMinutes / deliveries.length;
    for (let i = 0; i < deliveries.length; i++) {
      cumulative += per;
      results.push({ ...deliveries[i], etaMinutes: cumulative });
    }
  } else {
    for (let i = 0; i < deliveries.length; i++) {
      const d = deliveries[i];
      const share = (Number(d.distance) || 0) / totalDistance;
      const timeForLeg = share * totalTimeMinutes;
      cumulative += timeForLeg;
      results.push({ ...d, etaMinutes: cumulative });
    }
  }

  return results;
}

function formatMinutes(minutes) {
  const totalSeconds = Math.round(minutes * 60);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export default function DeliveryETA({ deliveries = [], totalTimeMinutes = 0, onDeliveriesChange }) {
  // Habilitar LayoutAnimation no Android
  if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }

  const [localDeliveries, setLocalDeliveries] = useState(deliveries);
  const [withEtas, setWithEtas] = useState(() => computeETAs(deliveries, totalTimeMinutes));

  useEffect(() => {
    setLocalDeliveries(deliveries);
  }, [deliveries]);

  useEffect(() => {
    setWithEtas(computeETAs(localDeliveries, totalTimeMinutes));
  }, [localDeliveries, totalTimeMinutes]);

  // Marca a entrega como concluída (remove da lista)
  function markDelivered(item) {
    // animação suave
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const remaining = localDeliveries.filter(d => (d.id ?? d.address) !== (item.id ?? item.address));
    setLocalDeliveries(remaining);
    if (typeof onDeliveriesChange === 'function') onDeliveriesChange(remaining);
  }

  // Estado para modal de confirmação
  const [pendingDelivery, setPendingDelivery] = useState(null);

  function requestMarkDelivered(item) {
    setPendingDelivery(item);
  }

  function confirmMarkDelivered() {
    if (!pendingDelivery) return;
    markDelivered(pendingDelivery);
    setPendingDelivery(null);
  }

  function cancelMarkDelivered() {
    setPendingDelivery(null);
  }

  const next = withEtas[0] || null;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {/* Card fixo com próxima entrega */}
      <NextDeliveryCard nextDelivery={next} onRequestMarkDelivered={requestMarkDelivered} onMarkDelivered={markDelivered} />

      <View style={[styles.container, { marginTop: 100 }]}> {/* espaçamento para o card fixo */}
        <Text style={styles.header}>Rota ({withEtas.length} paradas)</Text>
        <FlatList
          data={withEtas}
          keyExtractor={(item) => String(item.id ?? item.address)}
          renderItem={({ item, index }) => (
            <View style={styles.item}>
              <View style={styles.indexCircle}>
                <Text style={styles.indexText}>{index + 1}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.address}>{item.address || 'Endereço não informado'}</Text>
                <Text style={styles.meta}>
                  Distância: { (Number(item.distance) >= 1000) ? `${(item.distance/1000).toFixed(2)} km` : `${item.distance} m` }
                  {'  •  '}
                  ETA: {formatMinutes(item.etaMinutes)}
                </Text>
              </View>
            </View>
          )}
        />
      </View>

      {/* Modal de confirmação */}
      <Modal
        visible={!!pendingDelivery}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelMarkDelivered}
      >
        <View style={modalStyles.overlay}>
          <View style={modalStyles.box}>
            <Text style={modalStyles.title}>Confirmar entrega</Text>
            <Text style={modalStyles.message} numberOfLines={2}>
              Deseja marcar como entregue:
            </Text>
            <Text style={modalStyles.address}>{pendingDelivery ? pendingDelivery.address : ''}</Text>

            <View style={modalStyles.actions}>
              <TouchableOpacity style={modalStyles.btnCancel} onPress={cancelMarkDelivered}>
                <Text style={modalStyles.btnCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={modalStyles.btnConfirm} onPress={confirmMarkDelivered}>
                <Text style={modalStyles.btnConfirmText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    flex: 1,
  },
  header: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EEE',
  },
  indexCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF6B35',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  indexText: {
    color: '#fff',
    fontWeight: '700'
  },
  info: {
    flex: 1,
  },
  address: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  meta: {
    color: '#666'
  }
});

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  box: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  message: {
    color: '#444',
    fontSize: 14,
    marginBottom: 6,
  },
  address: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
    marginBottom: 14,
  },
  actions: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  btnCancel: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginRight: 8,
  },
  btnCancelText: {
    color: '#555',
    fontWeight: '700',
  },
  btnConfirm: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#06A77D',
  },
  btnConfirmText: {
    color: '#fff',
    fontWeight: '800',
  },
});

// Example usage (in your App.js):
// import DeliveryETA from './react_native/DeliveryETA';
// const deliveries = [
//   { id: 1, address: 'Rua A', distance: 1200 },
//   { id: 2, address: 'Rua B', distance: 800 },
//   { id: 3, address: 'Rua C', distance: 2000 },
// ];
// <DeliveryETA deliveries={deliveries} totalTimeMinutes={45} />
