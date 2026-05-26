import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LanguageTrackerService } from '../langtrackservice/language-tracker-service';
import { Registrationservice } from '../regservice/registrationservice';

@Component({
  selector: 'app-selfreportfail',
  imports: [CommonModule],
  templateUrl: './selfreportfail.html',
  styleUrl: './selfreportfail.scss',
})

export class Selfreportfail {

  currentDateTime: Date = new Date();
  private intervalId: any;
  private routerSub!: Subscription;
  chapterId: any;
  username = '';

  constructor(public router: Router,
    private route: ActivatedRoute,
    public regservice: Registrationservice,
    private languageTracker: LanguageTrackerService) { }

  chapters = [
    {
      id: 1,
      title: 'Chapter - 1',
      description: 'Structure of Indian Banking and Types of Banks',
      localVideoUrl: 'images/English_video.mp4',
      locked: false,
      score: 0,
      totalQuestions: 5,
      videoProgress: 0,
      attempted: false,
      percentage: 0,
      result: ''
    },
    {
      id: 2,
      title: 'Chapter - 2',
      description: 'Various Deposit Schemes and Other Services',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 3,
      title: 'Chapter - 3',
      description: 'Account Opening, On-Boarding Process, KYC Mechanism and Operations',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 4,
      title: 'Chapter - 4',
      description: 'Grievance Redressal Mechanism in Banks and Integrated Ombudsman Scheme',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 5,
      title: 'Chapter - 5',
      description: 'Financial Inclusion – Banking for the Unbanked',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 6,
      title: 'Chapter - 6',
      description: 'Business Correspondent and Business Facilitator (BC/BF) Model – A Vehicle for Financial Inclusion',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 7,
      title: 'Chapter - 7',
      description: 'Risk Management in the BC/BF Model',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 8,
      title: 'Chapter - 8',
      description: 'PMJDY, PMJJBY, PMSBY and APY',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 9,
      title: 'Chapter - 9',
      description: 'Basic Technical Skills (Handling Micro ATMs, Biometric & Other Devices, Basic Connectivity Issues)',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 10,
      title: 'Chapter - 10',
      description: 'Digital Banking Products',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 11,
      title: 'Chapter - 11',
      description: 'Communication and Financial Counselling',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    },
    {
      id: 12,
      title: 'Chapter - 12',
      description: 'HOW TO DEAL WITH DIFFERENT TYPES OF CUSTOMERS?',
      locked: true,
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      result: '',
      attempted: false,
      videoProgress: 0
    }
  ];

  ngOnInit(): void {
    this.startTimer();
    this.loadChapterProgress();
    const userIdStr = localStorage.getItem('userId');

    if (!userIdStr) {
      this.username = 'User';
      return;
    }

    const userId = Number(userIdStr);

    this.regservice.getUsernameByUserId(userId).subscribe({
      next: (res) => {
        this.username = res.username;
      },
      error: () => {
        this.username = 'User';
      }
    });

    this.route.queryParams.subscribe(params => {
      this.chapterId = params['chapterId'] || 1;
      const lang = params['lang'] || 'en';
      localStorage.setItem('lastAttemptLang', lang);
    });

    this.routerSub = this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd && event.urlAfterRedirects.includes('/chapter')) {
        this.loadChapterProgress();
      }
    });
  }

  attemptAgain() {
    const lang = localStorage.getItem('lastAttemptLang') || 'en';
    const chapterIdToUse = this.chapterId || 1;

    this.router.navigate(['/assessment'], {
      queryParams: {
        chapterId: chapterIdToUse,
        lang: lang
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
    const chapterId = Number(this.chapterId || 1);

    const chapter = this.chapters.find(c => c.id === chapterId);
    if (!chapter) return;

    const result = localStorage.getItem(`chapter_${chapterId}_result`);

    if (!result) {
      chapter.attempted = false;
      chapter.score = 0;
      chapter.totalQuestions = 0;
      chapter.percentage = 0;
      chapter.result = 'Disqualified';
      return;
    }
    const data = JSON.parse(result);

    chapter.score = data.score;
    chapter.totalQuestions = data.totalQuestions;
    chapter.attempted = true;

    chapter.percentage = Math.round(
      (data.score / data.totalQuestions) * 100
    );

    chapter.result = chapter.percentage >= 50 ? 'PASS' : 'Disqualified';
  }

  backToChapters() {
    this.router.navigate(['/assessment']);
  }
}
