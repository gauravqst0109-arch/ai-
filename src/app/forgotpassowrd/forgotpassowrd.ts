import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-forgotpassowrd',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './forgotpassowrd.html',
  styleUrl: './forgotpassowrd.scss',
})
export class Forgotpassowrd {
  constructor(private router: Router) { }
  getotp() {
    this.router.navigate(['/getotp']);
  }

}
