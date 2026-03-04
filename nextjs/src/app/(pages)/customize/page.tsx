'use client';

import { Canvas } from '@react-three/fiber';
import { Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { MainNavigation } from '@/app/components';
import HtmlUI from './html';
import Taskbar from './taskbar';
import Scene from './scene';
import { useOther } from './store';
import { useShallow } from 'zustand/react/shallow';

export default function Customize() {
  const { trigger } = useOther(useShallow(s => ({ ...s })));
  const { data: session, status } = useSession();

  return (
    <MainNavigation IsSearch={false}>
      {status === 'authenticated' ? (
        <div className="nv relative w-full overflow-hidden bg-zinc-100">
          <div className="display">
            <HtmlUI />
            <Canvas
              className="block"
              shadows
              style={{
                width: '100%',
                height: '100%',
              }}
            >
              <Scene />
            </Canvas>
          </div>
          <Taskbar />
          {trigger && (
            <div className="center pointer-events-none absolute inset-0 z-50 bg-black/20 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-4 shadow-2xl">
                <Loader2 className="animate-spin text-blue-500" size={32} />
                <p className="text-sm font-medium text-gray-600">Saving...</p>
              </div>
            </div>
          )}
        </div>
      ) : status === 'loading' ? (
        <div className='nv w-full center flex-col bg-zinc-50 text-2xl text-gray-400'>
          <Loader2 className='mb-4 animate-spin opacity-50' size={48} />
          <span className='text-sm font-light tracking-widest'>LOADING</span>
        </div>
      ) : null}
    </MainNavigation>
  );
}
