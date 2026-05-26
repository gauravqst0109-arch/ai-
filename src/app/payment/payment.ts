import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Registrationservice } from '../regservice/registrationservice';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.html',
  styleUrl: './payment.scss',
})
export class Payment implements OnInit {

  username = 'User';
  lang: string = 'en';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private regservice: Registrationservice
  ) {}

  ngOnInit() {
    const userIdStr = localStorage.getItem('userId');

    if (!userIdStr) return;

    const userId = Number(userIdStr);

    this.regservice.getUsernameByUserId(userId).subscribe({
      next: (res) => {
        this.username = res.username;
      },
      error: () => {
        this.username = 'User';
      }
    });

    this.lang = this.route.snapshot.queryParamMap.get('lang') || 'en';
  }

  backToChapters() {
    this.router.navigate(['/chapter']);
  }
}
