import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ProgressService {

  private LEVEL_KEY_PREFIX = 'player_level_';

  saveLevel(level: number, mode: 'relax' | 'time' | 'vs' | 'fokus') {
    const currentMaxLevel = this.getLevel(mode);
    if (level > currentMaxLevel) {
      const key = `${this.LEVEL_KEY_PREFIX}${mode}`;
      localStorage.setItem(key, level.toString());
    }
  }

  getLevel(mode: 'relax' | 'time' | 'vs' | 'fokus'): number {
    const key = `${this.LEVEL_KEY_PREFIX}${mode}`;
    return Number(localStorage.getItem(key)) || 1;
  }

  resetProgress(mode: 'relax' | 'time' | 'vs' | 'fokus') {
    const key = `${this.LEVEL_KEY_PREFIX}${mode}`;
    localStorage.removeItem(key);
  }
}