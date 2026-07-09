import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  StatusBar,
  Image,
  Dimensions,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useWardrobes } from '../context/WardrobeContext';
import { RootStackParamList, Wardrobe } from '../types';
import TextInputModal from '../components/TextInputModal';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const SCREEN_W = Dimensions.get('window').width;
const PREVIEW_CELL = (SCREEN_W - 32 - 48 - 8) / 4;

function WardrobePreview({ wardrobe }: { wardrobe: Wardrobe }) {
  return (
    <View style={previewStyles.grid}>
      {wardrobe.cells.slice(0, 16).map((item, i) => (
        <View key={i} style={previewStyles.cell}>
          {item?.imageUri ? (
            <Image source={{ uri: item.imageUri }} style={previewStyles.img} resizeMode="cover" />
          ) : null}
        </View>
      ))}
    </View>
  );
}

const previewStyles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  cell: {
    width: PREVIEW_CELL,
    height: PREVIEW_CELL,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: '#333',
  },
  img: {
    width: '100%',
    height: '100%',
  },
});

type ModalMode = 'create' | 'rename' | null;

export default function HomeScreen({ navigation }: Props) {
  const { wardrobes, addWardrobe, deleteWardrobe, renameWardrobe } = useWardrobes();
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [renameTarget, setRenameTarget] = useState<Wardrobe | null>(null);

  function handleCreate(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const w = addWardrobe(trimmed);
    setModalMode(null);
    navigation.navigate('Wardrobe', { wardrobeId: w.id });
  }

  function handleRename(name: string) {
    if (renameTarget && name.trim()) {
      renameWardrobe(renameTarget.id, name.trim());
    }
    setModalMode(null);
    setRenameTarget(null);
  }

  function handleLongPress(wardrobe: Wardrobe) {
    Alert.alert(wardrobe.name, '¿Qué deseas hacer?', [
      {
        text: 'Renombrar',
        onPress: () => {
          setRenameTarget(wardrobe);
          setModalMode('rename');
        },
      },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Eliminar', `¿Eliminar "${wardrobe.name}"?`, [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Eliminar', style: 'destructive', onPress: () => deleteWardrobe(wardrobe.id) },
          ]),
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.title}>Clothes Sudoku</Text>
        <Text style={styles.subtitle}>16 prendas · infinitos outfits</Text>
      </View>

      {wardrobes.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>👔</Text>
          <Text style={styles.emptyTitle}>Sin armarios aún</Text>
          <Text style={styles.emptyText}>
            Crea tu primer armario sudoku. Agrega 16 prendas que combinen entre sí y arma outfits
            perfectos combinando vertical, horizontal o diagonalmente.
          </Text>
        </View>
      ) : (
        <FlatList
          data={wardrobes}
          keyExtractor={w => w.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('Wardrobe', { wardrobeId: item.id })}
              onLongPress={() => handleLongPress(item)}
              activeOpacity={0.8}
            >
              <WardrobePreview wardrobe={item} />
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{item.name}</Text>
                <Text style={styles.cardCount}>
                  {item.cells.filter(Boolean).length}/16 prendas
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => setModalMode('create')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <TextInputModal
        visible={modalMode === 'create'}
        title="Nuevo armario"
        placeholder="Ej: Casual, Formal, Trabajo..."
        onConfirm={handleCreate}
        onCancel={() => setModalMode(null)}
      />

      <TextInputModal
        visible={modalMode === 'rename'}
        title="Renombrar armario"
        placeholder="Nombre del armario"
        initialValue={renameTarget?.name ?? ''}
        onConfirm={handleRename}
        onCancel={() => { setModalMode(null); setRenameTarget(null); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  cardCount: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 30,
    color: '#000',
    fontWeight: '300',
    marginTop: -2,
  },
});
