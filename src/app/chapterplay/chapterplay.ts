import { CommonModule } from '@angular/common';
import { Component, ElementRef, NgZone, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { Chatservice } from '../service/chatservice';
import { FormsModule } from '@angular/forms';
import { Assessment, Question } from '../services/assessment';
import { LanguageTrackerService } from '../langtrackservice/language-tracker-service';
import { Registrationservice } from '../regservice/registrationservice';
import { Videoprogress } from '../VideoProgress/videoprogress';

interface ChatMessage {
  text?: string;
  sender: 'user' | 'bot';
  audioUrl?: string;
  isThinking?: boolean;
  isLargeAvatar?: boolean;
  isSpeaking?: boolean;
}
declare var YT: any;

@Component({
  selector: 'app-chapterplay',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chapterplay.html',
  styleUrls: ['./chapterplay.scss']
})
export class Chapterplay {

  @ViewChild('camera') cameraRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('videoPlayer') localVideoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('chatInput') chatInput!: ElementRef<HTMLInputElement>;

  cameraStream: MediaStream | null = null;
  faceDetected = true;
  showWarning = false;
  absenceTimer: any = null;
  warningTimer: any = null;
  private forceRecheck = false;
  private presenceInterval: any;

  private absenceSeconds = 0;
  private CHECK_INTERVAL = 3; // seconds
  private WARNING_AFTER = 10;
  private PAUSE_AFTER = 20;
  userId!: number;
  private videoPausedBySystem = false;
  safeVideoUrl!: SafeResourceUrl;
  isLocalVideo = false;

  messages: ChatMessage[] = [];
  userInput = '';
  isBoxVisible = false;
  loading = false;
  uploading = false;
  isBotSpeaking: boolean = false;

  chapterId = 0;
  videoProgress = 0;
  fromLanguage: 'en' | 'hi' = 'en';
  username: string = 'Guest';

  isRecording = false;
  audioChunks: BlobPart[] = [];
  isBotAudioPaused: boolean = false;
  mediaRecorder: MediaRecorder | null = null;
  audioStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  listeningMessageIndex: number | null = null;
  currentAudio: HTMLAudioElement | null = null;
  private isChatOpen = false;

  lang: 'en' | 'hi' = 'en';
  questions: Question[] = [];
  selectedAnswers: Record<number, number> = {};
  errorMsg = '';

  selectedSectionId: number | null = null;
  completedSections: number[] = [];
  activeSection: number = 1;
  summaryVideoUrl!: string;
  currentChapterTopic = '';
  currentOverviewTitle = '';
  currentOverviewDesc = '';
  playingSectionId: number | null = null;
  overviewDuration: string = 'Loading...';

  private player: any;
  private progressInterval: any;
  private timerInterval: any;
  currentDateTime: Date = new Date();

  isRegistered: boolean = false;
  warningMsg: string = '';
  showWarningMsg: boolean = false;

  // 🔒 Tab / focus monitoring
  // private tabSwitchTimer: any = null;
  // private tabViolationCount = 0;
  // private readonly TAB_GRACE_TIME = 3000; // 3 seconds
  // private isChapterPlayActive = false;

  canAccessExam: boolean = false;

  constructor(
    private sanitizer: DomSanitizer,
    private route: ActivatedRoute,
    public router: Router,
    private AIAssistenceService: Chatservice,
    private ngZone: NgZone,
    private quizService: Assessment,
    private languageTracker: LanguageTrackerService,
    public regservice: Registrationservice,
    private videoProgressService: Videoprogress
  ) { }

  chapterSections: Record<number, any[]> = {
    1: [
      { id: 1, topic: 'KYC Training Module | Swift KYC Portal & CenterFirst Portal – Onboarding & Verification Process', title: 'Objectives', overviewTitle: 'KYC Process Training', overviewDesc: 'This KYC Training Module provides a complete step-by-step guide for onboarding and verifying Merchants, Distributors, Super Distributors, and Sales Officers using the Swift KYC Portal, Swift Backend Portal, and CenterFirst Portal.', video: 'images/English_video.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Need for banking services' },
      { id: 4, title: 'Meaning of a Bank' },
      { id: 5, title: 'Structure of the Indian Banking System' },
      { id: 6, title: 'Function of Banks' },
      { id: 7, title: 'Other Functions' },
      { id: 8, title: 'Regulation and Supervision of Banking in India' },
      { id: 9, title: 'Recent Trends in Banking' }
    ],
    2: [
      { id: 1, topic: 'Help Desk Training Module | Swift Backend Portal Operations, Transaction Support & Helpdesk Fundamentals', title: 'Objectives', overviewTitle: 'Helpdesk Training Process',overviewDesc:'This Help Desk Training Module is a complete guide for support agents working on the Swift Backend Portal, covering transaction monitoring, query resolution, cash-in management, and essential helpdesk concepts for Merchants and Distributors.', video: 'images/English_video.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Types of Deposits' },
      { id: 4, title: 'Term Deposits' },
      { id: 5, title: 'Insurance of Bank Deposits (DICGC)' },
      { id: 6, title: 'Rbi Retail Direct Scheme' },
      { id: 7, title: 'Remittances' }
    ],
    3: [
      { id: 1, topic: ' AEPS, M-ATM & M-POS Training Module | Aadhaar Banking, Micro ATM & Mobile POS – Complete Process Overview', title: 'Objectives', overviewTitle: ' AePS Training Process',overviewDesc:'This training module provides a comprehensive overview of three essential fintech banking solutions — AEPS (Aadhaar Enabled Payment System), M-ATM (Micro ATM), and M-POS (Mobile Point of Sale) — designed for BC agents, retailers, CSP agents, merchants, and support teams.', video: 'images/Chapter3_Video.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Procedure for Opening an Account' },
      { id: 4, title: 'Account Opening form and other documents' },
      { id: 5, title: '‘Know Your Customer’ (KYC) guidelines issued by RBI' },
      { id: 6, title: 'Important terminologies' },
      { id: 7, title: 'Accounts of individuals' },
      { id: 8, title: 'Simplified norms for Self Help Groups (SHGs)' },
      { id: 9, title: 'Accounts of Sole Proprietary firms' },
      { id: 10, title: 'Accounts of companies' },
      { id: 11, title: 'Accounts of partnership firms' },
      { id: 12, title: 'Accounts of unincorporated association or a body of individuals' },
      { id: 13, title: 'Accounts of juridical person' },
      { id: 14, title: 'Accounts of trusts' },
      { id: 15, title: 'Electronically Know Your Customer (e-KYC)/Aadhaar OTP based e-KYC' },
      { id: 16, title: 'Video based Customer Identification Process (V-CIP)' },
      { id: 17, title: 'Periodic Updation of KYC' },
      { id: 18, title: 'Prevention of Money Laundering' },
      { id: 19, title: 'Closure of Accounts' }
    ],
    4: [
      { id: 1, topic: 'Back Dated Cash-In Process Training | Step-by-Step Guide for Maker & Checker – Swift Money Portal', title: 'Objectives', overviewTitle: 'Back Dated Cash-in Training Process',overviewDesc:'This training module walks you through the complete Back Dated Cash-In Process on the Swift Money Portal, covering the step-by-step workflow for both the Maker and Checker roles to accurately process and approve back-dated cash-in requests.', video: 'images/Chapter4_Video.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Meaning of Grievance' },
      { id: 4, title: 'Common Grievances of the Small Customers' },
      { id: 5, title: 'Grievance Redressal and Its Principles' },
      { id: 6, title: 'Customer Complaint' },
      { id: 7, title: 'Grievance Redressal Mechanism in Banks' },
      { id: 8, title: ' Integrated Ombudsman Scheme' }
    ],
    5: [
      { id: 1, topic: ' Cash-In Process Training Module | Login, Maker & Checker SOP – Complete Step-by-Step Guide', title: 'Objectives', overviewTitle: 'Cash-in Process',overviewDesc:'This Cash-In Process Training Module covers the complete Standard Operating Procedure (SOP) for the Cash-In Department, including the Login Process, Maker Approval Process, and Checker Verification Process for Distributor/Merchant cash-in transactions on the Swift Money Portal.', video: 'images/Chapter5_Video.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'What is Financial Inclusion' },
      { id: 4, title: ' Need for Financial Inclusion' },
      { id: 5, title: ' Present Banking Scenario' },
      { id: 6, title: 'Initiatives of Reserve Bank of India' },
      { id: 7, title: 'Business Correspondent and Business Facilitator Model' },
      { id: 8, title: 'Role of Technology in Financial Inclusion' }
    ],
    6: [
      { id: 1, topic: 'Business Correspondent and Business Facilitator (BC/BF) Model – A Vehicle for Financial Inclusion', title: 'Objectives', video: 'images/Chapter6_EnglishVideo.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Need for the Bc/bf Model' },
      { id: 4, title: 'Role and Responsibilities of Business Correspondents/business Facilitators' },
      { id: 5, title: 'Who Can Be the Business Facilitators?' },
      { id: 6, title: 'Who Can Be Business Correspondents?' },
      { id: 7, title: 'Business Facilitators – Scope of Activities' },
      { id: 8, title: 'Business Correspondents – Scope of Activities' }
    ],
    7: [
      { id: 1, topic: 'Risk Management in the BC/BF Model', title: 'Objectives', video: 'images/chapter7_EnglishVideo.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Risks and Their Mitigation' },
      { id: 4, title: 'Risk and Fraud from the Perspective of BCs' },
      { id: 5, title: 'Risk and Fraud Management' }
    ],
    8: [
      { id: 1, topic: 'PMJDY, PMJJBY, PMSBY and APY', title: 'Objectives', video: 'images/Chapter8_EnglishVideo.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Pradhan Mantri Jan-dhan Yojana (Pmjdy)' },
      { id: 4, title: 'Pradhan Mantri Jeevan Jyoti Bima Yojana (Pmjjby)' },
      { id: 5, title: 'Pradhan Mantri Suraksha Bima Yojana (Pmsby)' },
      { id: 6, title: 'Atal Pension Yojana (Apy)' },
      { id: 7, title: ' National Pension System Lite (Nps Lite)/swavalamban Yojana' }
    ],
    9: [
      { id: 1, topic: 'Basic Technical Skills (Handling Micro ATMs, Biometric & Other Devices, Basic Connectivity Issues)', title: 'Objectives', video: 'images/Chapter9_EnglishVideo.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'It Enabled Financial Inclusion Using Bc Model' },
      { id: 4, title: 'Technology for Low-cost Financial Inclusion' }
    ],
    10: [
      { id: 1, topic: 'Digital Banking Products', title: 'Objectives', video: 'images/Chapter10_EnglishVideo.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Need for Digital Banking' },
      { id: 4, title: 'Various Types of Cards' },
      { id: 5, title: 'Mobile Banking' },
      { id: 6, title: 'Internet Banking' },
      { id: 7, title: 'Automated Teller Machines (Atms)' },
      { id: 8, title: 'Point of Sale (Pos) Terminal and Micro Atm' },
      { id: 9, title: 'Aadhaar Seeding and E-kyc' },
      { id: 10, title: 'Aadhaar Enabled Payment System (Aeps)' },
      { id: 11, title: 'Rupay Cards' },
      { id: 12, title: 'Upi, Bhim and Bharat QR' },
      { id: 13, title: 'Harmonisation of Turn-around Time (Tat) for Failed Transactions' }
    ],
    11: [
      { id: 1, topic: 'Communication and Financial Counselling', title: 'Objectives', video: 'images/Chapter11_EnglishVideo.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Financial Education' },
      { id: 4, title: 'Importance of Financial Education for Banks' },
      { id: 5, title: 'Role of Communication in Financial Education and Counselling' },
      { id: 6, title: 'Effective Counselling' },
      { id: 7, title: 'Role of Financial Counsellors in Financial Education' },
      { id: 8, title: 'Role of Financial Counsellors in Cross Selling' },
      { id: 9, title: 'Borrower Profiling' },
      { id: 10, title: 'Debt Management Skills' },
      { id: 11, title: 'Credit Counselling Centres' },
      { id: 12, title: 'National Centre for Financial Education' },
      { id: 13, title: 'Depositor Education and Awareness Fund' }
    ],
    12: [
      { id: 1, topic: 'How to Deal With Different Types of Customers?', title: 'Objectives', video: 'images/Chapter12_EnglishVideo.mp4', duration: '' },
      { id: 2, title: 'Introduction' },
      { id: 3, title: 'Soft Skills and Hard Skills' },
      { id: 4, title: 'Soft Skills to Build Relationships' },
      { id: 5, title: 'Dealing With Different Types of Customers' },
      { id: 6, title: 'How to Maintain Trust in the Client Relationship?' },
      { id: 7, title: 'How to Deal With a Complaint?' },
      { id: 8, title: 'Dos and Donts for Handling Customers Complaints' },
      { id: 9, title: 'Duties of a Bank' }
    ],
  };

  async isCameraAllowed(): Promise<boolean> {
    // ❌ Browser does not support camera APIs
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return false;
    }
    // 🔍 Check if at least one camera exists
    const devices = await navigator.mediaDevices.enumerateDevices();
    const hasCamera = devices.some(device => device.kind === 'videoinput');

    if (!hasCamera) {
      return false;
    }
    // 🎥 Try to access camera (permission check)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop()); // cleanup
      return true;
    } catch {
      // Permission denied or camera blocked
      return false;
    }
  }

  // private handleTabViolation() {
  //   // Show warning
  //   this.showWarning = true;
  //   this.warningMsg = '⚠️ Do not switch tabs or minimize the browser!';
  //   this.showWarningMsg = true;

  //   // Pause video after 3 seconds
  //   this.tabSwitchTimer = setTimeout(() => {

  //     // ⏸ Pause video
  //     this.pauseVideo();

  //     this.tabViolationCount++;

  //     // 🚫 If user violates again → kick out
  //     if (this.tabViolationCount >= 2) {
  //       alert('You have left the page multiple times. Redirecting to chapter list.');

  //       // 🔒 IMPORTANT: disable further tab checks
  //       this.isChapterPlayActive = false;

  //       this.cleanup();
  //       this.router.navigate([
  //         this.fromLanguage === 'hi' ? '/chapterhindi' : '/chapter'
  //       ]);
  //     }
  //   }, this.TAB_GRACE_TIME);
  // }

  // private onVisibilityChange = () => {
  //   if (!this.isChapterPlayActive) return;

  //   if (document.hidden) {
  //     this.handleTabViolation();
  //   } else {
  //     this.clearTabViolation();
  //   }
  // };

  // private onWindowBlur = () => {
  //   if (!this.isChapterPlayActive) return;
  //   this.handleTabViolation();
  // };

  // private onWindowFocus = () => {
  //   if (!this.isChapterPlayActive) return;
  //   this.clearTabViolation();
  // };

  // private clearTabViolation() {
  //   // User came back
  //   this.showWarning = false;
  //   this.showWarningMsg = false;

  //   if (this.tabSwitchTimer) {
  //     clearTimeout(this.tabSwitchTimer);
  //     this.tabSwitchTimer = null;
  //   }
  // }

  onSectionSelect(sectionId: number) {
    this.selectedSectionId = sectionId;
    this.activeSection = sectionId;
    this.playingSectionId = sectionId;

    const section = this.chapterSections[this.chapterId]?.find(s => s.id === sectionId);
    if (section) {
      this.safeVideoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(section.video);
    }
    this.scrollToVideoPlayer();
  }

  onVideoEnded() {
    if (this.playingSectionId === null) return;
    if (!this.completedSections.includes(this.playingSectionId)) {
      this.completedSections.push(this.playingSectionId);
    }
    console.log('Completed Sections:', this.completedSections);
  }

  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  loadOverviewDuration(videoUrl: string) {
    const video = document.createElement('video');
    video.src = videoUrl;

    video.onloadedmetadata = () => {
      this.overviewDuration = this.formatDuration(video.duration);
    };
  }
  loadVideoDuration(section: any) {
    const video = document.createElement('video');
    video.src = section.video;

    video.onloadedmetadata = () => {
      section.duration = this.formatDuration(video.duration);
    };
  }

  async ngOnInit() {
    this.fromLanguage =
      (this.route.snapshot.queryParamMap.get('lang') as 'en' | 'hi') || 'en';
    this.lang = this.fromLanguage;

    // --------------------- Check registration ---------------------
    this.isRegistered = localStorage.getItem('isRegistered') === 'true';
    this.canAccessExam = this.isRegistered;
    // --------------------- Route params ---------------------
    const videoUrl = this.route.snapshot.queryParamMap.get('video');
    const localVideoUrl = this.route.snapshot.queryParamMap.get('localVideo');

    if (localVideoUrl) {
      this.summaryVideoUrl = localVideoUrl;
      this.isLocalVideo = true;
      this.safeVideoUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(localVideoUrl);

      // Load duration for overview video
      this.loadOverviewDuration(localVideoUrl);
      setTimeout(() => {
        if (this.localVideoRef) {
          const video = this.localVideoRef.nativeElement;

          video.onloadedmetadata = () => {
            this.resumeLocalVideoIfNeeded(video);
            video.play().catch(() => { });
          };
        }
      }, 50);
    } else if (videoUrl) {
      this.isLocalVideo = false;
      this.safeVideoUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(
          `${videoUrl}?enablejsapi=1&autoplay=1&mute=1&origin=${window.location.origin}`
        );
    }

    this.chapterId = Number(this.route.snapshot.queryParamMap.get('chapterId')) || 0;

    const sections = this.chapterSections[this.chapterId];
    if (sections && sections.length) {
      this.currentChapterTopic = sections[0].topic || '';
      this.currentOverviewTitle = sections[0].overviewTitle || '';
      this.currentOverviewDesc = sections[0].overviewDesc || '';
    }
    // Load dynamic video durations for sections
    if (sections) {
      sections.forEach(section => {
        if (section.video && !section.duration) {
          this.loadVideoDuration(section);
        }
      });
    }
    // --------------------- Load user info (only if registered) ---------------------
    if (this.isRegistered) {
      this.userId = Number(localStorage.getItem('userId'));
      if (this.userId) {
        this.regservice.getUsernameByUserId(this.userId).subscribe({
          next: (res) => {
            this.username = res.username;
          },
          error: () => {
            this.username = 'Guest';
          }
        });
      }
      if (!this.userId) {
        console.error('UserId not found in localStorage');
      }
      // --------------------- Camera permission check ---------------------
      const cameraAllowed = await this.isCameraAllowed();
      if (!cameraAllowed) {
        alert('Camera is mandatory to access chapter videos.');
        this.router.navigate([
          this.fromLanguage === 'hi' ? '/chapterhindi' : '/chapter'
        ]);
        return;
      }
      // ✅ Start camera / face monitoring
      setTimeout(() => {
        this.startCameraMonitoring();
      }, 500);
    } else {
      // ❌ User not registered → show warning
      // this.showRegistrationWarning();
      // console.log('User not registered, camera is locked, but overview video is playing');
    }

    // --------------------- YouTube init ---------------------
    if (!this.isLocalVideo) {
      setTimeout(() => {
        if ((window as any).YT?.Player) {
          this.initYouTubePlayer();
        } else {
          (window as any).onYouTubeIframeAPIReady = () =>
            this.initYouTubePlayer();
        }
      }, 1000);
    }

    // --------------------- Load progress ---------------------
    // const saved = localStorage.getItem(`chapter_${this.chapterId}_progress`);
    // this.videoProgress = saved ? +saved : 0;

    // --------------------- Timers & Quiz ---------------------
    this.startTimer();
    this.fetchQuestions(5);

    this.selectedSectionId = null;
    this.activeSection = 0;

    // 🔐 Mark chapterplay as active
    //this.isChapterPlayActive = true;

    // 🔍 Attach listeners
    // document.addEventListener('visibilitychange', this.onVisibilityChange);
    // window.addEventListener('blur', this.onWindowBlur);
    // window.addEventListener('focus', this.onWindowFocus);
  }
  playOverview() {
    this.selectedSectionId = null;
    this.activeSection = 0;
    this.isLocalVideo = true;

    this.safeVideoUrl =
      this.sanitizer.bypassSecurityTrustResourceUrl(this.summaryVideoUrl);

    // ▶️ auto-play summary video
    setTimeout(() => {
      if (this.localVideoRef) {
        const video = this.localVideoRef.nativeElement;
        video.currentTime = 0;
        video.play().catch(() => { });
      }
    }, 50);
    this.scrollToVideoPlayer();
  }

  private resumeLocalVideoIfNeeded(video: HTMLVideoElement) {
    // Only for registered users
    if (!this.isRegistered) return;

    const savedProgress =
      Number(localStorage.getItem(`chapter_${this.chapterId}_progress`)) || 0;

    // Ignore very small progress
    if (savedProgress <= 1 || savedProgress >= 100) return;

    const resumeTime = (savedProgress / 100) * video.duration;

    console.log(`▶️ Resuming video at ${savedProgress}% (${resumeTime}s)`);

    video.currentTime = resumeTime;
  }

  async startCameraMonitoring() {
    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      });

      const video = this.cameraRef.nativeElement;
      video.srcObject = this.cameraStream;
      await video.play();

      this.startPresenceCheck();
    } catch (err) {
      console.error('Camera access denied', err);
    }
  }
  captureAndVerify() {
    const snapshotBase64 = this.captureSnapshot();
    if (!snapshotBase64) {
      this.handleUserAbsent();
      return;
    }
    this.quizService.verifyUser({
      userId: this.userId,
      snapshotBase64
    }).subscribe({
      next: (res) => {
        if (res?.verified === true) {
          this.handleUserPresent();
        } else {
          this.handleUserAbsent();
        }
      },
      error: (err) => {
        console.error('Face verification error:', err);
        this.handleUserAbsent();
      }
    });
  }

  captureSnapshot(): string | null {
    const video = this.cameraRef.nativeElement;
    if (!video.videoWidth) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg').split(',')[1];
  }

  startPresenceCheck() {
    this.presenceInterval = setInterval(() => {
      this.checkIfUserPresent();
    }, this.CHECK_INTERVAL * 1000);
  }

  checkIfUserPresent() {
    // 🔁 Always verify face every interval
    this.captureAndVerify();

    // ⛔ If video was paused due to wrong face, keep enforcing pause
    if (this.videoPausedBySystem && this.forceRecheck) {
      this.pauseVideo();
    }
  }

  handleUserAbsent() {
    this.absenceSeconds += this.CHECK_INTERVAL;

    // ⚠️ Show warning after 10 seconds
    if (this.absenceSeconds >= this.WARNING_AFTER) {
      this.showWarning = true;
    }

    // ⏸ Pause video after 20 seconds
    if (this.absenceSeconds >= this.PAUSE_AFTER) {
      this.pauseVideo();
      this.videoPausedBySystem = true;

      // 🔁 Force re-verification cycle
      this.forceRecheck = true;
    }
  }

  handleUserPresent() {
    this.absenceSeconds = 0;
    this.showWarning = false;
    this.videoPausedBySystem = false;
    this.forceRecheck = false;
  }

  pauseVideo() {
    if (this.isLocalVideo && this.localVideoRef) {
      const video = this.localVideoRef.nativeElement;
      if (!video.paused) {
        video.pause();
        console.log('Local chapter video paused due to user absence');
      }
    } else if (this.player?.pauseVideo) {
      this.player.pauseVideo();
    }
  }

  fetchQuestions(count: number) {
    this.loading = true;
    this.quizService.getQuestions(count, this.lang, this.chapterId).subscribe({
      next: (res) => {
        this.questions = res?.questions || [];
        this.selectedAnswers = {};
        this.questions.forEach(q => this.selectedAnswers[q.question_id] = -1);
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load questions.';
        this.loading = false;
      }
    });
  }
  // ----------------- Voice Recording -----------------
  startRecording() {
    this.stopBotAudio();
    console.log("Start recording clicked");

    if (this.isRecording) return;
    // Check if microphone API is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Microphone access is not supported in this browser or requires HTTPS.");
      return;
    }
    this.isRecording = true;
    this.listeningMessageIndex = this.messages.length;
    this.messages.push({ text: "🎧 AI is listening…", sender: "bot" });
    this.scrollToBottom();
    this.audioChunks = [];
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        this.audioStream = stream; // save stream to stop it later
        this.mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });

        this.mediaRecorder.ondataavailable = e => {
          if (e.data.size > 0) this.audioChunks.push(e.data);
        };
        this.mediaRecorder.start(100);
        console.log("Recording started");
      })
      .catch(err => {
        console.error("Failed to access microphone:", err);
        alert("Failed to access microphone. Please check permissions or use HTTPS.");
        this.isRecording = false;
      });
  }

  stopRecording() {
    if (!this.isRecording || !this.mediaRecorder) return;

    console.log("Stop recording clicked");
    this.isRecording = false;
    this.mediaRecorder.requestData();
    this.mediaRecorder.stop();

    this.mediaRecorder.onstop = () => {

      // remove "AI is listening..."
      if (this.listeningMessageIndex !== null) {
        this.messages.splice(this.listeningMessageIndex, 1);
        this.listeningMessageIndex = null;
      }

      const audioBlob = new Blob(this.audioChunks, { type: "audio/webm" });
      this.audioChunks = [];

      const reader = new FileReader();
      reader.onloadend = () => {

        const base64Data = (reader.result as string).split(",")[1];

        // 🤖 THINKING MESSAGE (same as typing)
        const thinkingMessage: ChatMessage = {
          sender: 'bot',
          isThinking: true,
          isLargeAvatar: true,
          isSpeaking: false
        };

        this.messages.push(thinkingMessage);
        const thinkingIndex = this.messages.length - 1;

        this.scrollToBottom();
        this.loading = true;

        this.AIAssistenceService.SendVoiceQuery(base64Data, this.lang).subscribe({
          next: (res: any) => {

            console.log("Voice API response:", res);

            // 🗣 USER MESSAGE → INSERT ABOVE BOT (KEY FIX)
            const userMsg: ChatMessage = {
              text: res?.user_text || "(Voice message sent)",
              sender: 'user'
            };

            this.messages.splice(thinkingIndex, 0, userMsg);

            // 🤖 BOT ANSWER (convert thinking → real message)
            thinkingMessage.isThinking = false;
            thinkingMessage.isLargeAvatar = false;
            thinkingMessage.text = res?.text || "No proper response received.";
            thinkingMessage.isSpeaking = true;

            this.loading = false;

            // 🔊 BOT AUDIO (unchanged)
            if (res?.audio_base64) {
              this.playBotAudio(res.audio_base64);
            }

            this.scrollToBottom();
          },

          error: () => {
            thinkingMessage.isThinking = false;
            thinkingMessage.isLargeAvatar = false;
            thinkingMessage.text = "Voice service error.";
            this.loading = false;
            this.scrollToBottom();
          }
        });
      };

      reader.readAsDataURL(audioBlob);
    };
  }

  sendMessage() {
    if (!this.userInput.trim()) return;

    // 🛑 Stop previous AI voice
    this.stopBotAudio();

    // ⏸ Pause video if playing
    if (this.player && this.player.pauseVideo) {
      this.player.pauseVideo();
    }
    this.messages.forEach(m => m.isSpeaking = false);

    const userMessage = this.userInput.trim();

    // 👤 USER MESSAGE
    this.messages.push({
      text: userMessage,
      sender: 'user'
    });

    this.userInput = '';
    this.loading = true;
    this.scrollToBottom();

    // 🤖 AI THINKING PLACEHOLDER (BIG IMAGE + GIF)
    const thinkingMessage: ChatMessage = {
      sender: 'bot',
      isThinking: true,
      isLargeAvatar: true,
      isSpeaking: false
    };
    this.messages.push(thinkingMessage);
    this.scrollToBottom();

    // 🔁 API CALL
    this.AIAssistenceService.GetAiAssistenceApiResponse(userMessage)
      .subscribe({
        next: (result) => {

          // ✅ Convert thinking state → real answer
          thinkingMessage.isThinking = false;
          thinkingMessage.isLargeAvatar = false;
          thinkingMessage.text = result?.answer || 'AI replied';
          thinkingMessage.isSpeaking = true;

          // 🔊 PLAY BOT AUDIO
          if (result?.audio_base64) {
            this.playBotAudio(result.audio_base64);
          }

          this.loading = false;
          this.scrollToBottom();
        },
        error: () => {

          // ❌ Error state
          thinkingMessage.isThinking = false;
          thinkingMessage.isLargeAvatar = false;
          thinkingMessage.text = 'Problem to connect with AI!';

          this.loading = false;
          this.scrollToBottom();
        }
      });
  }

  playBotAudio(base64Audio: string) {
    this.stopBotAudio();

    const audio = new Audio("data:audio/wav;base64," + base64Audio);
    audio.preload = 'auto';
    this.currentAudio = audio;

    // 🔊 Show speaking gif
    this.isBotSpeaking = true;

    // 🔴 Mark ONLY last bot message as speaking
    const lastBotMsg = [...this.messages].reverse().find(m => m.sender === 'bot');
    if (lastBotMsg) {
      lastBotMsg.isSpeaking = true;
    }

    audio.onended = () => {
      this.isBotSpeaking = false;
      if (lastBotMsg) lastBotMsg.isSpeaking = false;
      this.currentAudio = null;
    };

    audio.onerror = () => {
      this.isBotSpeaking = false;
      if (lastBotMsg) lastBotMsg.isSpeaking = false;
      this.currentAudio = null;
    };

    audio.play().catch(() => {
      this.isBotSpeaking = false;
      if (lastBotMsg) lastBotMsg.isSpeaking = false;
    });
  }
  pauseBotAudio() {
    if (this.currentAudio && !this.currentAudio.paused) {
      this.currentAudio.pause();
      this.isBotSpeaking = false;
      this.isBotAudioPaused = true;
    }
  }

  resumeBotAudio() {
    if (this.currentAudio && this.currentAudio.paused) {
      this.currentAudio.play().then(() => {
        this.isBotSpeaking = true;
        this.isBotAudioPaused = false;
      }).catch(() => { });
    }
  }

  stopBotAudio() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.src = '';
      this.currentAudio.load();
      this.currentAudio = null;
    }
    // 🔴 Reset only speaking states
    this.messages.forEach(m => m.isSpeaking = false);
    this.isBotSpeaking = false;
  }

  scrollToBottom() {
    setTimeout(() => {
      const box = document.querySelector('.message-container');
      if (box) box.scrollTop = box.scrollHeight;
    }, 80);
  }

  private startTimer() {
    this.timerInterval = setInterval(() => {
      this.currentDateTime = new Date();
    }, 1000);
  }

  private initYouTubePlayer() {
    const iframe = document.querySelector('iframe');
    if (!iframe) return;

    this.player = new YT.Player(iframe, {
      events: {
        onReady: (ev: any) => { ev.target.mute(); ev.target.playVideo(); },
        onStateChange: (ev: any) => this.onPlayerStateChange(ev)
      }
    });
  }

  private onPlayerStateChange(ev: any) {
    if (ev.data === YT.PlayerState.PLAYING) {
      clearInterval(this.progressInterval);
      this.progressInterval = setInterval(() => {
        const cur = this.player.getCurrentTime();
        const dur = this.player.getDuration();
        if (dur > 0) this.saveProgress(Math.floor((cur / dur) * 100));
      }, 1000);
    }

    if (ev.data === YT.PlayerState.PAUSED || ev.data === YT.PlayerState.ENDED) {
      clearInterval(this.progressInterval);
      if (ev.data === YT.PlayerState.ENDED) this.saveProgress(100);
    }
  }

  private saveProgress(p: number) {
    this.videoProgress = p;

    // ✅ existing localStorage (DO NOT REMOVE)
    localStorage.setItem(`chapter_${this.chapterId}_progress`, p.toString());

    // ❌ guest users → do nothing
    if (!this.isRegistered || !this.userId) return;

    // ✅ save to database
    this.videoProgressService.saveProgress({
      userId: this.userId,
      chapterId: this.chapterId,
      progressPercent: p
    }).subscribe({
      error: err => console.error('Progress save failed', err)
    });
  }

  onLocalVideoProgress(v: HTMLVideoElement) {
    if (!v.duration) return;
    this.saveProgress(Math.floor((v.currentTime / v.duration) * 100));
  }

  onLocalVideoEnd() {
    this.saveProgress(100);
    this.onVideoEnded();
  }

  isMobileDevice(): boolean {
    return window.innerWidth <= 768; // mobile & small tablets
  }

  toggleBox() {
    this.isBoxVisible = !this.isBoxVisible;

    if (this.isBoxVisible) {
      // ⏸ Pause video (existing logic)
      if (this.isLocalVideo && this.localVideoRef) {
        const video = this.localVideoRef.nativeElement;
        if (!video.paused) video.pause();
      } else if (this.player && this.player.pauseVideo) {
        this.player.pauseVideo();
      }

      // 📱 MOBILE ONLY → autofocus chat input
      if (this.isMobileDevice()) {
        setTimeout(() => {
          this.chatInput?.nativeElement.focus();
          this.chatInput?.nativeElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
        }, 300);
      }

    } else {
      // ❌ Chat closed

      // 🛑 STOP AI AUDIO (added — prevents background voice)
      this.stopBotAudio();

      // 📱 MOBILE ONLY → scroll page to top
      if (this.isMobileDevice()) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // existing cleanup
      this.messages = [];
    }
  }

  chapterplay() {
    this.cleanup();
    this.languageTracker.setLastAttemptLang(this.fromLanguage);
    this.router.navigate(['/assessment'], {
      queryParams: { chapterId: this.chapterId, lang: this.fromLanguage }
    });
  }

  backToChapters() {
    this.cleanup();
    this.router.navigate([this.fromLanguage === 'hi' ? '/chapterhindi' : '/chapter']);
  }

  ngOnDestroy() {
    // 🔒 Deactivate page
    //this.isChapterPlayActive = false;

    // 🧹 Remove listeners
    // document.removeEventListener('visibilitychange', this.onVisibilityChange);
    // window.removeEventListener('blur', this.onWindowBlur);
    // window.removeEventListener('focus', this.onWindowFocus);

    this.stopBotAudio();

    if (this.presenceInterval) clearInterval(this.presenceInterval);
    if (this.progressInterval) clearInterval(this.progressInterval);
    if (this.timerInterval) clearInterval(this.timerInterval);

    if (this.cameraStream)
      this.cameraStream.getTracks().forEach(t => t.stop());

    if (this.audioStream)
      this.audioStream.getTracks().forEach(t => t.stop());

    if (this.audioContext)
      this.audioContext.close();

    // if (this.tabSwitchTimer)
    //   clearTimeout(this.tabSwitchTimer);
  }

  private cleanup() {
    clearInterval(this.presenceInterval);
    clearInterval(this.progressInterval);
    clearInterval(this.timerInterval);

    if (this.cameraStream)
      this.cameraStream.getTracks().forEach(t => t.stop());

    if (this.audioStream)
      this.audioStream.getTracks().forEach(t => t.stop());

    if (this.audioContext)
      this.audioContext.close();
  }

  scrollToVideoPlayer() {
    if (!this.isMobileDevice()) return;

    setTimeout(() => {
      const videoEl =
        this.localVideoRef?.nativeElement ||
        document.querySelector('iframe');

      if (videoEl) {
        videoEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }, 200); // wait for video/tab render
  }

  handleSelfAssessmentClick() {
    if (!this.isRegistered) {
      alert('To access this feature, please register first!');
      return;
    }

    if (this.videoProgress < 100) {
      alert('Please watch the complete video before taking the Self Assessment Test.');
      return;
    }
    this.chapterplay();
  }

  showRegistrationWarning() {
    alert('To access this feature, please register first!');
  }

  hasVideo(section: any): boolean {
    return !!section.video;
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
    // Chapters are 1 → 12
    for (let i = 1; i <= 12; i++) {
      const progress = Number(localStorage.getItem(`chapter_${i}_progress`)) || 0;
      if (progress < 100) {
        return false;
      }
    }
    return true;
  }

  goToFinalExam() {
    this.cleanup(); // 🔒 stop camera/audio safely
    this.router.navigate(['/finalexam'], {
      queryParams: {
        lang: this.fromLanguage
      }
    });
  }

  openSelfAssessmentReport() {
    // 🔒 Same rule as Chapter page
    if (!this.isRegistered) {
      alert('To access this feature, please register first!');
      return;
    }

    // 📌 Ensure assessment exists
    let chapterId = Number(localStorage.getItem('lastAttemptChapterId')) || this.chapterId;

    const resultStr = localStorage.getItem(`chapter_${chapterId}_result`);
    if (!resultStr) {
      alert('No assessment record found.');
      return;
    }

    const result = JSON.parse(resultStr);

    this.cleanup(); // 🔒 important (camera/audio stop)

    this.router.navigate(['/selfassessmentreport'], {
      queryParams: {
        chapterId,
        score: result.score,
        total: result.totalQuestions
      }
    });
  }
}
