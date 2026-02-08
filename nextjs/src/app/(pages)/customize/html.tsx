'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useStore, useTools } from './store';
import { CirclePicker } from 'react-color';
import { ICON_STYLE, TOOL_MAP, ToolType } from './constants';
import { clsx } from 'clsx';
import { DndContext, closestCenter, DragEndEvent, DraggableAttributes, useSensors, useSensor, PointerSensor, KeyboardSensor } from '@dnd-kit/core';
import { arrayMove, horizontalListSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToHorizontalAxis, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { CSS } from '@dnd-kit/utilities';
import { Redo2, Save, Undo2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CustomPicker from './colorPicker';



const ChromePicker = dynamic(
  () => import('react-color').then(mod => mod.ChromePicker),
  { ssr: false }
);

function Color() {
  const { baseColor, color, colors, setColor, pushColors } = useTools(useShallow(s => ({ ...s })));
  return (
    <div className='center flex-col gap-2'>
      {baseColor && <CirclePicker
        className='center flex-row-reverse gap-2'
        colors={[baseColor, ...colors]}
        onChangeComplete={c => setColor(c.hex)}
        width='auto'
        circleSpacing={0}
        circleSize={24}
      />}
      <ChromePicker
        color={color}
        disableAlpha={true}
        onChangeComplete={c => {
          setColor(c.hex);
          pushColors(c.hex);
        }}
        styles={{
          default: {
            picker: {
              width: 200,
              background: 'transparent',
              boxShadow: 'none',
              fontFamily: 'inherit',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            },
            body: {
              width: 200,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: 0
            },
            controls: {
              gap: 8,
              padding: 0
            },
            saturation: {
              width: 200,
              height: 100,
              borderRadius: 12,
            },
            hue: {
              width: 150,
              height: 10,
            },
            swatch: {
              borderRadius: '50%',
              width: 16,
              height: 16
            }
          },
        }}
      />
    </div>
  )
}

const BTN = 'w-10 h-10 2xl:w-12 2xl:h-12 center bg-zinc-700 rounded-3xl';
const OTHER_BTN = clsx(BTN, 'transform transition-all duration-100');
const OTHER_BTN_ABLE = 'cursor-pointer active:scale-90 pointer-events-auto';

function OtherTools() {
  const { trigger, setTrigger } = useTools.getState();
  const { undo, redo, canUndo, canRedo } = useStore(
    useShallow(s => ({
      undo: s.undo,
      redo: s.redo,
      canUndo: s.undoStack.length > 0,
      canRedo: s.redoStack.length > 0,
    }))
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        if (e.shiftKey) redo();
        else undo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'y') {
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return (
    <>
      <button
        className={clsx(OTHER_BTN, canUndo ? OTHER_BTN_ABLE : 'opacity-50')}
        onClick={undo}
        disabled={!canUndo}
        title='元に戻す'
      >
        <Undo2 {...ICON_STYLE} />
      </button>
      <button
        className={clsx(OTHER_BTN, canRedo ? OTHER_BTN_ABLE : 'opacity-50')}
        onClick={redo}
        disabled={!canRedo}
        title='やり直す'
      >
        <Redo2 {...ICON_STYLE} />
      </button>
      <button
        className={clsx(OTHER_BTN, trigger ? 'opacity-50' : OTHER_BTN_ABLE)}
        onClick={() => setTrigger(true)}
        disabled={trigger}
        title='保存'
      >
        <Save {...ICON_STYLE} />
      </button>
    </>
  )
}

function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!ref.current) return;

    const el = ref.current;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setSize({
        width: rect.width,
        height: rect.height,
      });
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return { ref, size };
}

type SortableRenderProps = {
  isDragging: boolean;
};

type SortableItemProps = {
  id: string;
  animation?: boolean;
  children: (props: SortableRenderProps) => React.JSX.Element;
}

function SortableItem({ id, animation = false, children }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className='pointer-events-auto'
      {...listeners}
      {...attributes}
    >
      {animation ? (
        <motion.div
          initial={{ opacity: 0, width: 0, height: 0, transition: { duration: 0.2 } }}
          animate={{ opacity: 1, width: 'auto', height: 'auto' }}
          exit={{
            opacity: 0,
            width: 0,
            height: 0,
            transition: { duration: 0.2 }
          }}
          className='center'
        >
          {children({ isDragging })}
        </motion.div>
      ) : (
        children({ isDragging })
      )}
    </div>
  );
}
type DndProps = {
  id: string;
  isBeside: boolean;
  setArray?: (a: any[]) => void;
  items: string[];
  children: React.JSX.Element | React.JSX.Element[];
}

function Dnd({ id, isBeside, setArray, items, children }: DndProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 1,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  return (
    <DndContext
      sensors={sensors}
      id={id}
      collisionDetection={closestCenter}
      modifiers={[isBeside ? restrictToHorizontalAxis : restrictToVerticalAxis]}
      onDragEnd={({ active, over }: DragEndEvent) => {
        if (over == null || active.id === over.id) return;
        const oldIndex = items.findIndex(t => t === active.id);
        const newIndex = items.findIndex(t => t === over.id);
        const newItems = arrayMove(items, oldIndex, newIndex);
        if (setArray) setArray(newItems);
      }}
    >
      <SortableContext
        items={items}
        strategy={isBeside ? horizontalListSortingStrategy : verticalListSortingStrategy}
      >
        {children}
      </SortableContext>
    </DndContext>
  );
}

type ToolBtnProps = {
  t: ToolType;
  isDragging: boolean;
}

function ToolBtn({ t, isDragging }: ToolBtnProps) {
  const { tool, setTool } = useTools(useShallow(s => ({ ...s })));
  const { title, Icon } = TOOL_MAP[t];
  const isTool = tool === t;
  return (
    <button
      className={clsx(BTN, 'transform transition-transform duration-150', isTool ? 'scale-120' : !isDragging && 'hover:scale-110 cursor-pointer', isDragging && 'cursor-grabbing')}
      onClick={() => setTool(t)}
      disabled={isTool}
      title={title}
    >
      <Icon {...ICON_STYLE} />
    </button>
  )
}

function Toolbar() {
  const { toolBarPos, toolsOrder, setToolsOrder } = useTools(useShallow(s => ({ ...s })));
  const isBeside = toolBarPos === 't' || toolBarPos === 'b';

  return (
    <div className={clsx(isBeside ? 'w-full h-13 2xl:h-16' : 'h-full w-13 2xl:w-16', 'center gap-4', !isBeside && 'flex-col')}>
      <Dnd
        id='toolbar'
        isBeside={isBeside}
        setArray={setToolsOrder}
        items={toolsOrder}
      >
        {toolsOrder.map(t => (
          <SortableItem key={t} id={t} >{
            ({ isDragging }) =>
              <ToolBtn t={t} isDragging={isDragging} />
          }</SortableItem>
        ))}
      </Dnd>
      <OtherTools />
    </div>
  );
}

function OptionBtn() {
  const { ref, size } = useElementSize<HTMLDivElement>();
  const [hover, setHover] = useState(true);

  return (
    <button
      onMouseEnter={() => setHover(true)}
      // onMouseLeave={() => setHover(false)}
      className={clsx(
        'group',
        BTN,
        'px-0 transition-all duration-300 overflow-hidden'
      )}
      style={{
        width: hover ? size.width : undefined,
        height: hover ? size.height : undefined,
      }}
    >
      <div
        ref={ref}
        className='opacity-100 group-hover:opacity-100 transition p-3'
      >
        <CustomPicker />
      </div>
    </button>
  );
}

function OptionBar() {
  const { tool, optionBarPos, optionsOrder, setToolOptionsOrder } = useTools(useShallow(s => ({ ...s })));
  const items = optionsOrder[tool];
  const isBeside = optionBarPos === 't' || optionBarPos === 'b';
  return (
    <div className={clsx(isBeside ? 'h-fit w-full' : 'h-full w-fit', 'absolute flex justify-center gap-4 p-1', !isBeside && 'flex-col', optionBarPos === 't' || optionBarPos === 'l' ? 'items-start top-0 left-0' : 'items-end bottom-0 right-0')}>
      <AnimatePresence>
        <Dnd
          id='optionbar'
          isBeside={isBeside}
          setArray={setToolOptionsOrder}
          items={items}
        >
          <AnimatePresence>
            {items.map(o => (
              <SortableItem key={o} id={o} animation>{
                ({ isDragging }) => <OptionBtn />
              }</SortableItem>
            ))}
          </AnimatePresence>
        </Dnd>
      </AnimatePresence>
    </div>
  );
}

export function HtmlUI() {
  const { toolBarPos } = useTools(useShallow(s => ({ ...s })));
  return (
    <div
      className={clsx('absolute h-full w-full pointer-events-none z-50 flex', toolBarPos === 'r' && 'flex-row-reverse', toolBarPos === 't' && 'flex-col', toolBarPos === 'b' && 'flex-col-reverse')}
    >
      <Toolbar />
      <div className='relative h-full w-full pointer-events-none' >
        <OptionBar />
      </div>
    </div>
  );
}
