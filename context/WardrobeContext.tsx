import React, { createContext, useContext, useEffect, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Wardrobe, ClothingItem } from '../types';

type Action =
  | { type: 'LOAD'; wardrobes: Wardrobe[] }
  | { type: 'ADD'; wardrobe: Wardrobe }
  | { type: 'DELETE'; id: string }
  | { type: 'RENAME'; id: string; name: string }
  | { type: 'SET_CELL'; wardrobeId: string; index: number; item: ClothingItem | null }
  | { type: 'SET_HINT'; wardrobeId: string; index: number; hint: string | null };

interface State {
  wardrobes: Wardrobe[];
  loaded: boolean;
}

function migrateWardrobe(w: Wardrobe): Wardrobe {
  if (!w.hints) return { ...w, hints: Array(16).fill(null) };
  return w;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'LOAD':
      return { wardrobes: action.wardrobes.map(migrateWardrobe), loaded: true };
    case 'ADD':
      return { ...state, wardrobes: [...state.wardrobes, action.wardrobe] };
    case 'DELETE':
      return { ...state, wardrobes: state.wardrobes.filter(w => w.id !== action.id) };
    case 'RENAME':
      return {
        ...state,
        wardrobes: state.wardrobes.map(w =>
          w.id === action.id ? { ...w, name: action.name } : w
        ),
      };
    case 'SET_CELL':
      return {
        ...state,
        wardrobes: state.wardrobes.map(w => {
          if (w.id !== action.wardrobeId) return w;
          const cells = [...w.cells];
          cells[action.index] = action.item;
          return { ...w, cells };
        }),
      };
    case 'SET_HINT':
      return {
        ...state,
        wardrobes: state.wardrobes.map(w => {
          if (w.id !== action.wardrobeId) return w;
          const hints = [...w.hints];
          hints[action.index] = action.hint;
          return { ...w, hints };
        }),
      };
  }
}

const STORAGE_KEY = '@clothes_sudoku_v1';

interface CtxType {
  wardrobes: Wardrobe[];
  loaded: boolean;
  addWardrobe: (name: string, initialHints?: (string | null)[]) => Wardrobe;
  deleteWardrobe: (id: string) => void;
  renameWardrobe: (id: string, name: string) => void;
  setCell: (wardrobeId: string, index: number, item: ClothingItem | null) => void;
  setHint: (wardrobeId: string, index: number, hint: string | null) => void;
  getWardrobe: (id: string) => Wardrobe | undefined;
}

const Ctx = createContext<CtxType | null>(null);

export function WardrobeProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { wardrobes: [], loaded: false });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(json => {
      const wardrobes = json ? JSON.parse(json) : [];
      dispatch({ type: 'LOAD', wardrobes });
    });
  }, []);

  useEffect(() => {
    if (state.loaded) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.wardrobes));
    }
  }, [state.wardrobes, state.loaded]);

  function addWardrobe(name: string, initialHints?: (string | null)[]): Wardrobe {
    const w: Wardrobe = {
      id: Date.now().toString(),
      name,
      cells: Array(16).fill(null),
      hints: initialHints ?? Array(16).fill(null),
      createdAt: Date.now(),
    };
    dispatch({ type: 'ADD', wardrobe: w });
    return w;
  }

  return (
    <Ctx.Provider value={{
      wardrobes: state.wardrobes,
      loaded: state.loaded,
      addWardrobe,
      deleteWardrobe: (id) => dispatch({ type: 'DELETE', id }),
      renameWardrobe: (id, name) => dispatch({ type: 'RENAME', id, name }),
      setCell: (wardrobeId, index, item) => dispatch({ type: 'SET_CELL', wardrobeId, index, item }),
      setHint: (wardrobeId, index, hint) => dispatch({ type: 'SET_HINT', wardrobeId, index, hint }),
      getWardrobe: (id) => state.wardrobes.find(w => w.id === id),
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useWardrobes() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useWardrobes must be used inside WardrobeProvider');
  return ctx;
}
