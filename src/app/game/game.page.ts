import { Component, OnInit } from '@angular/core';
import { GameService } from '../core/services/game.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AudioService } from '../core/services/audio.service';

@Component({
  selector: 'app-game',
  templateUrl: './game.page.html',
  styleUrls: ['./game.page.scss'],
  standalone: false,
})
export class GamePage implements OnInit {

  isPaused = false;
  showInfo = false;

  constructor(
    public gameService: GameService,
    private route: ActivatedRoute,
    private router: Router,
    public audioService: AudioService
  ) {}

  ionViewWillEnter() {
    this.audioService.startBgm();
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const mode = params['mode'] as 'relax' | 'time' | 'vs' | 'fokus';
      const level = Number(params['level']) || 1;

      const pairs = this.getPairsByLevel(level, mode);

      this.gameService.startGame(level, mode, pairs);
      this.isPaused = false;
      this.showInfo = false;
    });
  }

  // 🔥 LEVEL SYSTEM
  getPairsByLevel(level: number, mode: string = 'relax'): number {
    // Dinamis: Level 1-24
    // Start with 4 pairs, add 1 pair every level, max 18 pairs
    let pairs = 3 + level;
    if (pairs > 18) pairs = 18; 

    // Extra challenge for VS mode
    if (mode === 'vs') {
      pairs = Math.floor(pairs * 1.3);
    }
    
    return pairs;
  }

  // 🔥 OVERLAY CONTROLS
  togglePause() {
    this.audioService.playSfx('click');
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.gameService.pauseGame();
    } else {
      this.gameService.resumeGame();
    }
  }

  toggleInfo() {
    this.audioService.playSfx('click');
    if (!this.isPaused) {
      this.showInfo = !this.showInfo;
      if (this.showInfo) {
        this.gameService.pauseGame();
      } else {
        this.gameService.resumeGame();
      }
    }
  }

  // 🔥 NAVIGATION
  restartLevel() {
    this.audioService.playSfx('click');
    this.gameService.startGame(
      this.gameService.gameState.currentLevel,
      this.gameService.gameState.mode,
      this.getPairsByLevel(this.gameService.gameState.currentLevel, this.gameService.gameState.mode)
    );
  }

  nextLevel() {
    this.audioService.playSfx('click');
    const next = this.gameService.gameState.currentLevel + 1;
    this.router.navigate(['/game'], {
      queryParams: {
        mode: this.gameService.gameState.mode,
        level: next
      }
    });
  }

  goHome() {
    this.audioService.playSfx('click');
    this.gameService.timerService.stop();
    this.router.navigate(['/home']);
  }

  goLevelSelect() {
    this.audioService.playSfx('click');
    this.gameService.timerService.stop();
    this.router.navigate(['/home'], { 
      queryParams: { 
        openLevels: 'true', 
        mode: this.gameService.gameState.mode 
      } 
    });
  }

  toggleMute() {
    this.audioService.toggleMute();
  }

  getColumnCount(): number {
    const width = window.innerWidth;
    const count = this.gameService.gameState?.cards?.length || 0;

    // Layar Sangat Sempit (Ultra Narrow)
    if (width < 320) {
      if (count <= 4) return 2;
      if (count <= 18) return 3;
      return 4;
    }

    // Layar Mobile Standar
    if (width < 450) {
      if (count <= 4) return 2;
      if (count <= 12) return 3;
      if (count <= 24) return 4;
      return 5;
    }

    // Layar Tablet/Desktop
    if (count <= 4) return 2;
    if (count <= 12) return 3;
    if (count <= 20) return 4;
    return 5;
  }

  trackByCardId(index: number, card: any) {
    return card ? card.id : index;
  }

}