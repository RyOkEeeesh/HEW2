import React, { useState, useRef, useEffect, type Dispatch, type SetStateAction } from 'react';
import { colord } from 'colord';
import { useTools } from './store';
import { useShallow } from 'zustand/react/shallow';
import { RiExpandWidthFill } from 'react-icons/ri';
import { OptionType } from './constants';

type ChildrenProps = {
  setIsOperation: Dispatch<SetStateAction<boolean>>
}

type OptionMapType = Record<OptionType, {
  Icon: () => React.JSX.Element;
  Children: (props: ChildrenProps) => React.JSX.Element;
}>

const OPTIONS_MAP: OptionMapType = {
  color: {
    Icon: ColorIcon,
    Children: props =>  <ColorPicker {...props} />
  },
  width: {
    Icon: WidthIcon,
    Children: props => <></>
  }
}

function ColorIcon() {
  const { color } = useTools(useShallow((s => ({ ...s }))));
  return <div
    className='w-8 h-8 2xl:w-10 2xl:h-10 rounded-full'
    style={{
      backgroundColor: color,
    }}
  />;
}

function ColorPicker({setIsOperation}: ChildrenProps) {
  const { color, setColor } = useTools(useShallow((s => ({ ...s }))));
  const [hsva, setHsva] = useState(colord(color).toHsv());
  const satRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHsva(colord(color).toHsv());
  }, [color]);

  const handleSaturationChange = (e: React.PointerEvent) => {
    if (!satRef.current) return;
    const rect = satRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const s = Math.min(100, Math.max(0, (x / rect.width) * 100));
    const v = Math.min(100, Math.max(0, 100 - (y / rect.height) * 100));

    const newColor = { ...hsva, s, v };
    setHsva(newColor);
    setColor(colord(newColor).toHex());
  };

  return (
    <div className='w-50 bg-transparent font-sans overflow-hidden'>
      {/* 彩度エリア */}
      <div
        ref={satRef}
        onPointerDown={handleSaturationChange}
        className='h-36 rounded-2xl relative cursor-crosshair overflow-hidden'
        style={{ backgroundColor: `hsl(${hsva.h}, 100%, 50%)` }}
      >
        <div className='absolute inset-0 bg-linear-to-r from-white to-transparent' />
        <div className='absolute inset-0 bg-linear-to-t from-black to-transparent' />

        {/* ポインター */}
        <div
          className='absolute w-3 h-3 border-2 border-white rounded-full -translate-x-1/2 -translate-y-1/2 shadow-sm'
          style={{
            left: `${hsva.s}%`,
            top: `${100 - hsva.v}%`,
          }}
        />
      </div>

      {/* コントロールエリア */}
      <div className='mt-3'>
        <div className='flex items-center gap-2.5'>
          {/* 現在の色プレビュー */}
          <div
            className='w-7 h-7 rounded-full border border-gray-100 shadow-inner shrink-0'
            style={{ background: colord(hsva).toHex() }}
          />

          {/* 色相スライダー (Hue) */}

          <div className='relative w-full h-2.5'>
            {/* 背景としての虹色バー */}
            <div
              className='absolute inset-0 rounded-full'
              style={{
                background: 'linear-gradient(to right in oklch, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)' }}
            />

            {/* 操作用のスライダー（背景を透明にする） */}
            <input
              type='range'
              min='0'
              max='359'
              value={hsva.h}
              onChange={(e) => {
                const newColor = { ...hsva, h: Number(e.target.value) };
                setHsva(newColor);
                setColor(colord(newColor).toHex());
              }}
              className='absolute inset-0 w-full h-full appearance-none bg-transparent cursor-pointer outline-none hue-slider'
            />
          </div>
        </div>

        {/* HEX Input エリア */}
        <div className='mt-2.5 flex gap-1'>
          <div className='flex-1'>
            <input
              className='w-full border border-gray-300 rounded py-0.5 text-[14px] text-center outline-none focus:border-gray-400'
              value={colord(hsva).toHex()}
              onChange={(e) => {
                const c = colord(e.target.value);
                if (c.isValid()) {
                  setHsva(c.toHsv());
                  setColor(c.toHex());
                }
              }}
            />
            <span className='block text-[10px] text-gray-400 text-center mt-1 uppercase'>Hex</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function WidthIcon() {
  return <RiExpandWidthFill />;
}


export default OPTIONS_MAP;