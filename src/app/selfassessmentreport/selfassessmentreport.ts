import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Assessment } from '../services/assessment';
import { LanguageTrackerService } from '../langtrackservice/language-tracker-service';
import { Registrationservice } from '../regservice/registrationservice';

@Component({
  selector: 'app-selfassessmentreport',
  imports: [CommonModule],
  templateUrl: './selfassessmentreport.html',
  styleUrl: './selfassessmentreport.scss',
})
export class Selfassessmentreport {

  currentDateTime: Date = new Date();
  private intervalId: any;
  private routerSub!: Subscription;
  isEnglish = true;
  currentLanguage = 'English';
  fromPage: 'chapter' | 'chapterhindi' = 'chapter';

  chapterId: any;
  activeChapter: any = null;
  username = '';
  finalResult: 'Qualified' | 'Not eligible' = 'Not eligible';

  isRegistered: boolean = false;
  canAccessExam: boolean = false;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private assessmentService: Assessment,
    public regservice: Registrationservice,
    private languageTracker: LanguageTrackerService
  ) { }

  // 🔴 SAME ARRAY – NOT CHANGED
  chapters = [
    { id: 1, title: 'Structure of Indian Banking and Types of Banks', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 2, title: 'Various Deposit Schemes and Other Services', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 3, title: 'Account Opening, On-Boarding Process, KYC Mechanism and Operations', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 4, title: 'Grievance Redressal Mechanism in Banks and Integrated Ombudsman Scheme', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 5, title: 'Financial Inclusion – Banking for the Unbanked', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 6, title: 'Business Correspondent and Business Facilitator (BC/BF) Model – A Vehicle for Financial Inclusion', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 7, title: 'Risk Management in the BC/BF Model', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 8, title: 'PMJDY, PMJJBY, PMSBY and APY', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 9, title: 'Basic Technical Skills (Handling Micro ATMs, Biometric & Other Devices, Basic Connectivity Issues)', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 10, title: 'Digital Banking Products and structure', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 11, title: 'Communication and Financial Counselling', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' },
    { id: 12, title: 'HOW TO DEAL WITH DIFFERENT TYPES OF CUSTOMERS?', description: '', localVideoUrl: '', locked: false, score: 0, totalQuestions: 5, videoProgress: 0, attempted: false, percentage: '0%', result: 'Not Attempted' }
  ];

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.fromPage = params['from'] || 'chapter';

      const lang = params['lang'];
      this.isEnglish = lang !== 'hi';
    });

    this.isRegistered = localStorage.getItem('isRegistered') === 'true';
    this.canAccessExam = this.isRegistered;

    this.startTimer();
    this.loadAllChapterResults();      // ✅ NEW
    this.calculateFinalResult();       // ✅ NEW
    this.loadChapterResult();          // EXISTING

    const userIdStr = localStorage.getItem('userId');
    if (!userIdStr) {
      this.username = 'User';
      return;
    }

    const userId = Number(userIdStr);
    this.regservice.getUsernameByUserId(userId).subscribe({
      next: (res) => this.username = res.username,
      error: () => this.username = 'User'
    });

    this.routerSub = this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd && event.urlAfterRedirects.includes('/chapter')) {
        this.loadAllChapterResults();
        this.calculateFinalResult();
      }
    });
  }

  private startTimer(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      this.currentDateTime = new Date();
    }, 1000);
  }

  // ✅ LOAD ALL CHAPTER RESULTS
  loadAllChapterResults() {
    const userIdStr = localStorage.getItem('userId');

    if (!userIdStr) {
      alert('Please login to view your assessment report.');
      this.router.navigate(['/login']); // or OTP page
      return;
    }

    const userId = Number(userIdStr);

    this.chapters.forEach(ch => {
      this.assessmentService
        .getLatestAssessmentByChapter(userId, ch.id)
        .subscribe({
          next: (res) => {
            if (!res) {
              ch.attempted = false;
              ch.result = 'Not Attempted';
              return;
            }

            ch.score = res.marks;
            ch.totalQuestions = 5;
            ch.attempted = true;

            const percentage = Math.round((res.marks / 5) * 100);
            ch.percentage = percentage + '%';
            ch.result = res.marks >= 3 ? 'Qualified' : 'Disqualified';
          },
          error: () => {
            ch.attempted = false;
            ch.result = 'Not Attempted';
          }
        });
    });
  }

  // ✅ FINAL RESULT LOGIC (>=6 QUALIFIED)
  calculateFinalResult() {
    const qualifiedCount = this.chapters.filter(c => c.result === 'Qualified').length;
    this.finalResult = qualifiedCount >= 6 ? 'Qualified' : 'Not eligible';
  }

  // 🔴 YOUR EXISTING METHOD – NOT BROKEN
  loadChapterResult() {
    const chapterId =
      Number(this.route.snapshot.queryParamMap.get('chapterId')) ||
      Number(localStorage.getItem('lastAttemptChapterId')) || 1;

    this.chapterId = chapterId;
    this.activeChapter = this.chapters.find(ch => ch.id === chapterId) || null;
  }

  // ✅ RETRY PARTICULAR CHAPTER
  // retryChapter(chapterId: number) {
  //   let lang = this.languageTracker.getLastAttemptLang()
  //     || localStorage.getItem('lastAttemptLang')
  //     || 'en';

  //   this.router.navigate(['/assessment'], {
  //     queryParams: { chapterId, lang }
  //   });
  // }

  retryChapter(chapterId: number) {
    const lang =
      this.route.snapshot.queryParamMap.get('lang') ||
      localStorage.getItem('lastAttemptLang') ||
      'en';

    this.router.navigate(['/assessment'], {
      queryParams: { chapterId, lang }
    });
  }

  FinalExam() {
    if (this.finalResult === 'Not eligible') {
      alert('Please complete all chapter videos (100%) before registering for the final exam.');
      return;
    }
    this.router.navigate(['/finalexam']);
    queryParams: {
      lang: this.isEnglish ? 'en' : 'hi'
    }
  }
  backToChapters() {
    if (this.fromPage === 'chapterhindi') {
      this.router.navigate(['/chapterhindi']);
    } else {
      this.router.navigate(['/chapter']);
    }
  }
  onRegisterForExamClick() {
    if (!this.isRegistered) {
      alert('To access this feature, please register first!');
      return;
    }

    if (!this.areAllChaptersCompleted()) {
      alert('Please complete all chapter videos (100%) before registering for the final exam.');
      return;
    }

    this.goToFinalExam();
  }
  areAllChaptersCompleted(): boolean {
    for (let i = 1; i <= 12; i++) {
      const progress = Number(localStorage.getItem(`chapter_${i}_progress`)) || 0;
      if (progress < 100) {
        return false;
      }
    }
    return true;
  }
  goToFinalExam() {
    this.router.navigate(['/finalexam'], {
      queryParams: {
        lang: this.isEnglish ? 'en' : 'hi'
      }
    });
  }

}
