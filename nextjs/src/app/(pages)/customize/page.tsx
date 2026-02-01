'use client';

import React, {
  useState,
  useEffect,
} from 'react';
import { Canvas } from '@react-three/fiber';
import { useShallow } from 'zustand/react/shallow';
import { useStore, useTools } from './store';
import { Scene } from './manhole';
import { Hand, Loader2, LucideProps, PaintBucket, Pen, Redo2, Save, Undo2 } from 'lucide-react';
import { CirclePicker } from 'react-color';
import dynamic from 'next/dynamic';
import { ToolType } from './types';
import { clsx } from 'clsx';
import { useSession } from 'next-auth/react';
import MainNavgation from '@/app/lib/@MainNavgation/page';

const ChromePicker = dynamic(
  () => import('react-color').then((mod) => mod.ChromePicker),
  { ssr: false }
);

type HtmlUIProps = {
  setTrigger: React.Dispatch<React.SetStateAction<boolean>>;
}

function Colors() {
  const { baseColor, color, colors, setColor, pushColors } = useTools(useShallow(s => ({ ...s })));
  const [isOpen, setIsOpen] = useState(false);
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

function HtmlUI({ setTrigger }: HtmlUIProps) {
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
      <ToolOptions />
    </header>
  );
}


// Main App

export default function Customize() {
  const [trigger, setTrigger] = useState<boolean>(false);
  const { data: session, status } = useSession();

  return (
    <MainNavgation>
      {/* // {status === 'authenticated' ? ( */}
        <div className='nv relative w-screen overflow-hidden bg-zinc-100'>
          <HtmlUI setTrigger={setTrigger} />
          <Canvas
            className='block'
            shadows
            style={{
              width: '100%',
              height: '100%',
            }}
          >
            <color attach='background' args={['#f0f0f0']} />
            {/* Background Gradient similar to Radial but using Fog for depth */}
            <fog attach='fog' args={['#f0f0f0', 20, 50]} />
            <Scene trigger={trigger} onSaveComplete={() => setTrigger(false)} />
          </Canvas>
          {trigger && (
            <div className='pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm'>
              <div className='flex flex-col items-center gap-2 rounded-xl bg-white p-4 shadow-2xl'>
                <Loader2 className='animate-spin text-blue-500' size={32} />
                <p className='text-sm font-medium text-gray-600'>Saving...</p>
              </div>
            </div>
          )}
        </div>
      {/* // ) : status === 'loading' ? (
      //   <div className='nv flex w-full flex-col items-center justify-center bg-zinc-50 text-2xl text-gray-400'>
      //     <Loader2 className='mb-4 animate-spin opacity-50' size={48} />
      //     <span className='text-sm font-light tracking-widest'>LOADING</span>
      //   </div>
      // ) : null} */}
    </MainNavgation>
  );
}