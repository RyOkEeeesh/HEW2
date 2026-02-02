'use client';

import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useStore, useTools } from './store';
import { Hand, LucideProps, PaintBucket, Pen, Redo2, Save, SignpostBigIcon, Undo2 } from 'lucide-react';
import { CirclePicker } from 'react-color';
import dynamic from 'next/dynamic';
import { TOOL_OPTION, ToolType } from './constants';
import { clsx } from 'clsx';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, horizontalListSortingStrategy, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";

const ChromePicker = dynamic(
  () => import('react-color').then((mod) => mod.ChromePicker),
  { ssr: false }
);

type HtmlUIProps = {
  setTrigger: React.Dispatch<React.SetStateAction<boolean>>;
}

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
      {tool !== 'rotate' && <Colors />}
    </div>
  )
}

function ToolBtn({ t, title, children }: { t: ToolType, title: string, children: React.JSX.Element }) {
  const { tool, setTool } = useTools(useShallow(s => ({ ...s })));
  return (
    <button
      className={clsx('block p-1', tool === t && 'border-b')}
      onClick={() => setTool(t)}
      disabled={tool === t}
      title={title}
    >
      {children}
    </button>
  )
}

function Toolbar() {
  // const [tools, setTools] = useState<ToolType[]>(Object.keys(TOOL_OPTION) as ToolType[]);
  const [tools, setTools] = useState<{id: ToolType, name: ToolType}[]>((Object.keys(TOOL_OPTION) as ToolType[]).map(t => ({id: t, name:t})));
  const { toolBarPos } = useTools(useShallow(s => ({ ...s })));
  return (
    <div className="">
      <DndContext
        collisionDetection={closestCenter}
        // modifiers={[restrictToVerticalAxis]}
        onDragEnd={(e: DragEndEvent) => {
          const { active, over } = e;
          if (over == null || active.id === over.id) {
            return;
          }
          const oldIndex = tools.findIndex(t => t.id === active.id);
          const newIndex = tools.findIndex(t => t.id === over.id);
          const newItems = arrayMove(tools, oldIndex, newIndex);
          setTools(newItems);
        }}
      >
        <SortableContext
        items={tools}
          strategy={toolBarPos === 't' || toolBarPos === 'b' ? horizontalListSortingStrategy : verticalListSortingStrategy}
        >
          {tools.map(t => (<button key={t}>{t}</button>))}
        </SortableContext>
      </DndContext>
    </div>
  );
}

export function HtmlUI({ setTrigger }: HtmlUIProps) {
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

  const iconProps: LucideProps = {
    size: 24,
    strokeWidth: 2.5
  }

  return (
    <header className='h-header w-screen bg-black'>
      <nav className='h-header-half w-full flex gap-2 pl-20 pr-20'>
        <ToolBtn
          t='rotate'
          title='プレビュー'
        >
          <Hand {...iconProps} />
        </ToolBtn>
        <ToolBtn
          t='pen'
          title='ペン'
        >
          <Pen {...iconProps} />
        </ToolBtn>
        <ToolBtn
          t='bucket'
          title='色'
        >
          <PaintBucket {...iconProps} />
        </ToolBtn>
        <button
          className={clsx(!canUndo && 'opacity-50')}
          onClick={undo}
          disabled={!canUndo}
          title='元に戻す'
        >
          <Undo2 {...iconProps} />
        </button>
        <button
          className={clsx(!canRedo && 'opacity-50')}
          onClick={redo}
          disabled={!canRedo}
          title='やり直す'
        >
          <Redo2 {...iconProps} />
        </button>
        <button
          onClick={() => setTrigger(true)}
          title='保存'
        >
          <Save {...iconProps} />
        </button>
      </nav>
      {/* <ToolOptions /> */}
      <Toolbar />
    </header>
  );
}
