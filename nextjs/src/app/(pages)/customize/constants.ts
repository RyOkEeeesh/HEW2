import { Hand, LucideIcon, LucideProps, PaintBucket, Pen } from 'lucide-react';
import * as THREE from 'three';

export type CSGType = 'union' | 'sub' | 'intersect';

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

export type ToolType = 'preview' | 'pen' | 'bucket';
export type OptionType = 'width' | 'color';

export type BarPos = 't' | 'r' | 'b' | 'l';

export const EXTERNAL_SHAPE = 6.5;
export const THICKNESS = 0.5;
export const DENT = 0.2;
export const DIFFERENCE = 0.4;

export const ICON_STYLE: LucideProps = {
  size: 24,
  strokeWidth: 2.5
}

export type ToolMapType = {
  option: OptionType[];
  title: string;
  Icon: LucideIcon;
}

export const TOOL_MAP: Record<ToolType, ToolMapType> = {
  preview: {
    option: [],
    title: 'プレビュー',
    Icon: Hand,
  },
  pen: {
    option: ['width', 'color'],
    title: 'ペン',
    Icon: Pen,
  },
  bucket: {
    option: ['color'],
    title: '色',
    Icon: PaintBucket
  }
} as const;