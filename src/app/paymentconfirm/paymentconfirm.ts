import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-paymentconfirm',
  imports: [],
  templateUrl: './paymentconfirm.html',
  styleUrl: './paymentconfirm.scss',
})
export class Paymentconfirm {
  constructor(private router: Router) { }

  gotodashboard() {
    const language = localStorage.getItem('language') || sessionStorage.getItem('language');
    
    const normalizedLang = (language || 'english').toLowerCase();

    if (normalizedLang === 'hindi') {
      this.router.navigate(['/chapterhindi']);
    } else {
      this.router.navigate(['/chapter']);
    }
  }
}
