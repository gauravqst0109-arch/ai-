import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Registrationservice } from '../regservice/registrationservice';
import { Subscription } from 'rxjs';
import { Assessment, Question } from '../services/assessment';
import { LanguageTrackerService } from '../langtrackservice/language-tracker-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-final-user-exam',
  imports: [CommonModule, FormsModule],
  templateUrl: './final-user-exam.html',
  styleUrl: './final-user-exam.scss',
})
export class FinalUserExam {

  questions: Question[] = [];
  selectedAnswers: Record<number, number> = {};
  feedback: Record<number, boolean> = {};
  score: number | null = null;

  finalExamQuestions: Question[] = [];
  finalSelectedAnswers: Record<string, number | null> = {};
  finalFeedback: Record<number, boolean> = {};
  finalScore: number | null = null;

  resultMessage = '';
  loading = false;
  errorMsg = '';
  private subs = new Subscription();
  currentDateTime: Date = new Date();
  private IntervalId: any;
  totalTime = 5 * 60;
  minutes = 5;
  seconds = 0;
  intervalId: any;
  chapterId: number = 0;
  lang: any;

  isVerified = false;
  verifying = true;
  cameraStream: MediaStream | null = null;
  username: string = 'User';

  constructor(
    private svc: Assessment,
    public router: Router,
    private route: ActivatedRoute,
    private languageTracker: LanguageTrackerService,
    public regservice: Registrationservice
  ) { }

  ngOnInit() {
    this.chapterId =
      Number(this.route.snapshot.paramMap.get('chapterId')) ||
      Number(this.route.snapshot.queryParamMap.get('chapterId')) || 1;

    const userIdStr = localStorage.getItem('userId');
    if (!userIdStr) {
      this.username = 'User';
      return;
    }
    const userId = Number(userIdStr);

    this.regservice.getUsernameByUserId(userId).subscribe({
      next: (res) => (this.username = res.username),
      error: () => (this.username = 'User'),
    });

    this.lang = this.route.snapshot.queryParamMap.get('lang') || 'en';
    let langParam = this.route.snapshot.queryParamMap.get('lang');
    if (langParam === 'en' || langParam === 'hi') {
      this.lang = langParam;
      localStorage.setItem('lastAttemptLang', this.lang);
    } else {
      this.lang = localStorage.getItem('lastAttemptLang') || 'en';
    }
    this.openCameraAndVerify();
    this.IntervalId = setInterval(() => {
      this.currentDateTime = new Date();
    }, 1000);
  }

  async openCameraAndVerify() {
    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      const video = document.getElementById('verifyVideo') as HTMLVideoElement;
      if (video) video.srcObject = this.cameraStream;
      await video.play();

      setTimeout(() => {
        const snapshot = this.captureSnapshot();
        if (snapshot) this.verifyUser(snapshot);
      }, 2000);
    } catch (err) {
      alert('Camera access is mandatory for assessment.');
      this.redirectBack();
    }
  }

  verifyUser(snapshotBase64: string) {
    const userIdStr = localStorage.getItem('userId');
    if (!userIdStr) return this.redirectBack();
    const userId = Number(userIdStr);

    this.svc.verifyUser({ userId, snapshotBase64 }).subscribe({
      next: (res: any) => {
        if (res?.verified) {
          this.isVerified = true;
          this.verifying = false;

          this.fetchFinalExam();
        } else {
          alert(res?.message || 'Face verification failed.');
          this.redirectBack();
        }
      },
      error: () => {
        alert('Verification error.');
        this.redirectBack();
      },
    });
  }

  captureSnapshot(): string | null {
    const video = document.getElementById('verifyVideo') as HTMLVideoElement;
    if (!video) return null;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg').split(',')[1];
  }

  stopCamera() {
    if (this.cameraStream) this.cameraStream.getTracks().forEach((t) => t.stop());
    this.cameraStream = null;
  }

  redirectBack() {
    this.stopCamera();
    this.router.navigate([this.lang === 'hi' ? '/chapterhindi' : '/chapter']);
  }

  startAssessment() {
    this.stopCamera();
    this.fetchQuestions(5);
    this.startTimer();
  }

  fetchQuestions(count: number) {
    this.loading = true;
    this.errorMsg = '';
    const sub = this.svc.getQuestions(count, this.lang, this.chapterId).subscribe({
      next: (res) => {
        this.questions = res.questions || [];
        this.selectedAnswers = {};
        this.questions.forEach((q) => (this.selectedAnswers[q.question_id] = -1));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to load questions.';
      },
    });
    this.subs.add(sub);
  }

  submitAnswers() {
    this.loading = true;
    const answersPayload = { ...this.selectedAnswers };

    const sub = this.svc.submitAnswers(answersPayload, this.lang, this.chapterId).subscribe({
      next: (res) => {
        this.loading = false;
        this.score = res.score ?? 0;
        this.feedback = {};
        res.results?.forEach((r: any) => (this.feedback[r.question_id] = r.is_correct));
        clearInterval(this.intervalId);

        const userIdStr = localStorage.getItem('userId');
        const userId = userIdStr ? Number(userIdStr) : 1;

        const score = this.score ?? 0;
        const totalQuestions = this.questions.length;

        const assessmentData = {
          userId: userId,
          chapterId: this.chapterId,
          marks: this.score,
          total: this.questions.length,
          percentage: totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0,
          remarks: '',
          status: score >= Math.ceil(totalQuestions / 2) ? 'Pass' : 'Fail', answers: answersPayload
        };

        this.svc.saveAssessment(assessmentData).subscribe({
          next: () => console.log('Assessment saved successfully'),
          error: () => console.error('Failed to save assessment')
        });
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to submit answers.';
      },
    });
    this.subs.add(sub);
  }
  /** ======================
  *  FINAL EXAM METHODS
  *  ====================== */
  fetchFinalExam() {
    this.loading = true;
    this.questions = [];

    const sub = this.svc.fetchFinalExam(this.lang).subscribe({
      next: (questions: Question[]) => {

        this.finalExamQuestions = questions.map(q => ({
          question_id: q.question_id,
          chapter: q.chapter,
          question: q.question,
          options: [...q.options]
        }));

        // ⭐ SAFE INITIALIZATION
        this.finalExamQuestions.forEach(q => {

          const key = this.getQuestionKey(q);

          if (!(key in this.finalSelectedAnswers)) {
            this.finalSelectedAnswers[key] = null;
          }

        });

        this.loading = false;

        this.totalTime = 60 * 60;
        this.startTimer();
      },

      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to fetch final exam questions.';
      }
    });

    this.subs.add(sub);
  }

  submitFinalExam() {

    this.loading = true;
    const answersPayload: Record<string, number> = {};

    this.finalExamQuestions.forEach(q => {

      const selectedOption = this.finalSelectedAnswers[this.getQuestionKey(q)];

      if (selectedOption !== null && selectedOption !== undefined) {

        const key = `${q.chapter}::${q.question_id}`;
        answersPayload[key] = Number(selectedOption);

      }
    });

    if (Object.keys(answersPayload).length === 0) {
      this.loading = false;
      this.errorMsg = 'Please answer at least one question.';
      return;
    }

    this.svc.submitFinalExamAnswers(answersPayload, this.lang).subscribe({
      next: (res: any) => {

        this.finalScore = res.score ?? 0;

        this.finalFeedback = {};
        res.results?.forEach((r: any) => {
          this.finalFeedback[r.question_id] = r.is_correct;
        });

        const passingScore = 30;
        const userIdStr = localStorage.getItem('userId');

        const saveData = {
          userId: userIdStr ? Number(userIdStr) : 1,
          marks: this.finalScore ?? 0,
          total: this.finalExamQuestions.length,
          percentage: Math.round(((this.finalScore ?? 0) / this.finalExamQuestions.length) * 100),
          status: (this.finalScore ?? 0) >= passingScore ? 'Pass' : 'Fail',
          answers: answersPayload
        };

        this.svc.saveFinalExamResult(saveData).subscribe({
          next: () => {
            this.router.navigate(
              [(this.finalScore ?? 0) >= passingScore ? '/pass' : '/fail'],
              {
                queryParams: {
                  score: this.finalScore,
                  total: this.finalExamQuestions.length,
                  lang: this.lang
                }
              }
            );
            this.loading = false;
          },
          error: () => {
            this.loading = false;
            this.errorMsg = 'Failed to save final exam result.';
          }
        });

      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to submit final exam.';
      }
    });
  }
  /** ======================
   *  TIMER
   *  ====================== */
  startTimer() {
    this.updateTimerDisplay();
    this.intervalId = setInterval(() => {
      if (this.totalTime > 0) {
        this.totalTime--;
        this.updateTimerDisplay();
      } else {
        clearInterval(this.intervalId);
        if (this.questions.length > 0) this.submitAnswers();
        else if (this.finalExamQuestions.length > 0) this.submitFinalExam();
      }
    }, 1000);
  }

  updateTimerDisplay() {
    this.minutes = Math.floor(this.totalTime / 60);
    this.seconds = this.totalTime % 60;
  }

  trackByQuest(index: number, q: Question) {
    return q.question_id;
  }

  goBack() {
    this.router.navigate([this.lang === 'hi' ? '/chapterhindi' : '/chapter']);
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
    clearInterval(this.intervalId);
    this.stopCamera();
  }

  selectAnswer(question: any, option: any) {
    question.selectedAnswer = option;
  }
  getQuestionKey(q: Question): string {
    return `${q.chapter}_${q.question_id}`;
  }


}
