import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Registrationservice } from '../regservice/registrationservice';

@Component({
  selector: 'app-fail',
  imports: [DatePipe],
  templateUrl: './fail.html',
  styleUrl: './fail.scss',
})
export class Fail {
  score = 0;
  total = 0;
  username = '';
  currentDateTime: Date = new Date();
  private intervalId: any;
  lang: 'en' | 'hi' = 'en';

  constructor(private route: ActivatedRoute, public router: Router, public regservice:Registrationservice) { }

  ngOnInit(): void {

    const userIdStr = localStorage.getItem('userId');

    if (!userIdStr) {
      this.username = 'User';
      return;
    }

    const userId = Number(userIdStr);

    this.regservice.getUsernameByUserId(userId).subscribe({
      next: (res) => {
        this.username = res.username;
      },
      error: () => {
        this.username = 'User';
      }
    });
    this.route.queryParams.subscribe(params => {
      this.score = +(params['score'] ?? 0);
      this.total = +(params['total'] ?? 0);
      this.lang = params['lang'] || localStorage.getItem('lastAttemptLang') || 'en';
      localStorage.setItem('lastAttemptLang', this.lang);
    });

    this.intervalId = setInterval(() => {
      this.currentDateTime = new Date();
    }, 1000);
  }

  goToNext(): void {
    this.router.navigate([this.lang === 'hi' ? '/chapterhindi' : '/chapter']);
  }

  goToBack(): void {
    this.router.navigate(['/assessment'], {
      queryParams: { lang: this.lang },
    });
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}
