# Game Design Specification: Cozy Chess 1v1

## 1. Game Objective
Checkmate the opponent's King using standard FIDE chess rules in an elegant, cozy atmosphere.

## 2. Player Requirements
- Exactly 2 players (White and Black).
- White moves first.

## 3. Initial Setup
- Standard 8x8 chessboard with FIDE starting FEN: `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`.
- Player 1 is assigned White; Player 2 is assigned Black.

## 4. Complete Rules & Turn Sequence
1. Standard piece moves: Pawn, Knight, Bishop, Rook, Queen, King.
2. Special FIDE moves supported:
   - Kingside and Queenside castling (when king and rook haven't moved, path is clear, and king does not cross check).
   - En passant capture.
   - Pawn promotion (defaults to Queen or selectable Bishop/Knight/Rook).
3. Moves are validated authoritatively via server chess state engine (leveraging `chess.js` protocol).
4. Disallowed moves: Moving into check, pinned piece violations, illegal piece trajectory.

## 5. Scoring & Winning Conditions
- **Checkmate**: King is placed under attack with no legal escape moves. Attacking player wins (+100 pts).
- **Resignation**: A player may concede gracefully.

## 6. Draw Conditions
- **Stalemate**: Active player has no legal moves and King is NOT in check.
- **Threefold Repetition**: Exact board position repeats 3 times.
- **50-Move Rule**: 50 consecutive moves without pawn movement or piece capture.
- **Insufficient Material**: King vs King, King + Bishop vs King, King + Knight vs King.
- **Mutual Draw Request**: One player proposes a draw; the other accepts.

## 7. Timer & Reconnection Rules
- Rapid clock: 10 minutes total per player with +5s increment per turn (or relaxed cozy 60s per move).
- On disconnect, the game clock pauses for a 60-second grace window to allow reconnection.

## 8. Backend Game-State Structure
```typescript
interface ChessState extends BaseGameState {
  gameType: 'chess';
  fen: string;
  pgn: string;
  whitePlayerId: string;
  blackPlayerId: string;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  drawReason?: string;
  turn: 'w' | 'b';
  history: Array<{ from: string; to: string; promotion?: string; san: string }>;
}
```

## 9. Socket.IO Events
- Client -> Server: `chess:move { from: string, to: string, promotion?: string }`, `chess:offer_draw`, `chess:resign`
- Server -> Client: `chess:moved { fen: string, move: object, isCheck: boolean }`, `game:over`

## 10. Test Scenarios
1. Scholar's Mate (quick 4-move checkmate validation).
2. Castling through check rejection.
3. En passant move execution.
4. Stalemate detection with King trapped without check.
