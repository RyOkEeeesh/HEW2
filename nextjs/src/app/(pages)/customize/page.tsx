'use client';

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './scene';
import { Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { HtmlUI } from './html';
import { useTools } from './store';
import { useShallow } from 'zustand/react/shallow';

export default function Customize() {
  const { trigger } = useTools(useShallow(s => ({ ...s })));
  // const { data: session, status } = useSession();

  return (
    <MainNavgation IsSearch={false}>
      {/* // {status === 'authenticated' ? ( */}
      <div className='nv relative w-screen overflow-hidden bg-zinc-100'>
        <HtmlUI />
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
          <Scene />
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