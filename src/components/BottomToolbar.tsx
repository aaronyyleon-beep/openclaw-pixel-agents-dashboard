import { useState } from 'react';

import type { WorkspaceFolder } from '../hooks/useExtensionMessages.js';
import type { SpawnedSession } from '../hooks/useSpawnedSessions.js';
import { isSoundEnabled, setSoundEnabled } from '../notificationSound.js';
import { SettingsModal } from './SettingsModal.js';
import { SpawnButton } from './SpawnButton.js';

interface BottomToolbarProps {
  isEditMode: boolean;
  onToggleEditMode: () => void;
  isDebugMode: boolean;
  onToggleDebugMode: () => void;
  workspaceFolders: WorkspaceFolder[];
  spawnActiveCount: number;
  isSpawning: boolean;
  spawnedSessions: Map<string, SpawnedSession>;
  onSpawn: (agent: 'rita' | 'rivet', task: string) => Promise<string | null>;
  onOpenSpawnSession: (sessionId: string) => void;
  onEndSpawnSession: (sessionId: string) => Promise<void>;
}

const panelStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 10,
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 'var(--pixel-controls-z)',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  background: 'rgba(6, 10, 22, 0.94)',
  border: '1px solid rgba(0, 229, 255, 0.4)',
  borderRadius: 0,
  padding: '6px 10px',
  boxShadow:
    '0 0 12px rgba(0, 229, 255, 0.2), 2px 2px 0 rgba(0, 0, 0, 0.5)',
};

const btnBase: React.CSSProperties = {
  padding: '10px 18px',
  fontSize: '16px',
  letterSpacing: 1,
  color: 'var(--pixel-text)',
  background: 'var(--pixel-btn-bg)',
  border: '1px solid transparent',
  borderRadius: 0,
  cursor: 'pointer',
};

const btnActive: React.CSSProperties = {
  ...btnBase,
  background: 'var(--pixel-active-bg)',
  border: '1px solid var(--pixel-accent)',
};

export function BottomToolbar({
  isEditMode,
  onToggleEditMode,
  isDebugMode,
  onToggleDebugMode,
  workspaceFolders: _workspaceFolders,
  spawnActiveCount,
  isSpawning,
  spawnedSessions,
  onSpawn,
  onOpenSpawnSession,
  onEndSpawnSession,
}: BottomToolbarProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(!isSoundEnabled());

  return (
    <div style={panelStyle}>
      <SpawnButton
        activeCount={spawnActiveCount}
        isSpawning={isSpawning}
        sessions={spawnedSessions}
        onSpawn={onSpawn}
        onOpenSession={onOpenSpawnSession}
        onEndSession={onEndSpawnSession}
      />
      <button
        onClick={onToggleEditMode}
        onMouseEnter={() => setHovered('edit')}
        onMouseLeave={() => setHovered(null)}
        style={
          isEditMode
            ? { ...btnActive }
            : {
                ...btnBase,
                background: hovered === 'edit' ? 'var(--pixel-btn-hover-bg)' : btnBase.background,
              }
        }
        title="编辑办公室布局"
      >
        布局
      </button>
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setIsSettingsOpen((v) => !v)}
          onMouseEnter={() => setHovered('settings')}
          onMouseLeave={() => setHovered(null)}
          style={
            isSettingsOpen
              ? { ...btnActive }
              : {
                  ...btnBase,
                  background:
                    hovered === 'settings' ? 'var(--pixel-btn-hover-bg)' : btnBase.background,
                }
          }
          title="设置"
        >
          设置
        </button>
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          isDebugMode={isDebugMode}
          onToggleDebugMode={onToggleDebugMode}
        />
      </div>
      <button
        onClick={() => {
          const next = !isMuted;
          setIsMuted(next);
          setSoundEnabled(!next);
        }}
        onMouseEnter={() => setHovered('mute')}
        onMouseLeave={() => setHovered(null)}
        style={{
          ...btnBase,
          background: hovered === 'mute' ? 'var(--pixel-btn-hover-bg)' : btnBase.background,
          opacity: isMuted ? 0.5 : 1,
        }}
        title={isMuted ? '开启声音' : '静音'}
      >
        {isMuted ? '🔇' : '🔊'}
      </button>
    </div>
  );
}
