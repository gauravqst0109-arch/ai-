import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Chatservice {
  constructor(private http: HttpClient) { }

  GetAiAssistenceApiResponse(query: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept': 'application/json' });
    const params = { query };
    return this.http.get<any>(
      'https://aicampuz.quicksekure.com/Ask_Me?query=',
      { headers, params }
    );
  }
  SendVoiceQuery(audioBase64: string, lang: string): Observable<any> {
    return this.http.post<any>(
      `https://aicampuz.quicksekure.com/new_voice_ask_me`,
      { audio_base64: audioBase64 },
      {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
        params: { lang }
      }
    );

    // SendVoiceQuery(base64Audio: string, lang: string): Observable<any> {

    //   const url = `https://salty-beans-drive.loca.lt/new_voice_ask_me?lang=${lang}`;

    //   const headers = new HttpHeaders({
    //     'Content-Type': 'application/json',
    //     'Accept': 'application/json'
    //   });

    //   const body = {
    //     audio_base64: base64Audio
    //   };

    //   return this.http.post<any>(url, body, { headers });
    // }
  }
}
