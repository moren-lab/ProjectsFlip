import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProgressService } from '../core/services/progress.service';
import { AudioService } from '../core/services/audio.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  isLevelModalOpen = false;
  selectedMode: 'relax' | 'time' | 'vs' | 'fokus' = 'relax';
  levelsArray = Array.from({ length: 24 }, (_, i) => i + 1);

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public progressService: ProgressService,
    public audioService: AudioService
  ) {}

  ionViewWillEnter() {
    this.audioService.startBgm();

    // Cek jika diarahkan dari tombol "LEVEL" di Game Page
    this.route.queryParams.subscribe(params => {
      if (params['openLevels'] === 'true') {
        this.selectedMode = params['mode'] || 'relax';
        this.isLevelModalOpen = true;
      }
    });
  }

  // Dipanggil saat klik kartu mode
  openLevelSelect(mode: 'relax' | 'time' | 'vs' | 'fokus') {
    this.audioService.playSfx('click');
    this.selectedMode = mode;
    this.isLevelModalOpen = true;
  }

  closeLevelSelect() {
    this.isLevelModalOpen = false;
  }

  // Dipanggil saat klik kotak level di modal
  selectLevel(level: number) {
    if (level > this.progressService.getLevel(this.selectedMode)) return;

    this.audioService.playSfx('click');
    this.isLevelModalOpen = false;
    this.router.navigate(['/game'], {
      queryParams: { mode: this.selectedMode, level: level }
    });
  }

  toggleMute() {
    this.audioService.toggleMute();
  }
}