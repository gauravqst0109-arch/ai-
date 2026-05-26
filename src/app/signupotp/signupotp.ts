import { Component, OnInit, ViewChildren, QueryList, ElementRef, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../loginservice/auth-service';
import { CommonModule, SlicePipe } from '@angular/common';

@Component({
  selector: 'app-signupotp',
  templateUrl: './signupotp.html',
  imports: [CommonModule],
  styleUrls: ['./signupotp.scss'],
})
export class Signupotp implements OnInit, AfterViewInit {

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef>;
  otp: string[] = ['', '', '', '', '', ''];
  timer: number = 60; // 60 seconds countdown
  intervalId: any;
  resendEnabled: boolean = false;
  mobileNumber: string = ''; // Get from sessionStorage
  maskedMobile: string = '';
  otpError: string = '';
  isRegistered: boolean = false;

  constructor(private router: Router, private authService: AuthService) { }

  ngOnInit(): void {
    this.mobileNumber = sessionStorage.getItem('signupMobile') || '';

    // ✅ SAME MASKING LOGIC AS GETOTP
    if (this.mobileNumber.length >= 10) {
      this.maskedMobile =
        '+91 ' +
        this.mobileNumber.substring(0, 3) +
        '******' +
        this.mobileNumber.substring(9);
    }

    this.startTimer();
  }

  ngAfterViewInit(): void {
    // Auto focus first OTP input
    setTimeout(() => {
      if (this.otpInputs?.first) {
        this.otpInputs.first.nativeElement.focus();
      }
    }, 0);
  }

  // Start countdown timer
  startTimer() {
    if (this.intervalId) {
      clearInterval(this.intervalId); // ✅ clear old timer
    }

    this.timer = 60;
    this.resendEnabled = false;

    this.intervalId = setInterval(() => {
      if (this.timer > 0) {
        this.timer--;
      } else {
        this.resendEnabled = true;
        clearInterval(this.intervalId);
      }
    }, 1000);
  }

  // Auto move focus and allow only numbers
  onOtpInput(event: any, index: number) {
    const value = event.target.value.slice(-1); // ✅ only last digit

    if (!/^[0-9]$/.test(value)) {
      event.target.value = '';
      return;
    }

    this.otp[index] = value;
    event.target.value = value;

    if (index < this.otpInputs.length - 1) {
      this.otpInputs.toArray()[index + 1].nativeElement.focus();
    }
  }

  // Handle backspace to move to previous input
  onOtpKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace' && !this.otp[index] && index > 0) {
      this.otpInputs.toArray()[index - 1].nativeElement.focus();
    }
  }

  // Submit OTP verification
  register() {

    // ❌ STOP if OTP expired
    if (this.timer === 0) {
      this.otpError
      alert('OTP expired. Please resend OTP.');
      this.resetOtpInputs();
      return;
    }
    const otpCode = this.otp.join('');
    if (otpCode.length < 6) {
      this.otpError
      alert('Please enter complete 6-digit OTP.');
      return;
    }

    this.otpError = '';

    const payload = {
      mobileNumber: this.mobileNumber,
      otp: otpCode,
      purpose: 'signup'
    };

    this.authService.verifyOtp(payload).subscribe({
      next: (res: any) => {                
        if (res.success) {                  
          localStorage.setItem('isRegistered', 'false');

          localStorage.removeItem('userId');

          sessionStorage.setItem('otpVerified', 'true');
          // sessionStorage.setItem('email', sessionStorage.getItem('signupEmail') || '');
          sessionStorage.setItem('mobile', sessionStorage.getItem('signupMobile') || '');
          // sessionStorage.setItem('courseType', sessionStorage.getItem('signupCourseType') || '');         

          this.router.navigate(['/chapter']);
        } else {
          this.otpError = res.message || 'Invalid OTP';
          this.resetOtpInputs();
        }
      },
      error: () => {
        this.otpError
        alert('Invalid or expired OTP');
        this.resetOtpInputs();
      }
    });
  }
  // Resend OTP
  resendOtp() {
    if (!this.resendEnabled) return;

    const payload = {
      mobileNumber: this.mobileNumber,
      purpose: 'signup'
    };

    this.authService.sendOtp(payload).subscribe({
      next: (res: any) => {
        if (res.success) {
          alert('OTP resent successfully!');

          this.otpError = '';       // ✅ clear error
          this.resetOtpInputs();
          this.startTimer();
        } else {
          this.otpError = res.message || 'Failed to resend OTP';
        }
      },
      error: () => {
        this.otpError = 'Failed to resend OTP';
      }
    });
  }

  resetOtpInputs() {
    this.otp = ['', '', '', '', '', ''];
    this.otpInputs.forEach((input) => {
      input.nativeElement.value = '';   // ✅ CLEAR UI INPUT
    });
    setTimeout(() => {
      this.otpInputs.first?.nativeElement.focus(); // ✅ AUTO FOCUS
    }, 0);
  }

}
