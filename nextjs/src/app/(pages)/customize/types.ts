import * as THREE from "three";

export type CSGType = "union" | "sub" | "intersect";
import { create } from "zustand";

export type CSGMsg = {
  type: CSGType;
  obj: {
    positionA: THREE.TypedArray;
    normalA: THREE.TypedArray;
    indexA?: THREE.TypedArray;
    positionB: THREE.TypedArray;
    normalB: THREE.TypedArray;
    indexB?: THREE.TypedArray;
  };
};

export type CSGResult = {
  success: boolean;
  result?: {
    position: Float32Array;
    normal: Float32Array;
    index: Uint32Array | null;
  };
  error?: string;
};

export type IslMsg = {
  positions: THREE.TypedArray;
  normals: THREE.TypedArray;
};

export type IslResult = {
  success: boolean;
  result?: {
    position: Float32Array<ArrayBufferLike>;
    normal: Float32Array;
  }[];
  error?: string;
};

// Zustand Store (Undo/Redo Logic)
export interface DrawingState {
  undoStack: Command[];
  redoStack: Command[];
  pushCommand: (cmd: Command) => void;
  undo: () => void;
  redo: () => void;
}

export interface Command {
  undo: () => void;
  redo: () => void;
}
// UI Component (Undo/Redo Button)
export const useStore = create<DrawingState>((set, get) => ({
  undoStack: [],
  redoStack: [],
  pushCommand: (cmd) => {
    set((state) => ({
      undoStack: [...state.undoStack, cmd],
      redoStack: [],
    }));
  },
  undo: () => {
    const { undoStack, redoStack } = get();
    if (undoStack.length === 0) return;
    const cmd = undoStack[undoStack.length - 1];
    cmd.undo();
    set({
      undoStack: undoStack.slice(0, -1),
      redoStack: [...redoStack, cmd],
    });
  },
  redo: () => {
    const { undoStack, redoStack } = get();
    if (redoStack.length === 0) return;
    const cmd = redoStack[redoStack.length - 1];
    cmd.redo();
    set({
      redoStack: redoStack.slice(0, -1),
      undoStack: [...undoStack, cmd],
    });
  },
}));
