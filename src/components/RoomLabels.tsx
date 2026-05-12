import { useEffect, useState } from 'react';

import type { OfficeState } from '../office/engine/officeState.js';
import { TILE_SIZE } from '../office/types.js';

interface RoomLabelsProps {
  officeState: OfficeState;
  containerRef: React.RefObject<HTMLDivElement | null>;
  zoom: number;
  panRef: React.RefObject<{ x: number; y: number }>;
}

/** Floating labels marking the work room (left) and rest room (right). */
export function RoomLabels({ officeState, containerRef, zoom, panRef }: RoomLabelsProps) {
  const [, setTick] = useState(0);
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      setTick((n) => n + 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const el = containerRef.current;
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  const layout = officeState.getLayout();
  const canvasW = Math.round(rect.width * dpr);
  const canvasH = Math.round(rect.height * dpr);
  const mapW = layout.cols * TILE_SIZE * zoom;
  const mapH = layout.rows * TILE_SIZE * zoom;
  const deviceOffsetX = Math.floor((canvasW - mapW) / 2) + Math.round(panRef.current.x);
  const deviceOffsetY = Math.floor((canvasH - mapH) / 2) + Math.round(panRef.current.y);

  const dividerCol = officeState.getRoomDividerCol();

  // Center each label horizontally over its half of the room, just above the top wall.
  const workCenterCol = dividerCol / 2;
  const restCenterCol = (dividerCol + layout.cols) / 2;
  const labelTileY = 0; // top wall row

  const toScreen = (col: number, row: number) => {
    const x = (deviceOffsetX + col * TILE_SIZE * zoom) / dpr;
    const y = (deviceOffsetY + row * TILE_SIZE * zoom) / dpr;
    return { x, y };
  };

  const workPos = toScreen(workCenterCol, labelTileY);
  const restPos = toScreen(restCenterCol, labelTileY);

  const labelStyle: React.CSSProperties = {
    position: 'absolute',
    transform: 'translate(-50%, -100%)',
    padding: '3px 10px',
    fontSize: '12px',
    letterSpacing: 2,
    fontFamily: 'monospace',
    background: 'rgba(6, 10, 22, 0.92)',
    border: '1px solid',
    borderRadius: 0,
    pointerEvents: 'none',
    whiteSpace: 'nowrap',
    zIndex: 35,
    textTransform: 'uppercase',
  };

  return (
    <>
      <div
        style={{
          ...labelStyle,
          left: workPos.x,
          top: workPos.y - 4,
          color: '#00E5FF',
          borderColor: 'rgba(0,229,255,0.55)',
          boxShadow:
            '0 0 8px rgba(0,229,255,0.45), inset 0 0 6px rgba(0,229,255,0.18)',
          textShadow: '0 0 4px rgba(0,229,255,0.7)',
        }}
      >
▣ 工作室
      </div>
      <div
        style={{
          ...labelStyle,
          left: restPos.x,
          top: restPos.y - 4,
          color: '#FF2A6D',
          borderColor: 'rgba(255,42,109,0.55)',
          boxShadow:
            '0 0 8px rgba(255,42,109,0.4), inset 0 0 6px rgba(255,42,109,0.18)',
          textShadow: '0 0 4px rgba(255,42,109,0.7)',
        }}
      >
◈ 休息室
      </div>
    </>
  );
}
