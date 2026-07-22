import React from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClothingItem } from '../types';
import { detectZone, ZONE_ORDER, ZONE_LABEL, BodyZone } from '../utils/categorize';

const { width: W } = Dimensions.get('window');
const ITEM_SIZE = (W - 48) / 2;

interface OutfitItem {
  item: ClothingItem;
  hint: string | null;
  zone: BodyZone;
}

interface Props {
  visible: boolean;
  wardrobeName: string;
  items: { item: ClothingItem; hint: string | null }[];
  onClose: () => void;
}

export default function OutfitViewer({ visible, wardrobeName, items, onClose }: Props) {
  const classified: OutfitItem[] = items.map(({ item, hint }) => ({
    item,
    hint,
    zone: detectZone(hint),
  }));

  const byZone: Record<BodyZone, OutfitItem[]> = {
    outer: [],
    top: [],
    bottom: [],
    shoes: [],
    other: [],
  };
  classified.forEach(ci => byZone[ci.zone].push(ci));

  const zonesWithItems = ZONE_ORDER.filter(z => byZone[z].length > 0);

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Outfit del día</Text>
            <Text style={styles.headerSub}>{wardrobeName}</Text>
          </View>
          <View style={styles.closePlaceholder} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Silueta visual */}
          <View style={styles.mannequinContainer}>
            <MannequinZones byZone={byZone} zonesWithItems={zonesWithItems} />
          </View>

          {/* Lista detallada por zona */}
          {zonesWithItems.map(zone => (
            <View key={zone} style={styles.zoneSection}>
              <View style={styles.zoneLabelRow}>
                <View style={styles.zoneDot} />
                <Text style={styles.zoneLabel}>{ZONE_LABEL[zone]}</Text>
              </View>
              <View style={styles.zoneItems}>
                {byZone[zone].map(({ item, hint }, idx) => (
                  <View key={idx} style={styles.zoneItem}>
                    <Image
                      source={{ uri: item.imageUri }}
                      style={styles.zoneItemImg}
                      resizeMode="cover"
                    />
                    {(hint || item.label) && (
                      <Text style={styles.zoneItemLabel} numberOfLines={2}>
                        {item.label || hint}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            </View>
          ))}

          <View style={styles.bottomPad} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

/* Representación visual tipo silueta */
function MannequinZones({
  byZone,
  zonesWithItems,
}: {
  byZone: Record<BodyZone, OutfitItem[]>;
  zonesWithItems: BodyZone[];
}) {
  const hasOuter  = byZone.outer.length > 0;
  const hasTop    = byZone.top.length > 0;
  const hasBottom = byZone.bottom.length > 0;
  const hasShoes  = byZone.shoes.length > 0;
  const hasOther  = byZone.other.length > 0;

  if (zonesWithItems.length === 0) return null;

  return (
    <View style={mannequin.wrapper}>
      {/* Fila superior: outer + top */}
      {(hasOuter || hasTop) && (
        <View style={mannequin.row}>
          {hasOuter && (
            <ZoneCard items={byZone.outer} size={hasTop ? ITEM_SIZE : W - 48} label="Exterior" />
          )}
          {hasTop && (
            <ZoneCard items={byZone.top} size={hasOuter ? ITEM_SIZE : W - 48} label="Superior" />
          )}
        </View>
      )}

      {/* Inferior */}
      {hasBottom && (
        <View style={mannequin.row}>
          <ZoneCard items={byZone.bottom} size={W - 48} label="Inferior" tall />
        </View>
      )}

      {/* Zapatos + otros */}
      {(hasShoes || hasOther) && (
        <View style={mannequin.row}>
          {hasShoes && (
            <ZoneCard items={byZone.shoes} size={hasOther ? ITEM_SIZE : W - 48} label="Calzado" />
          )}
          {hasOther && (
            <ZoneCard items={byZone.other} size={hasShoes ? ITEM_SIZE : W - 48} label="Complementos" />
          )}
        </View>
      )}
    </View>
  );
}

function ZoneCard({
  items,
  size,
  label,
  tall,
}: {
  items: OutfitItem[];
  size: number;
  label: string;
  tall?: boolean;
}) {
  const height = tall ? size * 0.7 : size * 0.85;
  const first = items[0];
  const extra = items.length - 1;

  return (
    <View style={[mannequin.card, { width: size, height }]}>
      <Image
        source={{ uri: first.item.imageUri }}
        style={mannequin.cardImg}
        resizeMode="cover"
      />
      <View style={mannequin.cardOverlay}>
        <Text style={mannequin.cardLabel}>{label}</Text>
        {extra > 0 && (
          <Text style={mannequin.cardExtra}>+{extra} más</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1e1e1e',
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e1e1e',
    borderRadius: 18,
  },
  closeText: {
    color: '#fff',
    fontSize: 16,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#D4AF37',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  headerSub: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  closePlaceholder: {
    width: 36,
  },
  scroll: {
    paddingTop: 20,
  },
  mannequinContainer: {
    paddingHorizontal: 16,
    marginBottom: 28,
  },
  zoneSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  zoneLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  zoneDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D4AF37',
  },
  zoneLabel: {
    color: '#D4AF37',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  zoneItems: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  zoneItem: {
    alignItems: 'center',
    gap: 6,
    width: 80,
  },
  zoneItemImg: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#1e1e1e',
  },
  zoneItemLabel: {
    color: '#aaa',
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 13,
  },
  bottomPad: {
    height: 40,
  },
});

const mannequin = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 6,
  },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1e1e1e',
  },
  cardImg: {
    width: '100%',
    height: '100%',
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  cardExtra: {
    color: '#D4AF37',
    fontSize: 10,
  },
});
