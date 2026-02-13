import React, { useState, useRef, useEffect, type Dispatch, type SetStateAction } from 'react';
import { colord } from 'colord';
import { useTools } from './store';
import { useShallow } from 'zustand/react/shallow';
import { RiExpandWidthFill, RiGuideFill } from 'react-icons/ri';
import { OptionType } from './constants';
import clsx from 'clsx';
import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';


type ChildrenProps = {
  setDisabled: Dispatch<SetStateAction<boolean>>
}

type OptionMapType = Record<OptionType, {
  Icon: () => React.JSX.Element;
  Children: (props: ChildrenProps) => React.JSX.Element;
}>

const OPTIONS_MAP: OptionMapType = {
  color: {
    Icon: ColorIcon,
    Children: props => <ColorPicker {...props} />
  },
  width: {
    Icon: () => <RiExpandWidthFill />,
    Children: props => <Width {...props} />
  },
  lineHelper: {
    Icon: () => <RiGuideFill />,
    Children: props => <></>
  }
}

function ColorIcon() {
  const { color } = useTools(useShallow(s => ({ ...s })));
  return <div
    className='w-8 h-8 2xl:w-10 2xl:h-10 rounded-full border border-white'
    style={{
      backgroundColor: color,
    }}
  />;
}

type CircleColorProps = {
  color: string;
}

function CircleColor({ color }: CircleColorProps) {
  const { setColor } = useTools(useShallow(s => ({ ...s })));
  return <button
    className='h-6 w-6 rounded-full transition-transform duration-150 hover:scale-120 border border-white'
    onClick={() => setColor(color)}
    style={{
      backgroundColor: color,
    }}
    title={color}
  />
}

function ColorPicker({ setDisabled }: ChildrenProps) {
  const { baseColor, color, hue, colors, setColor, setHue, pushColors } = useTools(useShallow(s => ({ ...s })));
  const [query, setQuery] = useState<string>(colord(color).toHex().substring(0, 7));
  const hsv = colord(color).toHsv();
  const satRef = useRef<HTMLDivElement>(null);
  const nowChangeRef = useRef<boolean>(false);

  useEffect(() => {
    pushColors(color);

    if (!nowChangeRef.current) {
      const newHsv = colord(color).toHsv();
      if (newHsv.s !== 0 && newHsv.v !== 0) {
        setHue(newHsv.h);
      }
      setQuery(color);
    }
  }, [color]);

  const updateSaturation = (e: React.PointerEvent | PointerEvent) => {
    if (!satRef.current) return;
    nowChangeRef.current = true;

    const rect = satRef.current.getBoundingClientRect();
    const x = Math.min(rect.width, Math.max(0, e.clientX - rect.left));
    const y = Math.min(rect.height, Math.max(0, e.clientY - rect.top));

    const s = (x / rect.width) * 100;
    const v = 100 - (y / rect.height) * 100;

    const newColor = colord({ h: hue, s, v }).toHex().substring(0, 7);
    setColor(newColor);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    setDisabled(true);
    updateSaturation(e);

    const handleMove = (moveEvent: PointerEvent) => updateSaturation(moveEvent);
    const handleUp = () => {
      setDisabled(false);
      nowChangeRef.current = false; // ← 操作終了で解除
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleHueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    nowChangeRef.current = true; // ← 追加
    const newH = Number(e.target.value);
    setHue(newH);

    const newColor = colord({ ...colord(color).toHsv(), h: newH }).toHex().substring(0, 7);
    setColor(newColor);
  };

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    nowChangeRef.current = true;
    const val = e.target.value;
    setQuery(val);

    const c = colord(val);
    if (c.isValid()) {
      const newColor = c.toHex().substring(0, 7)
      setColor(newColor);
    }
  };

  return (
    <div>
      <div className='w-full flex items-center justify-between flex-row-reverse'>{
        [baseColor, ...colors].map(c => <CircleColor key={c} color={c} />)
      }</div>
      <div className='w-50 bg-transparent font-sans overflow-hidden select-none mt-2'>
        <div
          ref={satRef}
          onPointerDown={handlePointerDown}
          className='h-36 rounded-2xl relative cursor-crosshair overflow-hidden touch-none'
          style={{ backgroundColor: `hsl(${hue}, 100%, 50%)` }}
        >
          <div className='absolute inset-0 bg-linear-to-r from-white to-transparent' />
          <div className='absolute inset-0 bg-linear-to-t from-black to-transparent' />
          <div
            className='absolute w-3 h-3 border-2 border-white rounded-full -translate-x-1/2 -translate-y-1/2 shadow-sm pointer-events-none'
            style={{
              left: `${hsv.s}%`,
              top: `${100 - hsv.v}%`,
            }}
          />
        </div>

        <div className='mt-3'>
          <div className='flex items-center gap-2.5'>
            <div
              className='w-7 h-7 rounded-full border border-gray-100 shadow-inner shrink-0'
              style={{ background: colord(hsv).toHex().substring(0, 7) }}
            />
            <div className='relative w-full h-2.5'>
              <input
                type='range'
                min='0'
                max='359'
                value={hue}
                onPointerDown={e => {
                  e.stopPropagation();
                  setDisabled(true);
                }}
                onPointerUp={() => {
                  nowChangeRef.current = false
                  setDisabled(false)
                }}
                onChange={handleHueChange}
                className={clsx('absolute inset-0 w-full h-full rounded-full appearance-none bg-transparent cursor-pointer outline-none',
                  `[&::-webkit-slider-thumb]:appearance-none 
                  [&::-webkit-slider-thumb]:w-4 
                  [&::-webkit-slider-thumb]:h-4 
                  [&::-webkit-slider-thumb]:rounded-full 
                  [&::-webkit-slider-thumb]:bg-white/30
                  [&::-webkit-slider-thumb]:border-2 
                  [&::-webkit-slider-thumb]:border-gray-300`
                )}
                style={{
                  background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)',
                }}
              />
            </div>
          </div>

          <div className='mt-2.5 flex gap-1'>
            <div className='flex-1'>
              <input
                className='w-full border border-gray-300 rounded py-0.5 text-[14px] text-center outline-none focus:border-blue-400'
                value={query}
                onChange={handleHexChange}
                onBlur={() => {
                  nowChangeRef.current = false;
                  setQuery(colord(color).toHex().substring(0, 7));
                }}
              />
              <span className='block text-[10px] text-gray-400 text-center mt-1 uppercase'>Hex</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


function Width({ setDisabled }: ChildrenProps) {
  const { width, setWidth } = useTools(useShallow(s => ({ ...s })));

  const min = 1;
  const max = 100;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const n = Number(e.target.value);
    if (isNaN(n)) return;
    setWidth(Math.min(max, Math.max(min, n)));

  }

  return (
    <div className='center gap-2'>
      <input
        value={width}
        type='range'
        min={min} max={max}
        onPointerDown={e => {
          e.stopPropagation();
          setDisabled(true);
        }}
        onPointerUp={() => setDisabled(false)}
        onChange={handleChange}
      />
      <input type='number' value={width} min={min} max={max} onChange={handleChange} />
    </div>
  );
}
export default OPTIONS_MAP;