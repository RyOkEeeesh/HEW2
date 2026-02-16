import { create } from 'zustand';
import { BarPos, OptionType, TOOL_MAP, ToolType } from './constants';

export interface History {
  undo: () => void;
  redo: () => void;
  dispose?: () => void;
}

type HistoryState = {
  undoStack: History[];
  redoStack: History[];
  pushHistory: (cmd: History) => void;
  undo: () => void;
  redo: () => void;
};

export const useHistory = create<HistoryState>((set, get) => ({
  undoStack: [],
  redoStack: [],
  pushHistory: cmd => {
    const { redoStack } = get();
    redoStack.forEach(c => c.dispose?.());
    set(state => ({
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


type ToolsState = {
  tool: ToolType;
  width: number;
  baseColor: string;
  color: string;
  colors: string[];
  hue: number;
  trigger: boolean;

  setTool: (t: ToolType) => void;

  setWidth: (w: number | ((prev: number) => number)) => void;
  setBaseColor: (c: string) => void;
  setColor: (c: string) => void;
  setHue: (h: number) => void;
  setColors: (c: string[]) => void;
  pushColors: (c: string) => void;

  setTrigger: (t: boolean) => void;
};

const maxClrLen = 5;

const getRandomColor = () => {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) color += letters[Math.floor(Math.random() * 16)];
  return color;
};

export const useTools = create<ToolsState>((set, get) => ({
  tool: 'preview',

  width: 1,
  baseColor: null!,
  color: getRandomColor(),
  hue: 0,
  colors: Array.from({ length: maxClrLen }, getRandomColor),

  trigger: false,

  setTool: tool => set({ tool }),
  setWidth: w => set(state => ({ width: typeof w === 'function' ? w(state.width) : w })),
  setBaseColor: baseColor => set({ baseColor }),
  setColor: color => set({ color }),
  setHue: hue => set({ hue }),
  setColors: colors => set({ colors }),
  pushColors: color => {
    if (color === get().baseColor) return;
    if (get().colors.find(c => c === color)) return;
    set({ colors: [color, ...get().colors.filter(c => c !== color)].slice(0, maxClrLen) });
  },

  setTrigger: trigger => set({ trigger }),
}));

type OptionsOrder = Record<ToolType, OptionType[]>;

type SettingState = {
  toolBarPos: BarPos;
  toolsOrder: ToolType[];

  optionBarPos: BarPos;
  optionsOrder: OptionsOrder;

  setToolBarPos: (p: BarPos) => void;
  setToolsOrder: (t: ToolType[]) => void;
  setOptionBarPos: (p: BarPos) => void;
  setOptionsOrder: (o: OptionsOrder) => void;
  setToolOptionsOrder: (t: ToolType, o: OptionType[]) => void;
};

export const useSetting = create<SettingState>((set, get) => ({
  toolBarPos: 'l',
  toolsOrder: Object.keys(TOOL_MAP) as ToolType[],

  optionBarPos: 'l',
  optionsOrder: Object.entries(TOOL_MAP).reduce(
    (acc, [key, value]) => {
      acc[key as ToolType] = value.option;
      return acc;
    },
    {} as Record<ToolType, OptionType[]>,
  ),

  setToolBarPos: toolBarPos => set({ toolBarPos }),
  setToolsOrder: toolsOrder => set({ toolsOrder }),
  setOptionBarPos: optionBarPos => set({ optionBarPos }),
  setOptionsOrder: optionsOrder => set({ optionsOrder }),
  setToolOptionsOrder: (tool, op) =>
    set({
      optionsOrder: {
        ...get().optionsOrder,
        [tool]: op,
      },
    }),
}));
