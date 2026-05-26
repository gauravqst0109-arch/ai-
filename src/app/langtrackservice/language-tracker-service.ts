import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LanguageTrackerService {
  private lastAttemptLang: string = 'en';

  setLastAttemptLang(lang: string) {
    this.lastAttemptLang = lang;
  }

  getLastAttemptLang(): string {
    return this.lastAttemptLang;
  }
  
}
