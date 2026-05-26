import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../loginservice/auth-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class Login {
  mobileNumber: string = '';
  errorMsg: string = '';
  isSendingOtp: boolean = false;

  constructor(private router: Router, private authService: AuthService) { }

  reset() {
    this.mobileNumber = '';
    this.errorMsg = '';
    this.isSendingOtp = false;
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) event.preventDefault();
    const char = String.fromCharCode(charCode);

    // block non-numbers
    if (!/^[0-9]$/.test(char)) {
      event.preventDefault();
      return;
    }
    // block first digit if 1–5
    if (this.mobileNumber.length === 0 && !/[6-9]/.test(char)) {
      event.preventDefault();
    }
  }

  sendOtp() {
    // clear previous error text (optional)
    this.errorMsg = '';
    if (!this.mobileNumber || !/^[6-9][0-9]{9}$/.test(this.mobileNumber)) {
      alert('Please enter a valid mobile number');
      return;
    }

    this.isSendingOtp = true;

    this.authService.sendOtp({
      mobileNumber: this.mobileNumber,
      purpose: 'login'
    }).subscribe({
      next: (res: any) => {
        sessionStorage.setItem('loginMobile', this.mobileNumber);
        this.router.navigate(['/getotp']);
        this.isSendingOtp = false;
      },
      error: (err) => {
        this.isSendingOtp = false;
        // // ✅ show alert instead of inline error
        // alert('User not signup yet. Please sign up first.');
        //   // err?.error?.message ||        
       
        this.reset();
      }
    });
  }

  // signup() {
  //   this.router.navigate(['/signup']);
  // }
}
