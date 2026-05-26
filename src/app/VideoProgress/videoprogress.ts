import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Videoprogress {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // ✅ SAVE progress (called while watching video)
  saveProgress(payload: {
    userId: number;
    chapterId: number;
    progressPercent: number;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/VideoProgress/save`,
      payload
    );
  }

  // ✅ GET progress for logged-in user
  getProgressByUser(userId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/VideoProgress/${userId}`
    );
  }
}
