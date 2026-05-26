import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-stepper',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './stepper.html',
  styleUrls: ['./stepper.scss'],
})
export class Stepper {
  currentStep = 1;

  constructor(private router: Router) {
    this.router.events.subscribe(() => {
      switch (this.router.url) {
        case '/signup': this.currentStep = 1; break;
        case '/personaldetails': this.currentStep = 2; break;
        case '/passwordsuccesfully': this.currentStep = 3; break;
        case '/enteryouraddress': this.currentStep = 4; break;
        case '/entereducaiondetails': this.currentStep = 5; break;
        case '/enteridentitydetails': this.currentStep = 6; break;        
      }
    });
  }
}
