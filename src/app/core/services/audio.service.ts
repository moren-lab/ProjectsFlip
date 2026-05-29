import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private bgm: HTMLAudioElement | null = null;
  private isMuted = false;
  private bgmVolume = 0.3;
  private sfxVolume = 0.6;

  constructor() {
    // Load mute state from localStorage
    const savedMute = localStorage.getItem('game_muted');
    this.isMuted = savedMute === 'true';

    // Initialize BGM object (even if file doesn't exist yet)
    this.bgm = new Audio('assets/audio/bgm.mp3');
    this.bgm.loop = true;
    this.bgm.volume = this.bgmVolume;
  }

  playSfx(type: 'flip' | 'match' | 'wrong' | 'win' | 'lose' | 'click') {
    if (this.isMuted) return;

    const audio = new Audio(`assets/audio/${type}.mp3`);
    audio.volume = this.sfxVolume;
    audio.play().catch(err => console.log('SFX play failed:', err));
  }

  startBgm() {
    if (this.bgm && !this.isMuted) {
      this.bgm.play().catch(err => {
        console.warn('BGM play failed (might be missing file or user interaction required):', err);
      });
    }
  }

  stopBgm() {
    if (this.bgm) {
      this.bgm.pause();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem('game_muted', String(this.isMuted));

    if (this.isMuted) {
      this.stopBgm();
    } else {
      this.startBgm();
    }
    
    return this.isMuted;
  }

  getMuteState() {
    return this.isMuted;
  }
}
