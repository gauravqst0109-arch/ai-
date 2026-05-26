import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../loginservice/auth-service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.scss'],
})
export class Signup {
  mobileNumber: string = '';
  isSendingOtp: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) { }

  reset() {
    this.mobileNumber = '';
    this.isSendingOtp = false;
  }
  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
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

  signupotp() {

    if (!/^[6-9][0-9]{9}$/.test(this.mobileNumber)) {
      alert('Please enter a valid Indian mobile number');
      return;
    }
    localStorage.setItem('mobile', this.mobileNumber);
    this.isSendingOtp = true;

    const payload = {
      mobileNumber: this.mobileNumber,
      purpose: 'signup'
    };

    console.log('Mobile:', this.mobileNumber);
    console.log('Purpose:', 'signup');

    // ✅ Send OTP
    this.authService.sendOtp(payload).subscribe({
      next: (res: any) => {

        console.log('OTP Sent', res);
        sessionStorage.setItem('signupMobile', this.mobileNumber);

        this.router.navigate(['/signupotp']);
      },
      error: () => {
        alert('Mobile number alreday registred!!');
        this.reset();
      }
    });
  }
}
