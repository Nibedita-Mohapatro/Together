'use client';

import React, { useState, useRef, useCallback } from 'react';
import { GameAction } from '@together/shared';

// ============================================================
// BOARD GEOMETRY CONSTANTS (15×15 grid)
// ============================================================

const HOME_POS = 57;
const TOTAL_OUTER = 52;

// Safe squares expressed as GLOBAL track positions (0-51)
const SAFE_GLOBALS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

// Colored start markers (global pos → color)
const ARROW_COLOR: Record<number, 'red' | 'green' | 'yellow' | 'blue'> = {
  0: 'red',
  13: 'green',
  26: 'blue',   // Player 2 uses global offset 26 (Blue's standard starting square)
  39: 'yellow',
};

// Global outer-track positions → [row, col] on 15×15 grid
//   Red  starts at global 0  (top-left → moves right then up)
//   P2   starts at global 26 (bottom-right area)
const OUTER_TRACK: [number, number][] = [
  [6, 1],  // 0  ★ Red START
  [6, 2],  // 1
  [6, 3],  // 2
  [6, 4],  // 3
  [6, 5],  // 4
  [5, 6],  // 5
  [4, 6],  // 6
  [3, 6],  // 7
  [2, 6],  // 8  ★
  [1, 6],  // 9
  [0, 6],  // 10
  [0, 7],  // 11
  [0, 8],  // 12
  [1, 8],  // 13 ★ Green ENTRY
  [2, 8],  // 14
  [3, 8],  // 15
  [4, 8],  // 16
  [5, 8],  // 17
  [6, 9],  // 18
  [6, 10], // 19
  [6, 11], // 20
  [6, 12], // 21 ★
  [6, 13], // 22
  [6, 14], // 23
  [7, 14], // 24
  [8, 14], // 25
  [8, 13], // 26 ★ P2 START
  [8, 12], // 27
  [8, 11], // 28
  [8, 10], // 29
  [8, 9],  // 30
  [9, 8],  // 31
  [10, 8], // 32
  [11, 8], // 33
  [12, 8], // 34 ★
  [13, 8], // 35
  [14, 8], // 36
  [14, 7], // 37
  [14, 6], // 38
  [13, 6], // 39 ★
  [12, 6], // 40
  [11, 6], // 41
  [10, 6], // 42
  [9, 6],  // 43
  [8, 5],  // 44
  [8, 4],  // 45
  [8, 3],  // 46
  [8, 2],  // 47 ★ Red ENTRY
  [8, 1],  // 48
  [8, 0],  // 49
  [7, 0],  // 50
  [6, 0],  // 51
];

// Home paths: pos 52→56 = 5 coloured cells, pos 57 = centre HOME
// Red home path: row 7, col 1→5, then centre (7,7)
const RED_HOME_PATH: [number, number][] = [
  [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 7],
];
// Player-2 home path (approaches from right → left along row 7)
const P2_HOME_PATH: [number, number][] = [
  [7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 7],
];

// Yard token slot centres — fractional grid coords (r, c)
// These are BETWEEN integer rows/cols; use r/15*100% for top, c/15*100% for left
const RED_YARD_SLOTS: [number, number][] = [
  [1.75, 1.75], [1.75, 4.25], [4.25, 1.75], [4.25, 4.25],
];
const P2_YARD_SLOTS: [number, number][] = [
  [9.75, 9.75], [9.75, 12.25], [12.25, 9.75], [12.25, 12.25],
];

// ============================================================
// HELPERS
// ============================================================

function relToGlobal(relPos: number, isP1: boolean): number {
  if (relPos < 0 || relPos > 50) return relPos;
  return isP1 ? relPos : (relPos + 26) % TOTAL_OUTER;
}

function getTokenCell(relPos: number, isP1: boolean): [number, number] | null {
  if (relPos === -1) return null;
  if (relPos === HOME_POS) return [7, 7];
  if (relPos >= 52) {
    const idx = Math.min(relPos - 52, 5);
    return isP1 ? RED_HOME_PATH[idx] : P2_HOME_PATH[idx];
  }
  const g = relToGlobal(relPos, isP1);
  return g < OUTER_TRACK.length ? OUTER_TRACK[g] : null;
}

// Convert fractional grid coordinate to CSS percentage string
const pct = (v: number) => `${(v / 15) * 100}%`;
// Convert integer cell to its centre percentage
const cellCentre = (n: number) => pct(n + 0.5);

// ============================================================
// BOARD GRID — 15×15 cell definitions
// ============================================================

type CellKind =
  | 'base-red' | 'base-green' | 'base-yellow' | 'base-blue'
  | 'track' | 'safe' | 'arrow'
  | 'home-red' | 'home-green' | 'home-yellow' | 'home-blue'
  | 'center'
  | 'corner-tl' | 'corner-tr' | 'corner-bl' | 'corner-br' | 'corner-plain';

function cellKind(row: number, col: number): CellKind {
  // ── Bases ──────────────────────────────────────────────
  if (row <= 5 && col <= 5) return 'base-red';
  if (row <= 5 && col >= 9) return 'base-green';
  if (row >= 9 && col <= 5) return 'base-yellow';
  if (row >= 9 && col >= 9) return 'base-blue';

  // ── Centre ─────────────────────────────────────────────
  if (row === 7 && col === 7) return 'center';

  // ── Diagonal corners of the cross intersection ─────────
  if (row === 6 && col === 6) return 'corner-tl';
  if (row === 6 && col === 8) return 'corner-tr';
  if (row === 8 && col === 6) return 'corner-bl';
  if (row === 8 && col === 8) return 'corner-br';
  // Middle cells of cross (not home paths)
  if ((row === 6 || row === 8) && col === 7) return 'corner-plain';
  if (row === 7 && (col === 6 || col === 8)) return 'corner-plain';

  // ── Home paths ─────────────────────────────────────────
  if (row === 7 && col >= 1 && col <= 5) return 'home-red';
  if (row === 7 && col >= 9 && col <= 13) return 'home-blue'; // P2 home uses blue visual
  if (col === 7 && row >= 1 && row <= 5) return 'home-green';
  if (col === 7 && row >= 9 && row <= 13) return 'home-yellow';

  // ── Track cells ────────────────────────────────────────
  // Find global position for safe/arrow detection
  const globalPos = (() => {
    for (let i = 0; i < OUTER_TRACK.length; i++) {
      if (OUTER_TRACK[i][0] === row && OUTER_TRACK[i][1] === col) return i;
    }
    return -1;
  })();

  if (globalPos !== -1) {
    if (ARROW_COLOR[globalPos]) return 'arrow';
    if (SAFE_GLOBALS.has(globalPos)) return 'safe';
  }
  return 'track';
}

// Pre-build full grid once
const GRID: CellKind[][] = Array.from({ length: 15 }, (_, r) =>
  Array.from({ length: 15 }, (_, c) => cellKind(r, c))
);

// Arrow color lookup by [row,col]
const CELL_ARROW_COLOR = new Map<string, 'red' | 'green' | 'blue' | 'yellow'>();
OUTER_TRACK.forEach(([r, c], i) => {
  if (ARROW_COLOR[i]) CELL_ARROW_COLOR.set(`${r},${c}`, ARROW_COLOR[i]);
});

// ============================================================
// BOARD CELL RENDERER
// ============================================================

const BASE_BG: Record<string, string> = {
  'base-red': '#fecaca', 'base-green': '#bbf7d0',
  'base-yellow': '#fef08a', 'base-blue': '#bfdbfe',
};
const HOME_BG: Record<string, string> = {
  'home-red': '#fca5a5', 'home-green': '#86efac',
  'home-yellow': '#fde047', 'home-blue': '#93c5fd',
};
const CORNER_BG: Record<string, string> = {
  'corner-tl': 'rgba(239,68,68,0.25)',
  'corner-tr': 'rgba(34,197,94,0.25)',
  'corner-bl': 'rgba(234,179,8,0.25)',
  'corner-br': 'rgba(59,130,246,0.25)',
  'corner-plain': '#f9fafb',
};
const ARROW_BG: Record<string, string> = {
  red: '#fee2e2', green: '#dcfce7', blue: '#eff6ff', yellow: '#fefce8',
};
const ARROW_BORDER: Record<string, string> = {
  red: '#ef4444', green: '#22c55e', blue: '#3b82f6', yellow: '#eab308',
};

function BoardCell({ kind, row, col }: { kind: CellKind; row: number; col: number }) {
  const s: React.CSSProperties = { width: '100%', height: '100%', boxSizing: 'border-box', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' };

  if (BASE_BG[kind]) return <div style={{ ...s, background: BASE_BG[kind] }} />;

  if (HOME_BG[kind]) return (
    <div style={{ ...s, background: HOME_BG[kind], border: '0.5px solid rgba(0,0,0,0.1)' }} />
  );

  if (CORNER_BG[kind]) return (
    <div style={{ ...s, background: CORNER_BG[kind] }} />
  );

  if (kind === 'center') return (
    <div style={{ ...s, overflow: 'hidden' }}>
      {/* Four coloured triangles */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '50%', height: '50%', background: '#ef4444', clipPath: 'polygon(0 0,100% 0,0 100%)' }} />
      <div style={{ position: 'absolute', top: 0, right: 0, width: '50%', height: '50%', background: '#22c55e', clipPath: 'polygon(100% 0,100% 100%,0 0)' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: '50%', height: '50%', background: '#eab308', clipPath: 'polygon(0 0,100% 100%,0 100%)' }} />
      <div style={{ position: 'absolute', bottom: 0, right: 0, width: '50%', height: '50%', background: '#3b82f6', clipPath: 'polygon(100% 0,100% 100%,0 100%)' }} />
      <span style={{ position: 'relative', zIndex: 2, fontSize: '6px', fontWeight: 900, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.5)', letterSpacing: 0 }}>HOME</span>
    </div>
  );

  if (kind === 'safe') return (
    <div style={{ ...s, background: '#fef9c3', border: '1px solid #fde047', fontSize: '10px', color: '#ca8a04' }}>★</div>
  );

  if (kind === 'arrow') {
    const ac = CELL_ARROW_COLOR.get(`${row},${col}`) ?? 'red';
    return (
      <div style={{ ...s, background: ARROW_BG[ac], border: `2px solid ${ARROW_BORDER[ac]}`, fontSize: '10px', color: ARROW_BORDER[ac] }}>★</div>
    );
  }

  // Default track
  return <div style={{ ...s, background: '#ffffff', border: '0.5px solid rgba(0,0,0,0.1)' }} />;
}

// ============================================================
// DICE FACE
// ============================================================

const DOT_PATTERNS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [28, 72], [72, 28], [72, 72]],
  5: [[28, 28], [28, 72], [50, 50], [72, 28], [72, 72]],
  6: [[28, 25], [28, 50], [28, 75], [72, 25], [72, 50], [72, 75]],
};

function DiceFace({ value, spinning }: { value: number | null; spinning: boolean }) {
  return (
    <div
      className={`relative bg-white rounded-xl shadow-lg flex items-center justify-center transition-transform ${spinning ? 'animate-spin' : ''}`}
      style={{ width: 56, height: 56, border: '3px solid #e879a0', boxShadow: '3px 3px 0 rgba(0,0,0,0.18)' }}
    >
      {value === null ? (
        <span style={{ fontSize: 24, color: '#e879a0', opacity: 0.4 }}>?</span>
      ) : (
        <svg viewBox="0 0 100 100" style={{ width: '80%', height: '80%' }}>
          {(DOT_PATTERNS[value] ?? []).map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={9} fill="#c084fc" />
          ))}
        </svg>
      )}
    </div>
  );
}

// ============================================================
// TOKEN RENDERER (single pawn piece)
// ============================================================

function TokenPiece({
  color, size, highlight, onClick,
}: {
  color: 'red' | 'yellow';
  size: number;
  highlight: boolean;
  onClick?: () => void;
}) {
  const bg = color === 'red' ? '#dc2626' : '#d97706';
  const rim = color === 'red' ? '#991b1b' : '#92400e';
  const glow = color === 'red' ? '#fca5a5' : '#fde68a';

  return (
    <div
      onClick={onClick}
      title={color === 'red' ? 'Red token' : 'Yellow token'}
      style={{
        width: size, height: size,
        borderRadius: '50%',
        background: `radial-gradient(circle at 35% 35%, ${color === 'red' ? '#f87171' : '#fbbf24'}, ${bg})`,
        border: `2px solid ${rim}`,
        boxShadow: highlight
          ? `0 0 0 3px ${glow}, 0 0 10px ${glow}, 0 2px 6px rgba(0,0,0,0.4)`
          : '0 2px 5px rgba(0,0,0,0.35)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'box-shadow 0.2s ease',
        flexShrink: 0,
        position: 'relative',
      }}
    />
  );
}

// ============================================================
// LUDO BOARD COMPONENT
// ============================================================

interface LudoBoardProps {
  gameState: any;
  currentUserId: string;
  eligibleTokens: Set<number>;
  onTokenClick: (idx: number) => void;
  selectedToken: number | null;
}

function LudoBoard({ gameState, currentUserId, eligibleTokens, onTokenClick, selectedToken }: LudoBoardProps) {
  const isP1 = currentUserId === gameState.player1.id;

  // Returns percentage position of an integer cell centre
  function cellPct(row: number, col: number) {
    return { left: cellCentre(col), top: cellCentre(row) };
  }

  // Returns percentage position for a fractional grid coordinate
  function fracPct(r: number, c: number) {
    return { left: pct(c), top: pct(r) };
  }

  // --- YARD SLOT BACKGROUNDS ---
  function renderYardSlotBg(slots: [number, number][], color: 'red' | 'yellow') {
    const rim = color === 'red' ? '#dc2626' : '#d97706';
    const bg = color === 'red' ? 'rgba(252,165,165,0.6)' : 'rgba(253,211,77,0.5)';
    const slotSize = '8%';
    return slots.map(([r, c], i) => (
      <div key={`slot-${color}-${i}`} style={{
        position: 'absolute',
        left: pct(c),
        top: pct(r),
        transform: 'translate(-50%,-50%)',
        width: slotSize, height: slotSize,
        borderRadius: '50%',
        background: bg,
        border: `2px solid ${rim}`,
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.12)',
        pointerEvents: 'none',
        zIndex: 1,
      }} />
    ));
  }

  // --- INNER YARD RECTANGLE ---
  function renderYardRect(topLeftFrac: [number, number], color: 'red' | 'yellow' | 'green' | 'blue') {
    const colors: Record<string, { bg: string; border: string }> = {
      red: { bg: 'rgba(255,255,255,0.8)', border: '#ef4444' },
      yellow: { bg: 'rgba(255,255,255,0.8)', border: '#d97706' },
      green: { bg: 'rgba(255,255,255,0.7)', border: '#22c55e' },
      blue: { bg: 'rgba(255,255,255,0.7)', border: '#3b82f6' },
    };
    const { bg, border } = colors[color];
    const [tr, tc] = topLeftFrac;
    return (
      <div style={{
        position: 'absolute',
        left: pct(tc),
        top: pct(tr),
        width: pct(4.5),
        height: pct(4.5),
        background: bg,
        border: `2px solid ${border}`,
        borderRadius: '8px',
        pointerEvents: 'none',
        zIndex: 1,
      }} />
    );
  }

  // --- TOKEN RENDERING ---
  function renderTokens(playerData: any, isPlayer1: boolean) {
    const color: 'red' | 'yellow' = isPlayer1 ? 'red' : 'yellow';
    const yardSlots = isPlayer1 ? RED_YARD_SLOTS : P2_YARD_SLOTS;
    const myPlayer = isP1 === isPlayer1; // is this my own player's tokens?
    const TOKEN_SIZE = 20;

    // Group tokens by cell to handle stacking offsets
    const cellGroups = new Map<string, number[]>();
    playerData.tokens.forEach((relPos: number, idx: number) => {
      const cell = relPos === -1
        ? `yard-${idx}`
        : getTokenCell(relPos, isPlayer1);
      const key = relPos === -1 ? `yard-${idx}` : (cell ? `${cell[0]},${cell[1]}` : `none-${idx}`);
      if (!cellGroups.has(key)) cellGroups.set(key, []);
      cellGroups.get(key)!.push(idx);
    });

    return playerData.tokens.map((relPos: number, idx: number) => {
      let left: string;
      let top: string;

      if (relPos === -1) {
        // In yard
        const [sr, sc] = yardSlots[idx];
        left = pct(sc);
        top = pct(sr);
      } else {
        const cell = getTokenCell(relPos, isPlayer1);
        if (!cell) return null;
        const [cr, cc] = cell;

        // Offset stacked tokens at same cell
        const cellKey = `${cr},${cc}`;
        const group = cellGroups.get(cellKey) ?? [idx];
        const posInGroup = group.indexOf(idx);
        const offsets: [number, number][] = [[0, 0], [-5, -5], [5, -5], [0, 5]];
        const [dPx, dPy] = offsets[posInGroup] ?? [0, 0];

        left = `calc(${cellCentre(cc)} + ${dPx}px)`;
        top = `calc(${cellCentre(cr)} + ${dPy}px)`;
      }

      const eligible = myPlayer && eligibleTokens.has(idx);
      const selected = myPlayer && selectedToken === idx;

      return (
        <div
          key={`tok-${isPlayer1 ? 'p1' : 'p2'}-${idx}`}
          style={{
            position: 'absolute',
            left,
            top,
            transform: 'translate(-50%,-50%)',
            transition: 'left 0.35s ease, top 0.35s ease',
            zIndex: eligible ? 20 : 10,
            animation: eligible ? 'ludo-bounce 0.8s infinite alternate ease-in-out' : (selected ? 'ludo-pulse 0.4s ease' : 'none'),
          }}
        >
          <TokenPiece
            color={color}
            size={TOKEN_SIZE}
            highlight={eligible || selected}
            onClick={eligible ? () => onTokenClick(idx) : undefined}
          />
        </div>
      );
    });
  }

  return (
    <div
      className="relative select-none"
      style={{
        width: '100%',
        aspectRatio: '1',
        maxWidth: 580,
        margin: '0 auto',
        border: '4px solid #374151',
        borderRadius: 4,
        boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
        overflow: 'hidden',
      }}
    >
      {/* 15×15 Cell Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(15, 1fr)',
        gridTemplateRows: 'repeat(15, 1fr)',
        width: '100%', height: '100%',
        position: 'absolute', inset: 0,
      }}>
        {GRID.map((rowArr, row) =>
          rowArr.map((kind, col) => (
            <div key={`c${row}-${col}`} style={{ outline: '0.5px solid rgba(0,0,0,0.1)', position: 'relative', overflow: 'hidden' }}>
              <BoardCell kind={kind} row={row} col={col} />
            </div>
          ))
        )}
      </div>

      {/* Token overlay */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {/* Yard inner rectangles */}
        {renderYardRect([0.75, 0.75], 'red')}
        {renderYardRect([0.75, 9.75], 'green')}
        {renderYardRect([9.75, 0.75], 'yellow')}
        {renderYardRect([9.75, 9.75], 'blue')}

        {/* Yard slot background circles */}
        {renderYardSlotBg(RED_YARD_SLOTS, 'red')}
        {renderYardSlotBg(P2_YARD_SLOTS, 'yellow')}
      </div>

      {/* Tokens (interactive) */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {renderTokens(gameState.player1, true)}
        {renderTokens(gameState.player2, false)}
      </div>

      {/* Base labels */}
      <div style={{ position: 'absolute', left: pct(2.5), top: pct(5.3), transform: 'translateX(-50%)', fontSize: 10, fontWeight: 700, color: '#dc2626', pointerEvents: 'none', zIndex: 5 }}>
        {/* Red label shown below base */}
      </div>
    </div>
  );
}

// ============================================================
// PLAYER STAT BADGE
// ============================================================

function PlayerBadge({
  label, color, tokens, isActive, isMine,
}: {
  label: string; color: 'red' | 'yellow'; tokens: number[]; isActive: boolean; isMine: boolean;
}) {
  const inYard = tokens.filter((t) => t === -1).length;
  const onTrack = tokens.filter((t) => t >= 0 && t < HOME_POS).length;
  const atHome = tokens.filter((t) => t === HOME_POS).length;
  const dot = color === 'red' ? '#dc2626' : '#d97706';
  const bg = isActive
    ? color === 'red'
      ? 'bg-red-50 border-red-400 shadow-sm'
      : 'bg-amber-50 border-amber-400 shadow-sm'
    : 'bg-gray-50 border-gray-200';

  return (
    <div className={`flex flex-col items-center px-3 py-2 rounded-2xl border-2 transition-all ${bg}`}>
      <div className="flex items-center gap-1.5 mb-1">
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: dot, border: `1.5px solid ${color === 'red' ? '#991b1b' : '#92400e'}` }} />
        <span className="text-xs font-bold text-cozy-dark">{label}</span>
        {isActive && <span className="text-xs">🎯</span>}
      </div>
      <div className="flex gap-2 text-[10px] text-cozy-dark-muted">
        <span>Yard: {inYard}</span>
        <span>Track: {onTrack}</span>
        <span>Home: {atHome}</span>
      </div>
    </div>
  );
}

// ============================================================
// MAIN LUDO GAME COMPONENT
// ============================================================

export interface LudoGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function LudoGame({ gameState, currentUserId, onAction, disabled }: LudoGameProps) {
  const [selectedToken, setSelectedToken] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const pendingRoll = useRef(false);

  if (!gameState) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <div className="animate-spin w-8 h-8 border-4 border-cozy-rose border-t-transparent rounded-full" />
        <span className="text-sm text-cozy-dark-muted">Loading Ludo board…</span>
      </div>
    );
  }

  const isP1 = currentUserId === gameState.player1.id;
  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const myData = isP1 ? gameState.player1 : gameState.player2;
  const oppData = isP1 ? gameState.player2 : gameState.player1;

  // ── Eligible token calculation ───────────────────────────
  const eligibleTokens = new Set<number>();
  if (isMyTurn && gameState.hasRolled && gameState.currentDice !== null) {
    const dice: number = gameState.currentDice;
    myData.tokens.forEach((relPos: number, idx: number) => {
      if (relPos === HOME_POS) return;
      if (relPos === -1 && dice === 6) { eligibleTokens.add(idx); return; }
      if (relPos >= 0 && relPos + dice <= HOME_POS) eligibleTokens.add(idx);
    });
  }

  // ── Handlers ────────────────────────────────────────────
  const handleRoll = useCallback(() => {
    if (!isMyTurn || gameState.hasRolled || disabled || pendingRoll.current) return;
    pendingRoll.current = true;
    setSpinning(true);
    setTimeout(() => { setSpinning(false); pendingRoll.current = false; }, 700);
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'ROLL_DICE',
      payload: {},
      timestamp: new Date().toISOString(),
    });
  }, [isMyTurn, gameState.hasRolled, gameState.moveCount, disabled, currentUserId, onAction]);

  const handleTokenClick = useCallback((idx: number) => {
    if (!eligibleTokens.has(idx) || disabled) return;
    setSelectedToken(idx);
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'MOVE_TOKEN',
      payload: { tokenIndex: idx },
      timestamp: new Date().toISOString(),
    });
    setTimeout(() => setSelectedToken(null), 800);
  }, [eligibleTokens, disabled, gameState.moveCount, currentUserId, onAction]);

  const rollBtnLabel = !isMyTurn
    ? "Partner's turn…"
    : gameState.hasRolled
    ? eligibleTokens.size > 0
      ? `Rolled ${gameState.currentDice} — tap a glowing token`
      : `Rolled ${gameState.currentDice} — no moves, turn passes`
    : 'Roll Dice';

  const rollBtnDisabled = !isMyTurn || gameState.hasRolled || !!disabled;

  return (
    <div className="flex flex-col items-center gap-3 w-full max-w-2xl mx-auto px-2 pb-2">
      {/* ── Animation keyframes (injected once) ── */}
      <style>{`
        @keyframes ludo-bounce {
          from { transform: translate(-50%,-50%) scale(1); }
          to   { transform: translate(-50%,-50%) scale(1.25); }
        }
        @keyframes ludo-pulse {
          0%   { transform: translate(-50%,-50%) scale(1.3); opacity:0.8; }
          100% { transform: translate(-50%,-50%) scale(1);   opacity:1; }
        }
      `}</style>

      {/* ── Top Header Bar ── */}
      <div className="w-full flex items-center justify-between pb-2 border-b border-gray-100 text-xs">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isMyTurn ? 'bg-emerald-500 animate-ping' : 'bg-gray-300'}`} />
          <span className="font-bold text-cozy-dark">
            {isMyTurn ? `Your Turn to Play (${isP1 ? 'Red' : 'Yellow'})!` : `Waiting for Partner (${isP1 ? 'Yellow' : 'Red'})...`}
          </span>
        </div>
        <div className="font-semibold px-3 py-1 rounded-full bg-cozy-cream text-cozy-dark">
          Moves: {gameState.moveCount}
        </div>
      </div>

      {/* ── HUD Row ── */}
      <div className="w-full flex items-center justify-between gap-2">
        <PlayerBadge
          label={isP1 ? 'You (Red)' : 'Partner (Red)'}
          color="red"
          tokens={gameState.player1.tokens}
          isActive={gameState.currentTurnPlayerId === gameState.player1.id}
          isMine={isP1}
        />

        {/* Centre: turn indicator + dice */}
        <div className="flex flex-col items-center gap-1 flex-shrink-0">
          <DiceFace value={gameState.currentDice} spinning={spinning} />
          {gameState.consecutiveSixes > 0 && (
            <div className="text-[10px] font-bold text-orange-600">
              🎲×{gameState.consecutiveSixes} sixes
            </div>
          )}
        </div>

        <PlayerBadge
          label={!isP1 ? 'You (Yellow)' : 'Partner (Yellow)'}
          color="yellow"
          tokens={gameState.player2.tokens}
          isActive={gameState.currentTurnPlayerId === gameState.player2.id}
          isMine={!isP1}
        />
      </div>

      {/* ── Safe Stars Info Banner ── */}
      <div className="w-full text-center text-[11px] text-cozy-dark-muted bg-cozy-cream/60 rounded-xl px-3 py-1.5 border border-cozy-cream-dark">
        Safe Stars: 0, 8, 13, 21, 26, 34, 39, 47 • 2 tokens create blockade
      </div>

      {/* ── Last action message ── */}
      {gameState.lastActionMessage && (
        <div className="w-full text-center text-[11px] text-cozy-dark-muted bg-cozy-cream/60 rounded-xl px-3 py-1.5 border border-cozy-cream-dark leading-snug">
          {gameState.lastActionMessage}
        </div>
      )}

      {/* ── THE BOARD ── */}
      <LudoBoard
        gameState={gameState}
        currentUserId={currentUserId}
        eligibleTokens={eligibleTokens}
        onTokenClick={handleTokenClick}
        selectedToken={selectedToken}
      />

      {/* ── Roll Button ── */}
      <button
        type="button"
        onClick={handleRoll}
        disabled={rollBtnDisabled}
        className="px-8 py-3 rounded-2xl font-semibold text-sm text-white shadow-cozy transition-all active:scale-95 disabled:opacity-40 flex items-center gap-2"
        style={{ background: rollBtnDisabled ? undefined : 'linear-gradient(135deg, #e879a0, #a855f7)' }}
      >
        <span>🎲</span>
        <span>{rollBtnLabel}</span>
      </button>

      {/* ── Legend ── */}
      <div className="text-[10px] text-cozy-dark-muted text-center space-y-0.5">
        <div>★ Safe square (tokens cannot be captured here)</div>
        <div>Glowing tokens = eligible to move • 2 tokens on same square = Blockade</div>
        <div className="font-semibold text-cozy-rose">Red (top-left) vs Yellow (bottom-right)</div>
      </div>
    </div>
  );
}
