import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-changepassword',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './changepassword.html',
  styleUrl: './changepassword.scss',
})
export class Changepassword {
  constructor(private router: Router) { }
  chapter() {
    this.router.navigate(['/chapter']);
  }
}
