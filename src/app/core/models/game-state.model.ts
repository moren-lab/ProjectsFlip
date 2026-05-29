import { Card } from "./card.model";

export interface GameState {
    cards: Card[];
    flippedCards: Card[];
    matchedCount: number;
    isLocked: boolean;
    currentLevel: number;
    mode: 'relax' | 'time' | 'vs' | 'fokus';
    turn?: 'player' | 'computer';
    playerScore?: number;
    computerScore?: number;
    lives?: number;
    isTimeUp: boolean;
    isGameOver?: boolean;
}