import React from 'react';
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { ClothingItem } from '../types';

const { width } = Dimensions.get('window');
const GRID_PADDING = 16;
const GAP = 4;
const CELL_SIZE = (width - GRID_PADDING * 2 - GAP * 3) / 4;

interface Props {
  item: ClothingItem | null;
  hint?: string | null;
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

export default function ClothingCell({ item, hint, selected, onPress, onLongPress }: Props) {
  return (
    <TouchableOpacity
      style={[styles.cell, selected && styles.selected]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      {item ? (
        <>
          <Image source={{ uri: item.imageUri }} style={styles.image} resizeMode="cover" />
          {item.label ? (
            <View style={styles.labelBadge}>
              <Text style={styles.labelText} numberOfLines={1}>{item.label}</Text>
            </View>
          ) : null}
          {selected && <View style={styles.selectedOverlay} />}
        </>
      ) : (
        <View style={styles.emptyContent}>
          {hint ? (
            <>
              <Text style={styles.hintIcon}>+</Text>
              <Text style={styles.hintText} numberOfLines={2}>{hint}</Text>
            </>
          ) : (
            <Text style={styles.plusIcon}>+</Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

export { CELL_SIZE };

const styles = StyleSheet.create({
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 8,
    backgroundColor: '#2a2a2a',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: '#D4AF37',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  selectedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
  },
  emptyContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    gap: 4,
  },
  plusIcon: {
    fontSize: 28,
    color: '#555',
    fontWeight: '200',
  },
  hintIcon: {
    fontSize: 16,
    color: '#444',
    fontWeight: '300',
  },
  hintText: {
    fontSize: 9,
    color: '#666',
    textAlign: 'center',
    lineHeight: 12,
  },
  labelBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  labelText: {
    color: '#fff',
    fontSize: 9,
    textAlign: 'center',
  },
});
