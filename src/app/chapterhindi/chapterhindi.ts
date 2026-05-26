import { CommonModule } from '@angular/common';
import { Component, NgZone } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Assessment } from '../services/assessment';
import { Registrationservice } from '../regservice/registrationservice';
import { Location } from '@angular/common';
import { Videoprogress } from '../VideoProgress/videoprogress';

@Component({
  selector: 'app-chapterhindi',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chapterhindi.html',
  styleUrls: ['./chapterhindi.scss']
})
export class Chapterhindi {

  isEnglish = false;
  currentLanguage = 'हिन्दी';
  username = '';
  languageLabel = '';
  selectedFilter: 'all' | 'pending' | 'completed' = 'all';

  currentDateTime: Date = new Date();
  private intervalId: any;
  private routerSub!: Subscription;

  isRegistered: boolean = false;
  showRegisterNowButton: boolean = true;
  canAccessExamAndReport: boolean = false;
  showWelcomePopup: boolean = false;
  welcomeName: string = 'Guest';

  toggleLanguage() {
    if (this.router.url.includes('chapterhindi')) {
      this.router.navigate(['/chapter']);
    } else {
      this.router.navigate(['/chapterhindi']);
    }
  }

  ngAfterViewInit(): void {
    // DO NOTHING here
  }

  constructor(public router: Router,
    public regservice: Registrationservice,
    private location: Location,
    private videoProgressService: Videoprogress,
    private ngZone: NgZone,
    private assessmentservice: Assessment

  ) { }

  chapters = [
    {
      id: 1,
      title: 'अध्याय - 1',
      description: 'भारतीय बैंकिंग की संरचना और बैंकों के प्रकार',
      localVideoUrl: 'images/Chapter - 1 Summary _Hindi.mp4',
      thumbnail: 'images/chapter 1 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false,
      testLocked: true
    },
    {
      id: 2,
      title: 'अध्याय - 2',
      description: 'विभिन्न जमा योजनाएँ और अन्य सेवाएँ',
      localVideoUrl: 'images/Chapter - 2 Summary_Hindi.mp4',
      thumbnail: 'images/chapter 2 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 3,
      title: 'अध्याय - 3',
      description: 'खाता खोलना, ऑन-बोर्डिंग प्रक्रिया, केवाईसी (KYC) व्यवस्था और परिचालन',
      localVideoUrl: 'images/Chapter - 3 Summary_Hindi.mp4',
      thumbnail: 'images/chapter 3 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 4,
      title: 'अध्याय - 4',
      description: 'बैंकों में शिकायत निवारण व्यवस्था (Grievance Redressal Mechanism) और एकीकृत लोकपाल योजना (Integrated Ombudsman Scheme)',
      localVideoUrl: 'images/Chapter  - 4 Summary_Hindi.mp4',
      thumbnail: 'images/chapter 4 thumbnail hindi.png',
      llocked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 5,
      title: 'अध्याय - 5',
      description: 'वित्तीय समावेशन – बैंक रहित क्षेत्रों/लोगों के लिए बैंकिंग',
      localVideoUrl: 'images/Chapter - 5 Summary_Hindi.mp4',
      thumbnail: 'images/chapter 5 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 6,
      title: 'अध्याय - 6',
      description: 'बिजनेस कॉरेस्पोंडेंट/बिजनेस फैसिलिटेटर (BC/BF) मॉडल: वित्तीय समावेशन का माध्यम',
      localVideoUrl: 'images/Chapter - 6 Summary_Hindi.mp4',
      thumbnail: 'images/chapter 6 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 7,
      title: 'अध्याय - 7',
      description: ' जोखिम और धोखाधड़ी प्रबंधन',
      localVideoUrl: 'images/Chapter7_HindiVideo.mp4',
      thumbnail: 'images/chapter 7 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 8,
      title: 'अध्याय - 8',
      description: ' पीएमजेडीवाई (PMJDY), पीएमजेजेबीवाई (PMJJBY), पीएमएसबीवाई (PMSBY) और एपीवाई (APY)',
      localVideoUrl: 'images/Chapter8_HindiVideo.mp4',
      thumbnail: 'images/chapter 8 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 9,
      title: 'अध्याय - 9',
      description: 'मूलभूत तकनीकी कौशल (TECHNICAL SKILLS) (माइक्रो–एटीएम, बायोमेट्रिक्स और अन्य डिवाइसेस, कनेक्टिविटी की मूल समस्याओं को संभालना)',
      localVideoUrl: 'images/chapter9_HindiVideo.mp4',
      thumbnail: 'images/chapter 9 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 10,
      title: 'अध्याय - 10',
      description: 'डिजिटल बैंकिंग उत्पाद, बैंकों के प्रकार',
      localVideoUrl: 'images/Chapter10_HindiVideo.mp4',
      thumbnail: 'images/chapter 10 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 11,
      title: 'अध्याय - 11',
      description: 'संचार और वित्तीय परामर्श (वित्तीय साक्षरता और वित्तीय शिक्षा सहित)',
      localVideoUrl: 'images/Chapter11_HindiVideo.mp4',
      thumbnail: 'images/chapter 11 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    },
    {
      id: 12,
      title: 'अध्याय - 12',
      description: 'विभिन्न प्रकार के ग्राहकों को कैसे संभालें?',
      localVideoUrl: 'images/Chapter12_HindiVideo.mp4',
      thumbnail: 'images/chapter 12 thumbnail hindi.png',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false
    }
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

    const userIdStr = localStorage.getItem('userId');
    if (!userIdStr) {
      this.username = 'अतिथि';
      this.showWelcomeOnce();
    } else {
      const userId = Number(userIdStr);
      this.regservice.getUsernameByUserId(userId).subscribe({
        next: res => {
          this.username = res?.username || 'अतिथि';
          this.showWelcomeOnce();
        },
        error: () => {
          this.username = 'अतिथि';
          this.showWelcomeOnce();
        }
      });
    }
    const userId = Number(userIdStr);
    const registeredFlag = localStorage.getItem('isRegistered');

    this.isRegistered = registeredFlag === 'true';
    this.canAccessExamAndReport = this.isRegistered;
    this.showRegisterNowButton = !this.isRegistered;

    // Lock Take Self Test if not registered
    this.chapters.forEach(ch => {
      ch.testLocked = !this.isRegistered; // add `testLocked` property
    });

    const lang = localStorage.getItem('language');

    if (this.router.url.includes('chapterhindi')) {
      // On Hindi Page → Show Hindi Label
      this.languageLabel = 'भाषा हिन्दी';
      this.isEnglish = false;
    } else {
      // On English Page → Show English Label
      this.languageLabel = 'Language English';
      this.isEnglish = true;
    }

    this.routerSub = this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        if (event.urlAfterRedirects.includes('/chapterhindi')) {
          this.languageLabel = 'भाषा हिन्दी';
        } else {
          this.languageLabel = 'Language English';
        }
      }
    });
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
    this.router.navigate(['/login']);
  }

  private startTimer(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      this.currentDateTime = new Date();
    }, 1000);
  }

  private loadChapterProgress(): void {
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
      alert('जल्द आ रहा है');
      return;
    }
    this.router.navigate(['/chapterplayhindi'], {
      queryParams: {
        localVideo: chapter.localVideoUrl,
        chapterId: chapter.id,
        lang: 'hi'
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
      queryParams: { lang: 'hi' }
    });
  }
  goToselfassessmentreport() {

    const userIdStr = localStorage.getItem('userId');

    // 🔐 User must be logged in
    if (!userIdStr) {
      alert('रिपोर्ट देखने के लिए कृपया लॉगिन करें');
      return;
    }

    // 🚀 Let SelfAssessmentReport fetch everything from DB
    this.router.navigate(['/selfassessmentreport'], {
      queryParams: {
        lang: 'hi',
        from: 'chapterhindi'
      }
    });
  }

  playLecture(chapter: any, event: Event): void {
    event.stopPropagation();

    if (chapter.locked) {
      alert('Coming soon!');
      return;
    }
    this.openChapter(chapter); // reuse existing logic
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
        lang: 'hi'
      }
    });
  }

  onTakeTestClick(chapter: any, event: Event): void {
    event.stopPropagation();

    if (!this.isRegistered) {
      alert('कृपया पहले पंजीकरण करें, फिर मूल्यांकन करें।');
      return;
    }

    if (this.getVideoProgress(chapter) < 100) {
      alert('कृपया पहले पूरा वीडियो देखें, फिर मूल्यांकन करें।');
      return;
    }

    this.takeAssessment(chapter, event);
  }
  FinalExam() {
    this.router.navigate(['/finalexam'], {
      queryParams: {
        lang: this.isEnglish ? 'en' : 'hi'
      }
    });
  }

  areAllChaptersCompleted(): boolean {
    return this.chapters.every(ch => this.getVideoProgress(ch) === 100);
  }

  onRegisterForExamClickHindi() {

    // ❌ Not registered
    if (!this.isRegistered) {
      alert('कृपया पहले पंजीकरण करें!');
      return;
    }

    // ❌ Videos not fully completed
    if (!this.areAllChaptersCompleted()) {
      alert('कृपया परीक्षा के लिए पंजीकरण करने से पहले सभी अध्यायों के वीडियो 100% पूरे करें।');
      return;
    }
    // ✅ All good
    this.FinalExam();
  }

  get filteredChapters() {
    if (this.selectedFilter === 'completed') {
      return this.chapters.filter(ch => this.getVideoProgress(ch) === 100);
    }

    if (this.selectedFilter === 'pending') {
      return this.chapters.filter(ch => this.getVideoProgress(ch) < 100);
    }

    return this.chapters; // सभी
  }
  showRegisterAlert() {
    alert('इस सुविधा तक पहुँचने के लिए कृपया पहले पंजीकरण करें।');
  }
  private loadAssessmentResults(): void {

    const userIdStr = localStorage.getItem('userId');
    if (!userIdStr) return;

    const userId = Number(userIdStr);

    this.chapters.forEach(chapter => {

      // 🔹 1️⃣ Fetch from DB (works on all devices)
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
            // 🔹 2️⃣ Fallback (old behavior)
            // this.loadFromLocalStorageFallback(chapter);
          }
        });

    });
  }


}
