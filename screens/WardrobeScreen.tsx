import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { File, Directory, Paths } from 'expo-file-system';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useWardrobes } from '../context/WardrobeContext';
import ClothingCell from '../components/ClothingCell';
import TextInputModal from '../components/TextInputModal';
import OutfitViewer from '../components/OutfitViewer';
import { RootStackParamList, ClothingItem } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Wardrobe'>;
  route: RouteProp<RootStackParamList, 'Wardrobe'>;
};

async function saveImagePermanently(uri: string): Promise<string> {
  const clothesDir = new Directory(Paths.document, 'clothes');
  if (!clothesDir.exists) clothesDir.create();
  const dest = new File(clothesDir, `${Date.now()}.jpg`);
  const source = new File(uri);
  await source.copy(dest);
  return dest.uri;
}

type ModalState =
  | { kind: 'label'; index: number; item: ClothingItem }
  | { kind: 'hint'; index: number; current: string }
  | null;

export default function WardrobeScreen({ navigation, route }: Props) {
  const { wardrobeId } = route.params;
  const { getWardrobe, setCell, setHint } = useWardrobes();
  const wardrobe = getWardrobe(wardrobeId);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [modal, setModal] = useState<ModalState>(null);
  const [showOutfit, setShowOutfit] = useState(false);

  if (!wardrobe) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Armario no encontrado</Text>
      </SafeAreaView>
    );
  }

  async function pickAndSave(source: 'camera' | 'library'): Promise<string | null> {
    let result;
    if (source === 'camera') {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        Alert.alert('Permiso requerido', 'Necesitamos acceso a la cámara.');
        return null;
      }
      result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
    } else {
      const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!granted) {
        Alert.alert('Permiso requerido', 'Necesitamos acceso a la galería.');
        return null;
      }
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
    }
    if (result.canceled || !result.assets[0]) return null;
    return saveImagePermanently(result.assets[0].uri);
  }

  function showSourcePicker(index: number) {
    Alert.alert('Agregar prenda', 'Elige una fuente:', [
      { text: 'Cámara', onPress: () => addItem(index, 'camera') },
      { text: 'Galería', onPress: () => addItem(index, 'library') },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  async function addItem(index: number, source: 'camera' | 'library') {
    const uri = await pickAndSave(source);
    if (!uri) return;
    setCell(wardrobeId, index, { id: Date.now().toString(), imageUri: uri });
  }

  function handleCellPress(index: number) {
    if (!wardrobe) return;
    const item = wardrobe.cells[index];
    if (!item) {
      showSourcePicker(index);
      return;
    }
    setSelected(prev => {
      const next = new Set(prev);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });
  }

  function handleCellLongPress(index: number) {
    if (!wardrobe) return;
    const item = wardrobe.cells[index];

    if (!item) {
      // Celda vacía: ofrecer agregar foto o editar etiqueta placeholder
      const currentHint = wardrobe.hints[index] ?? '';
      Alert.alert('Celda vacía', '¿Qué deseas hacer?', [
        { text: 'Agregar foto', onPress: () => showSourcePicker(index) },
        {
          text: 'Editar nombre de prenda',
          onPress: () => setModal({ kind: 'hint', index, current: currentHint }),
        },
        { text: 'Cancelar', style: 'cancel' },
      ]);
      return;
    }

    Alert.alert('Prenda', '¿Qué deseas hacer?', [
      { text: 'Cambiar foto', onPress: () => showSourcePicker(index) },
      { text: 'Editar etiqueta', onPress: () => setModal({ kind: 'label', index, item }) },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Eliminar', '¿Eliminar esta prenda?', [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Eliminar',
              style: 'destructive',
              onPress: () => {
                setCell(wardrobeId, index, null);
                setSelected(prev => { const n = new Set(prev); n.delete(index); return n; });
              },
            },
          ]),
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  function handleModalConfirm(value: string) {
    if (!modal) return;
    if (modal.kind === 'label') {
      setCell(wardrobeId, modal.index, {
        ...modal.item,
        label: value.trim() || undefined,
      });
    } else {
      setHint(wardrobeId, modal.index, value.trim() || null);
    }
    setModal(null);
  }

  const filledCount = wardrobe.cells.filter(Boolean).length;

  const modalTitle = modal?.kind === 'label' ? 'Etiqueta de la prenda' : 'Nombre de la celda';
  const modalPlaceholder = modal?.kind === 'label'
    ? 'Ej: Camisa blanca Oxford'
    : 'Ej: Polo, Jeans, Zapatillas...';
  const modalInitial = modal?.kind === 'label'
    ? (modal.item.label ?? '')
    : (modal?.current ?? '');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title} numberOfLines={1}>{wardrobe.name}</Text>
          <Text style={styles.subtitle}>{filledCount}/16 prendas</Text>
        </View>
        {selected.size > 0 && (
          <TouchableOpacity onPress={() => setSelected(new Set())} style={styles.clearBtn}>
            <Text style={styles.clearText}>Limpiar</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {wardrobe.cells.map((item, i) => (
            <ClothingCell
              key={i}
              item={item}
              hint={wardrobe.hints[i]}
              selected={selected.has(i)}
              onPress={() => handleCellPress(i)}
              onLongPress={() => handleCellLongPress(i)}
            />
          ))}
        </View>

        <Text style={styles.hintText}>
          Toca para seleccionar outfit • Mantén presionado para editar
        </Text>
      </ScrollView>

      {selected.size > 0 && (
        <View style={styles.outfitBar}>
          <View>
            <Text style={styles.outfitTitle}>Outfit seleccionado</Text>
            <Text style={styles.outfitCount}>{selected.size} prendas</Text>
          </View>
          <View style={styles.outfitActions}>
            <TouchableOpacity
              style={styles.btnSeeOutfit}
              onPress={() => setShowOutfit(true)}
            >
              <Text style={styles.btnSeeOutfitText}>Ver outfit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.clearOutfitBtn}
              onPress={() => setSelected(new Set())}
            >
              <Text style={styles.clearOutfitText}>✕</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <OutfitViewer
        visible={showOutfit}
        wardrobeName={wardrobe.name}
        items={[...selected]
          .map(i => ({ item: wardrobe.cells[i]!, hint: wardrobe.hints[i] ?? null }))
          .filter(({ item }) => !!item)}
        onClose={() => setShowOutfit(false)}
      />

      <TextInputModal
        visible={!!modal}
        title={modalTitle}
        placeholder={modalPlaceholder}
        initialValue={modalInitial}
        onConfirm={handleModalConfirm}
        onCancel={() => setModal(null)}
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 22,
    color: '#fff',
  },
  headerCenter: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  subtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 1,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#2a2a2a',
  },
  clearText: {
    color: '#D4AF37',
    fontSize: 13,
    fontWeight: '500',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 4,
    marginTop: 8,
  },
  hintText: {
    color: '#444',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 20,
  },
  outfitBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#2a2a2a',
    paddingVertical: 14,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 32 : 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  outfitTitle: {
    color: '#D4AF37',
    fontSize: 15,
    fontWeight: '600',
  },
  outfitCount: {
    color: '#888',
    fontSize: 13,
    marginTop: 2,
  },
  outfitActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  btnSeeOutfit: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#D4AF37',
  },
  btnSeeOutfitText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '700',
  },
  clearOutfitBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearOutfitText: {
    color: '#888',
    fontSize: 14,
  },
  errorText: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
});
