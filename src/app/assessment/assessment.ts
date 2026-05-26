import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Assessment as AssessmentService, Question } from '../services/assessment';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { LanguageTrackerService } from '../langtrackservice/language-tracker-service';
import { Registrationservice } from '../regservice/registrationservice';

type LangType = 'en' | 'hi';

@Component({
  selector: 'app-assessment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assessment.html',
  styleUrls: ['./assessment.scss']
})
export class Assessment {

  questions: Question[] = [];
  selectedAnswers: Record<number, number> = {};
  feedback: Record<number, boolean> = {};
  score: number | null = null;  // ✅ use null initially
  resultMessage = '';
  loading = false;
  errorMsg = '';

  currentDateTime = new Date();
  totalTime = 5 * 60;
  minutes = 5;
  seconds = 0;
  intervalId: any;

  chapterId: number = 0;
  lang: LangType = 'en';
  username = 'User';

  isVerified = false;
  cameraStream: MediaStream | null = null;

  currentIndex = 0;
  private subs = new Subscription();

  // 🔐 TAB SWITCH CONTROL
  private tabWarningCount = 0;
  private maxWarnings = 1;
  private examActive = false;
  private pendingWarning = false;

  headerText = {
    en: {
      title: 'IIBF BC Training',
      chapter: 'Chapter',
      section: 'Section',
      topic: 'Topic - BC Training Assessment',
      faceVerifyTitle: 'Face Verification Required',
      faceVerifyDesc: 'Please look at the camera to continue your assessment',
      previous: 'Previous',
      next: 'Next',
      submit: 'Submit',
      completed: 'Completed',
      active: 'Active',
      notVisited: 'Not Visited Yet',
      skipped: 'Skipped',
      camera: 'Camera'
    },
    hi: {
      title: 'IIBF बीसी प्रशिक्षण',
      chapter: 'अध्याय',
      section: 'खंड',
      topic: 'विषय - बीसी प्रशिक्षण मूल्यांकन',
      faceVerifyTitle: 'चेहरा सत्यापन आवश्यक',
      faceVerifyDesc: 'मूल्यांकन जारी रखने के लिए कृपया कैमरे की ओर देखें',
      previous: 'पिछला',
      next: 'अगला',
      submit: 'जमा करें',
      completed: 'पूर्ण',
      active: 'सक्रिय',
      notVisited: 'अभी नहीं देखा गया',
      skipped: 'छोड़ा गया',
      camera: 'कैमरा'
    }
  };
  constructor(
    private svc: AssessmentService,
    public router: Router,
    private route: ActivatedRoute,
    private languageTracker: LanguageTrackerService,
    private regservice: Registrationservice
  ) { }

  ngOnInit() {
    this.chapterId =
      Number(this.route.snapshot.paramMap.get('chapterId')) ||
      Number(this.route.snapshot.queryParamMap.get('chapterId')) ||
      1;
    const userId = Number(localStorage.getItem('userId'));
    if (userId) {
      this.regservice.getUsernameByUserId(userId).subscribe({
        next: res => this.username = res.username,
        error: () => this.username = 'User'
      });
    }

    const langParam = this.route.snapshot.queryParamMap.get('lang');
    if (langParam === 'en' || langParam === 'hi') {
      this.lang = langParam;
      localStorage.setItem('lastAttemptLang', this.lang);
    }

    this.openCameraAndVerify();

    setInterval(() => this.currentDateTime = new Date(), 1000);
  }

  async openCameraAndVerify() {
    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
      const video = document.getElementById('verifyVideo') as HTMLVideoElement;
      if (video) {
        video.srcObject = this.cameraStream;
        await video.play();
      }
      setTimeout(() => this.verifyUser(this.captureSnapshot()!), 2000);
    } catch {
      alert('Camera is mandatory.');
      this.goBack();
    }
  }

  captureSnapshot(): string {
    const video = document.getElementById('verifyVideo') as HTMLVideoElement;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    return canvas.toDataURL('image/jpeg').split(',')[1];
  }

  verifyUser(snapshotBase64: string) {
    const userId = Number(localStorage.getItem('userId'));
    this.svc.verifyUser({ userId, snapshotBase64 }).subscribe({
      next: res => {
        if (res?.verified) {
          this.isVerified = true;
          this.stopCamera();
          this.fetchQuestions(5);
          this.startTimer();

          this.examActive = true;
          this.initTabSwitchProtection();
          this.initMobileProtection();
        } else {
          alert('Face verification failed');
          this.goBack();
        }
      },
      error: () => this.goBack()
    });
  }

  stopCamera() {
    this.cameraStream?.getTracks().forEach(t => t.stop());
  }

  initTabSwitchProtection() {
    document.addEventListener('visibilitychange', () => {
      if (!this.examActive) return;

      // TAB LEFT
      if (document.hidden) {
        this.pendingWarning = true;
        return;
      }

      // TAB RETURNED
      if (!document.hidden && this.pendingWarning) {
        this.pendingWarning = false;
        this.handleTabViolation();
      }
    });
  }

  initMobileProtection() {
    // Mobile app switch / browser minimize
    window.addEventListener('pagehide', () => {
      if (this.examActive) {
        this.pendingWarning = true;
      }
    });

    // App switch / notification / multitask
    window.addEventListener('blur', () => {
      if (this.examActive) {
        this.pendingWarning = true;
      }
    });
  }

  handleTabViolation() {
    this.tabWarningCount++;

    // 🟡 FIRST WARNING
    if (this.tabWarningCount <= this.maxWarnings) {
      const stay = confirm(
        '⚠️ Warning!\n\nYou switched tabs or minimized the browser.\nThis is not allowed during assessment.\n\nPress CANCEL to stay on the test.\nPress OK to leave.'
      );

      if (!stay) {
        // user pressed CANCEL → stay
        return;
      }
    }

    // 🔴 SECOND VIOLATION → FORCE EXIT
    this.forceExitAssessment();
  }

  forceExitAssessment() {
    this.examActive = false;

    clearInterval(this.intervalId);
    this.stopCamera();

    alert('❌ Assessment terminated due to tab switching.');

    this.router.navigate([
      this.lang === 'hi' ? '/chapterhindi' : '/chapter'
    ]);
  }

  fetchQuestions(count: number) {
    this.loading = true;
    const sub = this.svc.getQuestions(count, this.lang, this.chapterId).subscribe({
      next: res => {
        this.questions = res.questions || [];
        this.questions.forEach(q => this.selectedAnswers[q.question_id] = -1);
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load questions';
        this.loading = false;
      }
    });
    this.subs.add(sub);
  }
  submitAnswers() {
    this.examActive = false;
    if (this.loading || this.score !== null) return;

    this.loading = true;
    const answersPayload = { ...this.selectedAnswers };

    this.svc.submitAnswers(answersPayload, this.lang, this.chapterId).subscribe({
      next: (res) => {
        this.loading = false;

        const score = res.score ?? 0;
        const totalQuestions = this.questions.length;
        this.score = score;

        clearInterval(this.intervalId);

        const userId = Number(localStorage.getItem('userId'));

        // ✅ SAVE SCORE TO .NET API (DB)
        this.svc.saveAssessment({
          userId,
          chapterId: this.chapterId,
          marks: score
        }).subscribe({
          next: () => {
            const passThreshold = 3;
            const targetRoute = score >= passThreshold ? '/pass' : '/fail';

            this.router.navigate([targetRoute], {
              queryParams: {
                score,
                total: totalQuestions,
                chapterId: this.chapterId,
                lang: this.lang
              }
            });
          },
          error: () => {
            alert('Failed to save assessment result');
          }
        });
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to submit answers.';
      }
    });
  }

  startTimer() {
    this.intervalId = setInterval(() => {
      if (--this.totalTime >= 0) {
        this.minutes = Math.floor(this.totalTime / 60);
        this.seconds = this.totalTime % 60;
      } else {
        clearInterval(this.intervalId);
        this.submitAnswers();
      }
    }, 1000);
  }

  goBack() {
    this.router.navigate([this.lang === 'hi' ? '/chapterhindi' : '/chapter']);
  }
  getQuestionStatus(index: number): 'active' | 'completed' | 'skipped' | 'not-visited' {
    if (index === this.currentIndex) return 'active';
    const ans = this.selectedAnswers[this.questions[index]?.question_id];
    if (ans === -1) return 'not-visited';
    if (ans >= 0) return 'completed';
    return 'skipped';
  }

  // Update nextQuestion to skip marking unselected questions as skipped
  nextQuestion() {
    if (this.currentIndex < this.questions.length - 1) {
      const qId = this.questions[this.currentIndex].question_id;

      // mark as skipped if not answered, except last question
      if (this.selectedAnswers[qId] === -1) {
        this.selectedAnswers[qId] = -2; // -2 = skipped
      }

      this.currentIndex++;
    }
  }

  prevQuestion() {
    if (this.currentIndex > 0) this.currentIndex--;
  }

  selectAnswer(qId: number, optIndex: number) {
    this.selectedAnswers[qId] = optIndex;
  }
  get canSubmit(): boolean {
    const lastQId = this.questions[this.questions.length - 1]?.question_id;
    return lastQId !== undefined && this.selectedAnswers[lastQId] >= 0;
  }

  ngOnDestroy() {
    this.examActive = false;
  }

}
