'use client';

import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useStore, useTools } from './store';
import { CirclePicker } from 'react-color';
import dynamic from 'next/dynamic';
import { ICON_STYLE, TOOL_MAP, ToolType } from './constants';
import { clsx } from 'clsx';
import { DndContext, closestCenter, DragEndEvent, DraggableAttributes, useSensors, useSensor, PointerSensor, KeyboardSensor } from '@dnd-kit/core';
import { arrayMove, horizontalListSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToHorizontalAxis, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { CSS } from '@dnd-kit/utilities';
import { Redo2, Save, Undo2 } from 'lucide-react';
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';

const ChromePicker = dynamic(
  () => import('react-color').then((mod) => mod.ChromePicker),
  { ssr: false }
);

function Colors() {
  const { baseColor, color, colors, setColor, pushColors } = useTools(useShallow(s => ({ ...s })));
  const [isOpen, setIsOpen] = useState<boolean>(false);
  return (
    <>
      {baseColor && <CirclePicker
        className='flex flex-row-reverse'
        colors={[baseColor, ...colors]}
        onChangeComplete={c => setColor(c.hex)}
      />}
      <div className='relative'>
        <button
          className='h-8 w-12 border-4 border-white rounded cursor-pointer'
          style={{ backgroundColor: color }}
          title='色を選択'
          onClick={() => setIsOpen(o => !o)}
        />
        {isOpen && <ChromePicker
          className='absolute z-10'
          color={color}
          disableAlpha={true}
          onChangeComplete={c => {
            setColor(c.hex);
            pushColors(c.hex);
          }}
        />}
      </div>
    </>
  )
}

function ToolOptions() {
  const { tool } = useTools(useShallow(s => ({ ...s })));
  return (
    <div className='h-header-half w-full flex gap-4 items-center pl-20 pr-20'>
      {tool !== 'preview' && <Colors />}
    </div>
  )
}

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
        className={clsx('w-10 h-10 flex items-center justify-center bg-zinc-700 rounded-full transform transition-all duration-100', canUndo ? 'cursor-pointer active:scale-90 pointer-events-auto' : 'opacity-50')}
        onClick={undo}
        disabled={!canUndo}
        title='元に戻す'
      >
        <Undo2 {...ICON_STYLE} />
      </button>
      <button
        className={clsx('w-10 h-10 flex items-center justify-center bg-zinc-700 rounded-full transform transition-all duration-100', canRedo ? 'cursor-pointer active:scale-90 pointer-events-auto' : 'opacity-50')}
        onClick={redo}
        disabled={!canRedo}
        title='やり直す'
      >
        <Redo2 {...ICON_STYLE} />
      </button>
      <button
        className={clsx('w-10 h-10 flex items-center justify-center bg-zinc-700 rounded-full transform transition-all duration-100', trigger ? 'opacity-50 pointer-events-none' : 'cursor-pointer active:scale-90 pointer-events-auto')}
        onClick={() => setTrigger(true)}
        disabled={trigger}
        title='保存'
      >
        <Save {...ICON_STYLE} />
      </button>
    </>
  )
}


type SortableRenderProps = {
  listeners: SyntheticListenerMap | undefined;
  attributes: DraggableAttributes;
};

type SortableItemProps = {
  id: string;
  children: (props: SortableRenderProps) => React.ReactNode;
};

interface ToolBtnProps extends SortableRenderProps {
  t: ToolType;
}

function ToolBtn({ t, listeners, attributes }: ToolBtnProps) {
  const { tool, setTool } = useTools(useShallow(s => ({ ...s })));
  const { title, Icon } = TOOL_MAP[t];
  const isTool = tool === t;
  return (
    <button
      className={clsx('w-10 h-10 flex items-center justify-center bg-zinc-700 rounded-full transform transition-transform duration-150 pointer-events-auto', isTool ? 'scale-120' : 'hover:scale-110 cursor-pointer')}
      {...listeners}
      {...attributes}
      onClick={() => setTool(t)}
      disabled={isTool}
      title={title}
    >
      <Icon {...ICON_STYLE} />
    </button>
  )
}

export function SortableItem({ id, children }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      {children({ listeners, attributes })}
    </div>
  );
}

function Toolbar() {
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

  const { tools, setTools } = useTools(useShallow(s => ({ ...s })));
  const { toolBarPos } = useTools(useShallow(s => ({ ...s })));

  const isBeside = toolBarPos === 't' || toolBarPos === 'b';

  return (
    <div className={clsx('flex items-center justify-center gap-4', isBeside ? 'w-full h-13' : 'h-full w-13 flex-col')}>
      <DndContext
        id='toolbar'
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[isBeside ? restrictToHorizontalAxis : restrictToVerticalAxis]}
        onDragEnd={({ active, over }: DragEndEvent) => {
          if (over == null || active.id === over.id) return;
          const oldIndex = tools.findIndex(t => t === active.id);
          const newIndex = tools.findIndex(t => t === over.id);
          const newItems = arrayMove(tools, oldIndex, newIndex);
          setTools(newItems);
        }}
      >
        <SortableContext
          items={tools}
          strategy={isBeside ? horizontalListSortingStrategy : verticalListSortingStrategy}
        >
          {tools.map(t => (<SortableItem key={t} id={t} >
            {({ listeners, attributes }) => (
              <ToolBtn
                t={t}
                listeners={listeners}
                attributes={attributes}
              />
            )}
          </SortableItem>))}
        </SortableContext>
      </DndContext>
      <OtherTools />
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
      <div
        className='relative h-full w-full pointer-events-none'
      >

      </div>
    </div>
  );
}
