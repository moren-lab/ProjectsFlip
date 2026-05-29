import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-intro',
  templateUrl: './intro.page.html',
  styleUrls: ['./intro.page.scss'],
  standalone: false,
})
export class IntroPage implements OnInit {

  isLoaded = false;

  constructor(private router: Router) {}

  ngOnInit() {
    setTimeout(() => {
      this.isLoaded = true;
    }, 3000);
  }

  goToHome() {
    this.router.navigateByUrl('/home');
  }
}