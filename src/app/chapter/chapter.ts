import { CommonModule } from '@angular/common';
import { Component, NgZone } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Assessment } from '../services/assessment';
import { Registrationservice } from '../regservice/registrationservice';
import { AfterViewInit } from '@angular/core';
import { Location } from '@angular/common';
import { Videoprogress } from '../VideoProgress/videoprogress';

@Component({
  selector: 'app-chapter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chapter.html',
  styleUrls: ['./chapter.scss']
})
export class ChapterComponent implements AfterViewInit {

  isEnglish = true;
  currentLanguage = 'English';
  username = '';
  languageLabel = '';
  selectedFilter: 'all' | 'pending' | 'completed' = 'all';

  isRegistered: boolean = false;
  showRegisterNowButton: boolean = true;
  canAccessExamAndReport: boolean = false;

  currentDateTime: Date = new Date();
  private intervalId: any;
  private routerSub!: Subscription;

  showWelcomePopup: boolean = false;
  welcomeName: string = 'Guest';

  toggleLanguage() {
    if (this.router.url.includes('chapterhindi')) {
      this.router.navigate(['/chapter']);
    } else {
      this.router.navigate(['/chapterhindi']);
    }
  }
  constructor(public router: Router,
    public regservice: Registrationservice,
    private location: Location,
    private videoProgressService: Videoprogress,
    private ngZone: NgZone,
    private assessmentservice: Assessment
  ) { }

  ngAfterViewInit(): void {
    // DO NOTHING here
  }

  chapters = [
    {
      id: 1,
      title: 'Chapter - 1',
      description: 'KYC Training Module | Swift KYC Portal & CenterFirst Portal – Onboarding & Verification Process',
      localVideoUrl: 'images/Chapter1QST.mp4',
      thumbnail: 'images/Chapter1_KYC_Thumbnail.jpg',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false,
      testLocked: true
    },
    {
      id: 2,
      title: 'Chapter - 2',
      description: ' Help Desk Training Module | Swift Backend Portal Operations, Transaction Support & Helpdesk Fundamentals',
      localVideoUrl: 'images/Chapter2QST.mp4',
      thumbnail: 'images/Chapter2_HelpDesk_Thumbnail.jpg',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false,
      testLocked: true
    },
    {
      id: 3,
      title: 'Chapter - 3',
      description: 'AEPS, M-ATM & M-POS Training Module | Aadhaar Banking, Micro ATM & Mobile POS – Complete Process Overview',
      localVideoUrl: 'images/Chapter3QST.mp4',
      thumbnail: 'images/Chapter3_AEPS_Thumbnail.jpg',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false,
      testLocked: true
    },
    {
      id: 4,
      title: 'Chapter - 4',
      description: 'Back Dated Cash-In Process Training | Step-by-Step Guide for Maker & Checker – Swift Money Portal',
      localVideoUrl: 'images/Chapter4QST.mp4',
      thumbnail: 'images/Chapter4_BackDated_Thumbnail.jpg',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false,
      testLocked: true
    },
    {
      id: 5,
      title: 'Chapter - 5',
      description: 'Cash-In Process Training Module | Login, Maker & Checker SOP – Complete Step-by-Step Guide',
      localVideoUrl: 'images/Chapter5QST.mp4',
      thumbnail: 'images/Chapter5_CashIN_Thumbnail.jpg',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false,
      testLocked: true
    },
    // {
    //   id: 6,
    //   title: 'Chapter - 6',
    //   description: 'Business Correspondent and Business Facilitator (BC/BF) Model – A Vehicle for Financial Inclusion',
    //   localVideoUrl: 'images/Chapter6_EnglishVideo.mp4',
    //   thumbnail: 'images/chapter 6 thumbnail.png',
    //   locked: false,
    //   score: 0,
    //   totalQuestions: 5,
    //   videoProgress: 0,
    //   attempted: false,
    //   testLocked: true
    // },
    // {
    //   id: 7,
    //   title: 'Chapter - 7',
    //   description: 'Risk Management in the BC/BF Model',
    //   localVideoUrl: 'images/chapter7_EnglishVideo.mp4',
    //   thumbnail: 'images/chapter 7 thumbnail.png',
    //   locked: false,
    //   score: 0,
    //   totalQuestions: 5,
    //   videoProgress: 0,
    //   attempted: false,
    //   testLocked: true
    // },
    // {
    //   id: 8,
    //   title: 'Chapter - 8',
    //   description: 'PMJDY, PMJJBY, PMSBY and APY',
    //   localVideoUrl: 'images/Chapter8_EnglishVideo.mp4',
    //   thumbnail: 'images/chapter 8 thumbnail.png',
    //   locked: false,
    //   score: 0,
    //   totalQuestions: 5,
    //   videoProgress: 0,
    //   attempted: false,
    //   testLocked: true
    // },
    // {
    //   id: 9,
    //   title: 'Chapter - 9',
    //   description: 'Basic Technical Skills (Handling Micro ATMs, Biometric & Other Devices, Basic Connectivity Issues)',
    //   localVideoUrl: 'images/Chapter9_EnglishVideo.mp4',
    //   thumbnail: 'images/chapter 9 thumbnail.png',
    //   locked: false,
    //   score: 0,
    //   totalQuestions: 5,
    //   videoProgress: 0,
    //   attempted: false,
    //   testLocked: true
    // },
    // {
    //   id: 10,
    //   title: 'Chapter - 10',
    //   description: 'Digital Banking Products and structure',
    //   localVideoUrl: 'images/Chapter10_EnglishVideo.mp4',
    //   thumbnail: 'images/chapter 10 thumbnail.png',
    //   locked: false,
    //   score: 0,
    //   totalQuestions: 5,
    //   videoProgress: 0,
    //   attempted: false,
    //   testLocked: true
    // },
    // {
    //   id: 11,
    //   title: 'Chapter - 11',
    //   description: 'Communication and Financial Counselling',
    //   localVideoUrl: 'images/Chapter11_EnglishVideo.mp4',
    //   thumbnail: 'images/chapter 11 thumbnail.png',
    //   locked: false,
    //   score: 0,
    //   totalQuestions: 5,
    //   videoProgress: 0,
    //   attempted: false,
    //   testLocked: true
    // },
    // {
    //   id: 12,
    //   title: 'Chapter - 12',
    //   description: 'How to Deal With Different Types of Customers?',
    //   localVideoUrl: 'images/Chapter12_EnglishVideo.mp4',
    //   thumbnail: 'images/chapter 12 thumbnail.png',
    //   locked: false,
    //   score: 0,
    //   totalQuestions: 5,
    //   videoProgress: 0,
    //   attempted: false,
    //   testLocked: true
    // }
  ];

  private disableBackButton() {
    history.pushState(null, '', location.href);

    window.onpopstate = () => {
      // Clear session to avoid OTP page
      sessionStorage.clear();
      localStorage.clear();

      // Navigate directly to login
      this.router.navigate(['/login'], { replaceUrl: true });
    };
  }

  ngOnInit(): void {
    this.disableBackButton();
    this.startTimer();
    this.loadChapterProgress();
    this.loadAssessmentResults();

    // Registration flags
    this.isRegistered = localStorage.getItem('isRegistered') === 'true';
    this.canAccessExamAndReport = this.isRegistered;
    this.showRegisterNowButton = !this.isRegistered;

    this.chapters.forEach(ch => {
      ch.testLocked = !this.isRegistered;
    });

    // Language
    this.isEnglish = !this.router.url.includes('chapterhindi');
    this.languageLabel = this.isEnglish ? 'Language English' : 'भाषा हिन्दी';

    this.routerSub = this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.isEnglish = !event.urlAfterRedirects.includes('chapterhindi');
        this.languageLabel = this.isEnglish ? 'Language English' : 'भाषा हिन्दी';
      }
    });
    const userIdStr = localStorage.getItem('userId');

    if (!userIdStr) {
      this.username = 'Guest';
      this.showWelcomeOnce();
    } else {
      const userId = Number(userIdStr);
      this.regservice.getUsernameByUserId(userId).subscribe({
        next: res => {
          this.username = res?.username || 'Guest';
          this.showWelcomeOnce();
        },
        error: () => {
          this.username = 'Guest';
          this.showWelcomeOnce();
        }
      });
    }
  }

  private showWelcomeOnce() {
    const closed = sessionStorage.getItem('welcome_popup_closed');
    if (!closed) {
      this.welcomeName = this.username || 'Guest';
      this.showWelcomePopup = true;
    }
  }

  closeWelcomePopup() {
    this.showWelcomePopup = false;
    sessionStorage.setItem('welcome_popup_closed', 'true');
  }

  logout() {
    sessionStorage.removeItem('welcome_popup_closed');
    localStorage.clear();
    //window.onpopstate = null;
    this.router.navigate(['/login']);
  }

  playLecture(chapter: any, event: Event): void {
    event.stopPropagation();
    // Play is always allowed
    this.router.navigate(['/chapterplay'], {
      queryParams: {
        localVideo: chapter.localVideoUrl || '',
        chapterId: chapter.id,
        lang: this.isEnglish ? 'en' : 'hi'
      }
    });
  }

  takeAssessment(chapter: any, event: Event): void {
    event.stopPropagation();
    if (chapter.locked) {
      alert('Coming soon!');
      return;
    }
    this.router.navigate(['/assessment'], {
      queryParams: {
        chapterId: chapter.id,
        lang: 'en'
      }
    });
  }

  onTakeTestClick(chapter: any, event: Event): void {
    event.stopPropagation();

    if (!this.isRegistered) {
      alert('You must register first to take the self test!');
      return;
    }

    if (this.getVideoProgress(chapter) < 100) {
      alert('Please complete the video first to unlock the Take Self Test!');
      return;
    }
    this.router.navigate(['/assessment'], {
      queryParams: {
        chapterId: chapter.id,
        lang: this.isEnglish ? 'en' : 'hi'
      }
    });
  }

  private startTimer(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      this.currentDateTime = new Date();
    }, 1000);
  }

  private loadChapterProgress(): void {
    // ✅ FIRST: Load localStorage progress for ALL users
    this.chapters.forEach(chapter => {

      const localProgress =
        localStorage.getItem(`chapter_${chapter.id}_progress`);

      if (localProgress) {
        chapter.videoProgress = Number(localProgress);
      }
    });
    
    const isRegistered = localStorage.getItem('isRegistered');
    const userIdStr = localStorage.getItem('userId'); // after login
    if (!userIdStr) return;

    const userId = Number(userIdStr);

    this.videoProgressService.getProgressByUser(userId).subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          data.forEach(p => {
            const chapter = this.chapters.find(c => c.id === p.chapterId);
            if (chapter) {
              chapter.videoProgress = p.progressPercent;
            }
          });
        });
      },
      error: (err) => console.error('Failed to load progress', err)
    });
  }

  openChapter(chapter: any): void {
    if (chapter.locked) {
      alert('Coming soon!');
      return;
    }
    this.router.navigate(['/chapterplay'], {
      queryParams: {
        localVideo: chapter.localVideoUrl || '',
        chapterId: chapter.id,
        lang: 'en'
      }
    });
  }

  ngOnDestroy(): void {
    if (this.routerSub) this.routerSub.unsubscribe();
    if (this.intervalId) clearInterval(this.intervalId);
  }

  getVideoProgress(chapter: any): number {
    return chapter.videoProgress ? chapter.videoProgress : 0;
  }
  goToPayment() {
    this.router.navigate(['/payment'], {
      queryParams: { lang: 'en' }
    });
  }

  private loadAssessmentResults(): void {

    const userIdStr = localStorage.getItem('userId');
    if (!userIdStr) return;

    const userId = Number(userIdStr);

    this.chapters.forEach(chapter => {

      // 🔹 1️⃣ TRY DB FIRST (WORKS EVERYWHERE)
      this.assessmentservice
        .getLatestAssessmentByChapter(userId, chapter.id)
        .subscribe({
          next: (res) => {
            if (res) {
              chapter.score = res.marks;
              chapter.totalQuestions = 5;
              chapter.attempted = true;
            }

          },
          error: () => {
            // 🔹 2️⃣ FALLBACK (OLD BEHAVIOR)
            // this.loadFromLocalStorageFallback(chapter);
          }
        });

    });
  }

  goToselfassessmentreport() {
    const userIdStr = localStorage.getItem('userId');

    if (!userIdStr) {
      alert('Please login to view your assessment report.');
      this.router.navigate(['/login']);
      return;
    }
    // 🚀 No chapter detection needed anymore
    this.router.navigate(['/selfassessmentreport']);
  }

  get filteredChapters() {
    if (this.selectedFilter === 'completed') {
      return this.chapters.filter(ch => this.getVideoProgress(ch) === 100);
    }

    if (this.selectedFilter === 'pending') {
      return this.chapters.filter(ch => this.getVideoProgress(ch) < 100);
    }

    return this.chapters; // all
  }

  areAllChaptersCompleted(): boolean {
    return this.chapters.every(ch => this.getVideoProgress(ch) === 100);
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
    this.FinalExam();
  }

  FinalExam() {
    this.router.navigate(['/finalexam'], {
      queryParams: {
        lang: this.isEnglish ? 'en' : 'hi'
      }
    });
  }
  showRegisterAlert() {
    alert('To access this feature, please register first!');
  }
}
