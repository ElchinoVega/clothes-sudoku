export type BodyZone = 'outer' | 'top' | 'bottom' | 'shoes' | 'other';

const KEYWORDS: Record<BodyZone, string[]> = {
  outer: ['chaqueta', 'blazer', 'abrigo', 'overshirt', 'cuero', 'coat', 'hoodie', 'sudadera', 'cardigan', 'jacket', 'bomber', 'parka'],
  top:   ['camisa', 'camiseta', 'polo', 'blusa', 'remera', 'playera', 'tank', 'shirt', 'top', 'tee'],
  bottom:['pantalón', 'pantalon', 'jeans', 'jean', 'short', 'falda', 'skirt', 'pants', 'trousers', 'chino', 'legging'],
  shoes: ['zapato', 'zapatilla', 'bota', 'mocasín', 'mocasin', 'sandalia', 'shoe', 'boot', 'sneaker', 'loafer', 'oxford', 'calzado', 'chelsea'],
  other: [],
};

export function detectZone(hint: string | null | undefined): BodyZone {
  if (!hint) return 'other';
  const lower = hint.toLowerCase();
  for (const zone of ['outer', 'top', 'bottom', 'shoes'] as BodyZone[]) {
    if (KEYWORDS[zone].some(k => lower.includes(k))) return zone;
  }
  return 'other';
}

export const ZONE_ORDER: BodyZone[] = ['outer', 'top', 'bottom', 'shoes', 'other'];

export const ZONE_LABEL: Record<BodyZone, string> = {
  outer:  'Exterior',
  top:    'Superior',
  bottom: 'Inferior',
  shoes:  'Calzado',
  other:  'Complementos',
};
