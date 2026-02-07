import React, { useState, useRef, useEffect } from 'react';
import { colord, AnyColor } from 'colord';
import { useTools } from './store';
import { useShallow } from 'zustand/react/shallow';

interface CustomPickerProps {
  color: string;
  onChange: (color: string) => void;
}

const CustomPicker = () => {
  const { color, setColor } = useTools(useShallow((s => ({ ...s }))))

  const [hsva, setHsva] = useState(colord(color).toHsv());
  const satRef = useRef<HTMLDivElement>(null);

  // 色が外から変わった時に同期
  useEffect(() => {
    setHsva(colord(color).toHsv());
  }, [color]);

  // 彩度・明度の変更（ドラッグ操作）
  const handleSaturationChange = (e: React.MouseEvent | React.TouchEvent) => {
    if (!satRef.current) return;
    const rect = satRef.current.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;

    const s = Math.min(100, Math.max(0, (x / rect.width) * 100));
    const v = Math.min(100, Math.max(0, 100 - (y / rect.height) * 100));

    const newColor = { ...hsva, s, v };
    setHsva(newColor);
    setColor(colord(newColor).toHex());
  };

  return (
    <div style={{ width: 225, background: '#fff', borderRadius: 4, boxShadow: '0 0 10px rgba(0,0,0,0.15)', fontFamily: 'sans-serif' }}>
      {/* 彩度エリア */}
      <div
        ref={satRef}
        onMouseDown={handleSaturationChange}
        style={{
          height: 150,
          position: 'relative',
          backgroundColor: `hsl(${hsva.h}, 100%, 50%)`,
          cursor: 'crosshair',
          borderRadius: '4px 4px 0 0'
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, #fff, transparent)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #000, transparent)' }} />
        {/* ポインター */}
        <div style={{
          position: 'absolute',
          left: `${hsva.s}%`,
          top: `${100 - hsva.v}%`,
          width: 12, height: 12,
          border: '2px solid #fff',
          borderRadius: '50%',
          transform: 'translate(-50%, -50%)',
          boxShadow: '0 0 2px rgba(0,0,0,0.4)'
        }} />
      </div>

      {/* コントロールエリア */}
      <div style={{ padding: '12px 12px 10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* 現在の色プレビュー */}
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: colord(hsva).toHex(), boxShadow: 'inset 0 0 1px rgba(0,0,0,0.2)' }} />

          {/* 色相スライダー (Hue) */}
          <input
            type="range"
            min="1"
            max="360"
            value={hsva.h}
            onChange={(e) => {
              const newColor = { ...hsva, h: Number(e.target.value) };
              setHsva(newColor);
              setColor(colord(newColor).toHex());
            }}
            style={{
              flex: 1,
              cursor: 'pointer',
              appearance: 'none', // デフォルトのスタイルを消す（ブラウザ対応）
              WebkitAppearance: 'none',
              height: '10px',
              borderRadius: '5px',
              // 🚀 ここがポイント：虹色グラデーション
              background: 'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)',
              outline: 'none',
            }}
          />
        </div>

        {/* 🚀 ここがこだわりのInputエリア（余白を自由に制御可能） */}
        <div style={{ marginTop: 10, display: 'flex', gap: 4 }}>
          <div style={{ flex: 1 }}>
            <input
              style={{
                width: '100%', border: '1px solid #ddd', borderRadius: 2, padding: '4px 0',
                fontSize: 11, textAlign: 'center', outline: 'none'
              }}
              value={colord(hsva).toHex()}
              onChange={(e) => {
                const c = colord(e.target.value);
                if (c.isValid()) {
                  setHsva(c.toHsv());
                  setColor(c.toHex());
                }
              }}
            />
            <span style={{ display: 'block', fontSize: 10, color: '#999', textAlign: 'center', marginTop: 4 }}>HEX</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomPicker;