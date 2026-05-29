import { Injectable } from '@angular/core';
import { Card } from '../models/card.model';
import { GameState } from '../models/game-state.model';
import { ProgressService } from './progress.service'; 
import { TimerService } from './timer.service';
import { AudioService } from './audio.service';
import { getEmojisByLevel } from '../data/emoji.data';

@Injectable({
  providedIn: 'root'
})
export class GameService {

  gameState!: GameState;
  private knownCards: Map<number, number> = new Map(); // positionIndex -> pairId

  constructor(
    private progressService: ProgressService,
    public timerService: TimerService,
    private audioService: AudioService
  ) {}

  startGame(level: number, mode: 'relax' | 'time' | 'vs' | 'fokus', pairs: number) {
    const cards = this.generateCards(pairs, level);

    this.gameState = {
      cards: cards,
      flippedCards: [],
      matchedCount: 0,
      isLocked: false,
      currentLevel: level,
      mode: mode,
      isTimeUp: false,
      turn: mode === 'vs' ? 'player' : undefined,
      playerScore: mode === 'vs' ? 0 : undefined,
      computerScore: mode === 'vs' ? 0 : undefined,
      lives: mode === 'fokus' ? 6 : undefined,
      isGameOver: false
    };

    // 🔥 INITIAL PREVIEW SEQUENCE
    this.gameState.isLocked = true;
    this.knownCards.clear();

    setTimeout(() => {
      this.gameState.cards.forEach(c => c.isFlipped = true);
      
      setTimeout(() => {
        this.gameState.cards.forEach(c => {
          if (!c.isMatched) c.isFlipped = false;
        });
        
        this.gameState.isLocked = false;

        if (this.gameState.mode === 'vs') {
          this.gameState.turn = 'player';
        }

        if (mode === 'time') {
          const time = this.getTimeByLevel(level);
          this.timerService.start(time, () => {
            this.audioService.playSfx('lose');
            this.gameState.isTimeUp = true;
            this.gameState.isLocked = true;
          });
        }
      }, 2000);
    }, 500);
  }

  // 🔥 TIMER BERDASARKAN LEVEL
  getTimeByLevel(level: number): number {
    const baseTime = 5;
    return baseTime + (level * 5);
  }

  private generateCards(pairs: number, level: number): Card[] {
    const cards: Card[] = [];
    const emojiPool = [...getEmojisByLevel(level)]; // Get emojis for the level
    
    // Shuffle pool to pick random ones if pool > pairs
    for (let i = emojiPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [emojiPool[i], emojiPool[j]] = [emojiPool[j], emojiPool[i]];
    }

    for (let i = 1; i <= pairs; i++) {
      const emoji = emojiPool[(i - 1) % emojiPool.length];

      cards.push(
        {
          id: i * 2 - 1,
          pairId: i,
          content: emoji,
          type: 'emoji',
          isFlipped: false,
          isMatched: false
        },
        {
          id: i * 2,
          pairId: i,
          content: emoji,
          type: 'emoji',
          isFlipped: false,
          isMatched: false
        }
      );
    }

    return this.shuffle(cards);
  }

  private shuffle(array: Card[]): Card[] {
    // Fisher-Yates Shuffle Algorithm for better randomness
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  flipCard(card: Card) {
    if (this.gameState.isLocked || this.gameState.isGameOver || this.gameState.isTimeUp) return;
    if (card.isFlipped || card.isMatched) return;

    if (this.gameState.mode === 'vs' && this.gameState.turn === 'computer') return;

    card.isFlipped = true;
    
    // AI Memory: Record with probability based on level
    if (this.gameState.mode === 'vs') {
      const memoryChance = 0.2 + (this.gameState.currentLevel * 0.08); // level 1 ~ 28%, level 10 ~ 100%
      if (Math.random() < memoryChance) {
        const cardIndex = this.gameState.cards.indexOf(card);
        this.knownCards.set(cardIndex, card.pairId);
      }
    }

    this.gameState.flippedCards.push(card);

    if (this.gameState.flippedCards.length === 2) {
      this.checkMatch();
    }
  }

  private checkMatch() {
    const [first, second] = this.gameState.flippedCards;

    this.gameState.isLocked = true;

    if (first.pairId === second.pairId) {
      first.isMatched = true;
      second.isMatched = true;
      this.gameState.matchedCount += 2;
      this.audioService.playSfx('match');

      if (this.gameState.mode === 'vs') {
        if (this.gameState.turn === 'player') {
          this.gameState.playerScore!++;
        } else {
          this.gameState.computerScore!++;
        }
      }

      // 🔥 LIFESTEAL FOR FOKUS MODE
      if (this.gameState.mode === 'fokus' && this.gameState.lives! < 6) {
        this.gameState.lives!++;
      }

      // 🔥 LEVEL COMPLETE
        if (this.isLevelComplete()) {
          this.audioService.playSfx('win');
          this.progressService.saveLevel(this.gameState.currentLevel + 1, this.gameState.mode);

          if (this.gameState.mode === 'time') {
            this.timerService.stop();
          }
        }

      // 🔥 STRICT TURN-BASED FOR VS MODE
      if (this.gameState.mode === 'vs') {
        setTimeout(() => {
          if (this.isLevelComplete()) return; // Exit if game ended

          this.gameState.turn = this.gameState.turn === 'player' ? 'computer' : 'player';
          this.resetTurn();
          
          if (this.gameState.turn === 'computer') {
            // Beri jeda sedikit sebelum AI bergerak
            setTimeout(() => {
              if (this.gameState.turn === 'computer' && !this.gameState.isLocked) {
                this.computerTurn();
              }
            }, 600);
          }
        }, 1000);
      } else {
        this.resetTurn();
      }
    } else {
      setTimeout(() => {
        this.audioService.playSfx('wrong');
        first.isFlipped = false;
        second.isFlipped = false;

        // 🔥 SWITCH TURN IN VS MODE
        if (this.gameState.mode === 'vs') {
          this.gameState.turn = this.gameState.turn === 'player' ? 'computer' : 'player';
          this.resetTurn();
          
          if (this.gameState.turn === 'computer') {
            setTimeout(() => this.computerTurn(), 500);
          }
        } 
        // 🔥 LOSE LIFE IN FOKUS MODE
        else if (this.gameState.mode === 'fokus') {
          this.gameState.lives!--;
          if (this.gameState.lives! <= 0) {
            this.audioService.playSfx('lose');
            this.gameState.isGameOver = true;
            this.gameState.isLocked = true;
          }
          this.resetTurn();
        }
        else {
          this.resetTurn();
        }
      }, 800);
    }
  }

  private resetTurn() {
    this.gameState.flippedCards = [];
    this.gameState.isLocked = false;
  }

  isLevelComplete(): boolean {
    return this.gameState.matchedCount === this.gameState.cards.length;
  }

  // 🔥 PAUSE
  pauseGame() {
    this.gameState.isLocked = true;

    if (this.gameState.mode === 'time') {
      this.timerService.pause();
    }
  }

  // 🔥 RESUME
  resumeGame() {
    this.gameState.isLocked = false;

    if (this.gameState.mode === 'time') {
      this.timerService.resume(() => {
        this.gameState.isTimeUp = true;
        this.gameState.isLocked = true;
      });
    }
  }
showHint() {
  console.log('Hint clicked');
}

  // 🤖 AI LOGIC
  private async computerTurn() {
    // Safety check: Don't run if locked, time up, or level complete
    if (this.gameState.isLocked || this.gameState.isTimeUp || this.isLevelComplete()) {
      return;
    }

    // Double check it's actually computer's turn
    if (this.gameState.turn !== 'computer') return;

    this.gameState.isLocked = true;

    // 1. Try to find a match in memory
    let pair = this.findPairInMemory();
    
    let firstCardIndex: number = -1;
    let secondCardIndex: number = -1;

    try {
      if (pair) {
        [firstCardIndex, secondCardIndex] = pair;
      } else {
        // 2. Pick a random unknown card
        firstCardIndex = this.getRandomUnknownCardIndex();
        if (firstCardIndex === -1) {
          this.gameState.isLocked = false;
          return;
        }

        // Flip the first card
        this.flipManual(firstCardIndex);
        await this.delay(800);

        // 3. After flipping first, check if its pair is in memory
        const firstCard = this.gameState.cards[firstCardIndex];
        if (firstCard) {
          secondCardIndex = this.findPairIndexInMemory(firstCardIndex, firstCard.pairId);
        }

        if (secondCardIndex === -1) {
          // 4. Still don't know? Pick another random
          secondCardIndex = this.getRandomUnknownCardIndex([firstCardIndex]);
        }
      }

      if (this.isLevelComplete()) {
        this.gameState.isLocked = false;
        return;
      }

      if (!pair) {
        // Flip the second card (if we didn't flip both already via 'pair')
        if (secondCardIndex !== -1) {
          this.flipManual(secondCardIndex);
        } else {
          // Jika tidak ada kartu kedua yang valid, buka kunci agar pemain bisa lanjut
          this.gameState.isLocked = false;
          // Mungkin switch turn paksa jika CPU benar-benar stuck
          this.gameState.turn = 'player';
        }
      } else {
        // If we found a pair, flip both with a small gap
        if (firstCardIndex !== -1 && secondCardIndex !== -1) {
          this.flipManual(firstCardIndex);
          await this.delay(500);
          this.flipManual(secondCardIndex);
        } else {
          this.gameState.isLocked = false;
        }
      }
    } catch (error) {
      console.error('AI Strategy Error:', error);
      this.gameState.isLocked = false;
      this.gameState.turn = 'player';
    }
  }

  private flipManual(index: number) {
    if (index === -1) return;
    const card = this.gameState.cards[index];
    if (!card || card.isFlipped || card.isMatched) return;

    card.isFlipped = true;
    
    // AI Memory: Record with probability (AI remembers its own flip slightly better)
    const memoryChance = 0.4 + (this.gameState.currentLevel * 0.08);
    if (Math.random() < memoryChance) {
      this.knownCards.set(index, card.pairId);
    }

    this.gameState.flippedCards.push(card);

    if (this.gameState.flippedCards.length === 2) {
      this.checkMatch();
    }
  }

  private findPairInMemory(): [number, number] | null {
    const entries = Array.from(this.knownCards.entries());
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const [idx1, p1] = entries[i];
        const [idx2, p2] = entries[j];
        if (p1 === p2 && !this.gameState.cards[idx1].isMatched) {
          return [idx1, idx2];
        }
      }
    }
    return null;
  }

  private findPairIndexInMemory(excludeIndex: number, pairId: number): number {
    for (const [index, pId] of this.knownCards.entries()) {
      if (pId === pairId && index !== excludeIndex && !this.gameState.cards[index].isMatched) {
        return index;
      }
    }
    return -1;
  }

  private getRandomUnknownCardIndex(exclude: number[] = []): number {
    const available = this.gameState.cards
      .map((c, i) => (!c.isFlipped && !c.isMatched && !exclude.includes(i) ? i : -1))
      .filter(i => i !== -1);
    
    if (available.length === 0) return -1;
    return available[Math.floor(Math.random() * available.length)];
  }

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}