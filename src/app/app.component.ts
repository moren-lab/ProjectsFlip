import { Component } from '@angular/core';
import { Platform, ToastController } from '@ionic/angular';
import { App } from '@capacitor/app';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  private backButtonPressedOnce = false;

  constructor(
    private platform: Platform,
    private toastCtrl: ToastController
  ) {
    this.initializeApp();
  }

  initializeApp() {
    this.platform.ready().then(() => {
      // Prioritas 10 agar hanya terpicu saat di halaman utama (back history kosong)
      this.platform.backButton.subscribeWithPriority(10, async () => {
        if (this.backButtonPressedOnce) {
          // Jika ditekan 2x dalam 2 detik, keluar aplikasi
          App.exitApp();
        } else {
          // Baru ditekan 1x, munculkan notifikasi (toast)
          this.backButtonPressedOnce = true;
          
          const toast = await this.toastCtrl.create({
            message: 'Ketuk sekali lagi untuk keluar',
            duration: 2000,
            position: 'bottom',
            color: 'dark',
            cssClass: 'exit-toast'
          });
          await toast.present();

          // Reset status setelah 2 detik
          setTimeout(() => {
            this.backButtonPressedOnce = false;
          }, 2000);
        }
      });
    });
  }
}
