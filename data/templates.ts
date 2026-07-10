export interface WardrobeTemplate {
  name: string;
  hints: string[];
}

export const TEMPLATES: WardrobeTemplate[] = [
  {
    name: 'Cápsula masculina',
    hints: [
      'Camiseta negra',
      'Jeans oscuros',
      'Zapatillas oscuras',
      'Blazer azul',
      'Chaqueta de cuero',
      'Zapatillas blancas',
      'Pantalón gris',
      'Camisa blanca',
      'Pantalón blanco',
      'Camiseta blanca',
      'Overshirt gris',
      'Mocasines negros',
      'Botas chelsea',
      'Polo negro',
      'Pantalón negro',
      'Accesorio',
    ],
  },
  {
    name: 'Básico neutro',
    hints: [
      'Top 1',
      'Top 2',
      'Top 3',
      'Top 4',
      'Chaqueta 1',
      'Chaqueta 2',
      'Chaqueta 3',
      'Chaqueta 4',
      'Pantalón 1',
      'Pantalón 2',
      'Pantalón 3',
      'Pantalón 4',
      'Zapato 1',
      'Zapato 2',
      'Zapato 3',
      'Zapato 4',
    ],
  },
];
