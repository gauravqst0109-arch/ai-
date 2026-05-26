import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // ✅ SEND OTP (signup / login)
  sendOtp(payload: { mobileNumber: string; purpose: string }): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post(
      `${this.apiUrl}/auth/send-otp`,
      JSON.stringify(payload),
      { headers }
    );
  }
  // ✅ VERIFY OTP
  verifyOtp(payload: { mobileNumber: string; otp: string; purpose: string }): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post(
      `${this.apiUrl}/auth/verify-otp`,
      JSON.stringify(payload),
      { headers }
    );
  }

  // ✅ LOGIN AFTER OTP
  // loginWithOtp(payload: { mobileNumber: string }): Observable<any> {
  //   return this.http.post(`${this.apiUrl}/auth/login-with-otp`, payload);
  // }

  loginWithOtp(payload: { mobileNumber: string; otp: string; purpose: string }) {
    return this.http.post(`${this.apiUrl}/auth/login-with-otp`, payload);
  }

}
