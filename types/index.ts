export interface ClothingItem {
  id: string;
  imageUri: string;
  label?: string;
}

export interface Wardrobe {
  id: string;
  name: string;
  cells: (ClothingItem | null)[];
  createdAt: number;
}

export type RootStackParamList = {
  Home: undefined;
  Wardrobe: { wardrobeId: string };
};
