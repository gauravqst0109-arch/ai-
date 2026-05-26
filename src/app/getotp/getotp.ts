import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  ViewChildren,
  QueryList,
  ElementRef,
  AfterViewInit
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../loginservice/auth-service';

@Component({
  selector: 'app-getotp',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './getotp.html',
  styleUrl: './getotp.scss'
})
export class Getotp implements OnInit, AfterViewInit {

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef>;

  otp: string[] = ['', '', '', '', '', ''];
  mobileNumber: string = '';
  maskedMobile: string = '';
  errorMsg: string = '';
  otpExpired = false;

  timeLeft = 59;
  displayTime = '00:59';
  timer: any;

  constructor(
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.mobileNumber = sessionStorage.getItem('loginMobile') || '';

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
    // ✅ Auto-focus first OTP input
    setTimeout(() => {
      this.otpInputs.first?.nativeElement.focus();
    }, 0);
  }

  // ================= TIMER =================

  startTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }

    this.timeLeft = 59;
    this.otpExpired = false;
    this.errorMsg = '';
    this.updateDisplayTime();

    this.timer = setInterval(() => {
      this.timeLeft--;
      this.updateDisplayTime();

      if (this.timeLeft <= 0) {
        clearInterval(this.timer);
        this.otpExpired = true;
      }
    }, 1000);
  }

  updateDisplayTime(): void {
    const seconds = this.timeLeft < 10 ? '0' + this.timeLeft : this.timeLeft;
    this.displayTime = `00:${seconds}`;
  }

  // ================= OTP INPUT HANDLING =================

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

  onOtpKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace' && !this.otp[index] && index > 0) {
      this.otpInputs.toArray()[index - 1].nativeElement.focus();
    }
  }

  // ================= RESET OTP =================

  resetOtpInputs() {
    this.otp = ['', '', '', '', '', ''];

    this.otpInputs.forEach(input => {
      input.nativeElement.value = ''; // ✅ clear UI
    });

    setTimeout(() => {
      this.otpInputs.first?.nativeElement.focus();
    }, 0);
  }

  // ================= VERIFY OTP =================

  verifyOtp(): void {
    const enteredOtp = this.otp.join('');

    if (this.otpExpired) {
      alert('OTP expired. Please resend OTP.');
      this.resetOtpInputs();
      return;
    }

    if (enteredOtp.length < 6) {
      alert('Please enter complete 6-digit OTP');
      return;
    }

    this.authService.loginWithOtp({
      mobileNumber: this.mobileNumber,
      otp: enteredOtp,
      purpose: 'login'
    }).subscribe({
      next: (res: any) => {

        // ✅ SAVE USER DATA
        localStorage.setItem('userId', res.userId);
        localStorage.setItem('username', res.username);
        localStorage.setItem('language', res.language);
        localStorage.setItem('token', res.token);
        localStorage.setItem('isRegistered', res.isRegistered ? 'true' : 'false');

        // 🔥 🔥 VERY IMPORTANT LINE 🔥 🔥
        // Reset popup for every new login
        sessionStorage.removeItem('welcome_popup_closed');

        // ✅ Navigate
        this.router.navigate(
          res.language?.toLowerCase() === 'hindi'
            ? ['/chapterhindi']
            : ['/chapter']
        );
      },
      error: () => {
        alert('❌ Invalid OTP. Please try again.');
        this.resetOtpInputs();
      }
    });
  }

  // ================= RESEND OTP =================
  resendOtp(): void {
    if (this.timeLeft > 0) return;

    this.authService.sendOtp({
      mobileNumber: this.mobileNumber,
      purpose: 'login'
    }).subscribe(() => {
      alert('OTP resent successfully!');
      this.errorMsg = '';
      this.resetOtpInputs();
      this.startTimer();
    });
  }

}
