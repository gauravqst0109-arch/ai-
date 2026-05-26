import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';

export interface Question {
  qid?: string;
  chapter: number;
  question_id: number;
  question: string;
  options: string[];
}

@Injectable({
  providedIn: 'root',
})
export class Assessment {

  //For Dev:

  //private quizApi = 'https://aicampuz.quicksekure.com/quiz';
  //private dotnetApi = 'https://aicampuzapi.quicksekure.com/api/Assessments';
  //private faceVerifyApi = 'https://aicampuzapi.quicksekure.com/api/Assessments/verify-user';

  //For Production:

  // private quizApi = 'https://aicampuz.quicksekure.com/quiz';
  // private dotnetApi = 'https://api.snappleai.in/api/Assessments';
  // private faceVerifyApi = 'https://api.snappleai.in/api/Assessments/verify-user';

  // For QST:

  private quizApi = 'https://aicampuz.quicksekure.com/quiz';
  private dotnetApi = 'http://aicampuzqstapi.snappleai.in/api/Assessments';
  private faceVerifyApi = 'http://aicampuzqstapi.snappleai.in/api/Assessments/verify-user';

  //For Dev

  //private finalExamApi = 'https://aicampuz.quicksekure.com/exam';
  //private finalExamSubmitApi = 'https://aicampuz.quicksekure.com/exam/submit';
  //private finalExamSaveApi = 'https://aicampuzapi.quicksekure.com/api/FinalAssessment/save';

  //For Production



  // private finalExamApi = 'https://aicampuz.quicksekure.com/exam';
  // private finalExamSubmitApi = 'https://aicampuz.quicksekure.com/exam/submit';
  // private finalExamSaveApi = 'https://api.snappleai.in/api/FinalAssessment/save';


  //For QST:
  
  private finalExamApi = 'https://aicampuz.quicksekure.com/exam';
  private finalExamSubmitApi = 'https://aicampuz.quicksekure.com/exam/submit';
  private finalExamSaveApi = 'http://aicampuzqstapi.snappleai.in/FinalAssessment/save';

  constructor(private http: HttpClient) { }

  getQuestions(
    count: number,
    lang: 'en' | 'hi',
    chapterId: number
  ): Observable<{ questions: Question[] }> {
    return this.http.get<{ questions: Question[] }>(
      `${this.quizApi}?num_questions=${count}&lang=${lang}&chapter=${chapterId}`
    );
  }

  submitAnswers(
    answers: Record<number, number>,
    lang: 'en' | 'hi',
    chapter: number
  ): Observable<any> { 
    return this.http.post(`${this.quizApi}/submit`, {
      answers,
      lang,
      chapter,
    });
  }

  saveAssessment(data: any): Observable<any> {
    return this.http.post(this.dotnetApi, data);
  }

  getLatestAssessmentByChapter(
    userId: number,
    chapterId: number
  ): Observable<any> {
    return this.http.get(
      `${this.dotnetApi}/user/${userId}/chapter/${chapterId}`
    );
  }

  verifyUser(payload: {
    userId: number;
    snapshotBase64: string;
  }): Observable<any> {
    return this.http.post(this.faceVerifyApi, payload);
  }

  fetchFinalExam(lang: 'en' | 'hi'): Observable<Question[]> {
    return this.http
      .get<{ total_questions: number; questions: Question[] }>(
        `${this.finalExamApi}?lang=${lang}`
      )
      .pipe(map(res => res.questions || []));
  }

  submitFinalExamAnswers(
    answers: Record<string, number>,
    lang: 'en' | 'hi'
  ): Observable<any> {
    return this.http.post(this.finalExamSubmitApi, {
      answers,
      lang,
    });
  }

  saveFinalExamResult(data: any): Observable<any> {
    return this.http.post(this.finalExamSaveApi, data);
  }
}
