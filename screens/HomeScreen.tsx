import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  StatusBar,
  Image,
  Dimensions,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useWardrobes } from '../context/WardrobeContext';
import { RootStackParamList, Wardrobe } from '../types';
import TextInputModal from '../components/TextInputModal';
import { TEMPLATES } from '../data/templates';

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
          ) : wardrobe.hints[i] ? (
            <View style={previewStyles.hintCell}>
              <Text style={previewStyles.hintText} numberOfLines={2}>{wardrobe.hints[i]}</Text>
            </View>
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
  hintCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  hintText: {
    fontSize: 8,
    color: '#666',
    textAlign: 'center',
    lineHeight: 10,
  },
});

type Step = 'idle' | 'naming' | 'template' | 'rename';

export default function HomeScreen({ navigation }: Props) {
  const { wardrobes, addWardrobe, deleteWardrobe, renameWardrobe } = useWardrobes();
  const [step, setStep] = useState<Step>('idle');
  const [pendingName, setPendingName] = useState('');
  const [renameTarget, setRenameTarget] = useState<Wardrobe | null>(null);

  function handleNameConfirm(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const w = addWardrobe(trimmed, TEMPLATES[1].hints);
    setStep('idle');
    setPendingName('');
    navigation.navigate('Wardrobe', { wardrobeId: w.id });
  }

  function handleTemplateSelect(templateIndex: number | null) {
    const hints = templateIndex !== null
      ? TEMPLATES[templateIndex].hints.map((h: string) => h)
      : null;
    const w = addWardrobe(pendingName, hints ?? undefined);
    setStep('idle');
    setPendingName('');
    navigation.navigate('Wardrobe', { wardrobeId: w.id });
  }

  function handleRename(name: string) {
    if (renameTarget && name.trim()) {
      renameWardrobe(renameTarget.id, name.trim());
    }
    setStep('idle');
    setRenameTarget(null);
  }

  function handleLongPress(wardrobe: Wardrobe) {
    Alert.alert(wardrobe.name, '¿Qué deseas hacer?', [
      {
        text: 'Renombrar',
        onPress: () => {
          setRenameTarget(wardrobe);
          setStep('rename');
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
            perfectos en cualquier combinación.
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

      <TouchableOpacity style={styles.fab} onPress={() => setStep('naming')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Paso 1: nombre */}
      <TextInputModal
        visible={step === 'naming'}
        title="Nuevo armario"
        placeholder="Ej: Casual, Formal, Trabajo..."
        onConfirm={handleNameConfirm}
        onCancel={() => setStep('idle')}
      />

      {/* Paso 2: plantilla */}
      <Modal visible={step === 'template'} transparent animationType="slide">
        <View style={styles.templateOverlay}>
          <View style={styles.templateBox}>
            <Text style={styles.templateTitle}>¿Usar una plantilla?</Text>
            <Text style={styles.templateSubtitle}>
              Las plantillas pre-cargan los nombres de las 16 celdas para guiarte.
            </Text>

            <ScrollView style={styles.templateList} showsVerticalScrollIndicator={false}>
              {TEMPLATES.map((t, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.templateOption}
                  onPress={() => handleTemplateSelect(i)}
                >
                  <View style={styles.templateOptionLeft}>
                    <Text style={styles.templateOptionName}>{t.name}</Text>
                    <Text style={styles.templateOptionPreview} numberOfLines={1}>
                      {t.hints.slice(0, 4).join(' · ')}...
                    </Text>
                  </View>
                  <Text style={styles.templateArrow}>›</Text>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={[styles.templateOption, styles.templateOptionEmpty]}
                onPress={() => handleTemplateSelect(null)}
              >
                <Text style={styles.templateOptionSkip}>Sin plantilla (celdas en blanco)</Text>
              </TouchableOpacity>
            </ScrollView>

            <TouchableOpacity
              style={styles.templateCancel}
              onPress={() => { setStep('idle'); setPendingName(''); }}
            >
              <Text style={styles.templateCancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Renombrar */}
      <TextInputModal
        visible={step === 'rename'}
        title="Renombrar armario"
        placeholder="Nombre del armario"
        initialValue={renameTarget?.name ?? ''}
        onConfirm={handleRename}
        onCancel={() => { setStep('idle'); setRenameTarget(null); }}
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
  templateOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  templateBox: {
    backgroundColor: '#1e1e1e',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
    maxHeight: '75%',
  },
  templateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6,
  },
  templateSubtitle: {
    fontSize: 13,
    color: '#888',
    marginBottom: 20,
    lineHeight: 18,
  },
  templateList: {
    marginBottom: 16,
  },
  templateOption: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  templateOptionEmpty: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#333',
  },
  templateOptionLeft: {
    flex: 1,
  },
  templateOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  templateOptionPreview: {
    fontSize: 12,
    color: '#888',
  },
  templateOptionSkip: {
    fontSize: 14,
    color: '#666',
  },
  templateArrow: {
    fontSize: 22,
    color: '#D4AF37',
    marginLeft: 8,
  },
  templateCancel: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  templateCancelText: {
    color: '#666',
    fontSize: 15,
  },
});
