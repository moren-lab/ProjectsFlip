import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TimerService {

  timeLeft: number = 0;
  interval: any;

  start(seconds: number, onEnd: () => void) {

    // 🔥 HENTIKAN TIMER LAMA DULU
    this.stop();

    this.timeLeft = seconds;

    this.interval = setInterval(() => {
      this.timeLeft--;

      if (this.timeLeft <= 0) {
        this.stop();
        onEnd();
      }
    }, 1000);
  }

  pause() {
    clearInterval(this.interval);
  }

  resume(onTimeUp: () => void) {
    this.start(this.timeLeft, onTimeUp);
  }

  stop() {
    clearInterval(this.interval);
    this.interval = null;
  }

}