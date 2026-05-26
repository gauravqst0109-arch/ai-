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
  selector: 'app-chapterplayhindi',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chapterplayhindi.html',
  styleUrls: ['./chapterplayhindi.scss']
})
export class Chapterplayhindi {
  @ViewChild('camera') cameraRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('videoPlayer') localVideoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('chatInput') chatInput!: ElementRef<HTMLInputElement>;

  cameraStream: MediaStream | null = null;
  faceDetected = true;
  showWarning = false;
  absenceTimer: any = null;
  warningTimer: any = null;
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
  userInput: string = '';
  isBoxVisible = false;
  loading = false;
  chapterId = 0;
  videoProgress = 0;
  isBotSpeaking: boolean = false;

  lang: 'hi' = 'hi';
  questions: Question[] = [];
  selectedAnswers: Record<number, number> = {};
  errorMsg: string = '';
  username: string = 'अतिथि';

  isRecording = false;
  audioChunks: BlobPart[] = [];
  isBotAudioPaused: boolean = false;
  mediaRecorder: MediaRecorder | null = null;
  audioStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  listeningMessageIndex: number | null = null;

  private player: any;
  private progressInterval: any;
  private timerInterval: any;
  currentDateTime: Date = new Date();
  fromLanguage: any;

  selectedSectionId: number | null = null;
  completedSections: number[] = [];
  activeSection: number = 1;
  summaryVideoUrl!: string;
  currentChapterTopic = '';
  playingSectionId: number | null = null;
  overviewDuration: string = 'Loading...';

  currentAudio: HTMLAudioElement | null = null;
  private forceRecheck = false;

  isRegistered: boolean = false;
  warningMsg: string = '';
  showWarningMsg: boolean = false;

  // 🔒 Tab / focus monitoring
  private tabSwitchTimer: any = null;
  private tabViolationCount = 0;
  private readonly TAB_GRACE_TIME = 3000; // 3 seconds
  private isChapterPlayActive = false;

  canAccessExam: boolean = false;
  constructor(
    private sanitizer: DomSanitizer,
    private route: ActivatedRoute,
    public router: Router,
    private AIAssistenceService: Chatservice,
    private ngZone: NgZone,
    private quizService: Assessment,
    private languageTracker: LanguageTrackerService,
    public regService: Registrationservice,
    private videoProgressService: Videoprogress
  ) { }

  chapterSections: Record<number, any[]> = {
    1: [
      { id: 1, topic: 'भारतीय बैंकिंग की संरचना और बैंकों के प्रकार', title: 'उद्देश्य', video: 'images/Hindi-video.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'बैंकिंग सेवाओं की आवश्यकता' },
      { id: 4, title: 'बैंक का अर्थ' },
      { id: 5, title: 'भारतीय बैंकिंग प्रणाली की संरचना' },
      { id: 6, title: 'बैंकों के कार्य' },
      { id: 7, title: 'बैंकिंग की अभिनव प्रवृत्तियाँ' }
    ],
    2: [
      { id: 1, topic: 'विभिन्न जमा योजनाएँ और अन्य सेवाएँ', title: 'उद्देश्य', video: 'images/Chapter2_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'जमाराशियों के प्रकार' },
      { id: 4, title: 'मांग जमाराशि' },
      { id: 5, title: 'मियादी जमा राशि' },
      { id: 6, title: 'निक्षेप बीमा और प्रत्यय गारंटी निगम (DICGC) द्वारा बैंक जमा राशियों का बीमा' },
      { id: 7, title: 'आरबीआई की रिटेल डायरेक्ट योजना' },
      { id: 8, title: 'विप्रेषण' }
    ],
    3: [
      { id: 1, topic: 'केवाईसी (KYC) और खाता खोलने की प्रक्रिया', title: 'उद्देश्य', video: 'images/Chapter3_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'खाता खोलने के लिए प्रक्रिया' },
      { id: 4, title: 'खाता खोलने के फॉर्म और अन्य दस्तावेज़' },
      { id: 5, title: 'जमाकर्ताओं के फोटोग्राफ' },
      { id: 6, title: 'नमूना हस्ताक्षर' },
      { id: 7, title: 'खातों के संचालन के संबंध में आरबीआई (RBI) के दिशानिर्देश' },
      { id: 8, title: 'खाते बंद करना' }
    ],
    4: [
      { id: 1, topic: 'शिकायत निवारण तंत्र', title: 'उद्देश्य', video: 'images/Chapter4_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'शिकायत का अर्थ' },
      { id: 4, title: 'छोटे ग्राहकों की सामान्य शिकायतें' },
      { id: 5, title: 'शिकायत निवारण और इसके सिद्धांत' },
      { id: 6, title: 'ग्राहक शिकायत' },
      { id: 7, title: 'बैंकों में शिकायत निवारण की व्यवस्था' },
      { id: 8, title: 'एकीकृत लोकपाल योजना' }
    ],
    5: [
      { id: 1, topic: 'वित्तीय समावेशन', title: 'उद्देश्य', video: 'images/Chapter5_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'वित्तीय समावेशन क्या है?' },
      { id: 4, title: 'वित्तीय समावेशन की आवश्यकता' },
      { id: 5, title: 'वर्तमान बैंकिंग परिदृश्य' },
      { id: 6, title: 'भारतीय रिजर्व बैंक की पहलें' },
      { id: 7, title: 'बिज़नेस कॉरेस्पोंडेंट और बिज़नेस फैसिलिटेटर मॉडल' },
      { id: 8, title: 'वित्तीय समावेशन में प्रौद्योगिकी की भूमिका' }
    ],
    6: [
      { id: 1, topic: 'बिजनेस कॉरेस्पोंडेंट/बिजनेस फैसिलिटेटर (BC/BF) मॉडल: वित्तीय समावेशन का माध्यम', title: 'उद्देश्य', video: 'images/chapter6_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'बीसी/बीएफ मॉडल की आवश्यकता' },
      { id: 4, title: 'बिजनेस कॉरेस्पोंडेंट / बिजनेस फैसिलिटेटर की भूमिका और जिम्मेदारियाँ' },
      { id: 5, title: 'बिजनेस फैसिलिटेटर कौन हो सकते हैं?' },
      { id: 6, title: 'बिजनेस कॉरेस्पोंडेंट कौन हो सकते हैं?' },
      { id: 7, title: 'बीसी (BC) मॉडल' },
      { id: 8, title: 'बिजनेस फैसिलिटेटर – कार्यकलापों का दायरा' },
      { id: 9, title: 'बिजनेस कॉरेस्पोंडेंट – कार्यकलापों का दायरा' },
      { id: 10, title: 'बिजनेस कॉरेस्पोंडेंट बनाम बिजनेस फैसिलिटेटर' }
    ],
    7: [
      { id: 1, topic: 'जोखिम और धोखाधड़ी प्रबंधन', title: 'उद्देश्य', video: 'images/Chapter7_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'जोखिम और धोखाधड़ी प्रबंधन' },
      { id: 4, title: 'बीसी(BCs) की नजर में जोखिम' },
      { id: 5, title: 'बैंकों की नजर में जोखिम और इसे कम करने के उपाय' },
      { id: 6, title: 'बिजनेस कॉरेस्पोंडेंट्स और बिजनेस फैसिलिटेटर्स के लिए क्या करें और क्या न करें मूल्य और नैतिकता' }
    ],
    8: [
      { id: 1, topic: 'पीएमजेडीवाई (PMJDY), पीएमजेजेबीवाई (PMJJBY), पीएमएसबीवाई (PMSBY) और एपीवाई (APY)', title: 'उद्देश्य', video: 'images/Chapter8_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'प्रधानमंत्री जन–धन योजना' },
      { id: 4, title: 'प्रधानमंत्री जीवन ज्योति बीमा योजना' },
      { id: 5, title: 'प्रधानमंत्री सुरक्षा बीमा योजना' },
      { id: 6, title: 'अटल पेंशन योजना' },
      { id: 7, title: 'नेशनल पेंशन सिस्टम लाइट (एनपीएस लाइट)/स्वावलंबन योजना' }
    ],
    9: [
      { id: 1, topic: 'मूलभूत तकनीकी कौशल (TECHNICAL SKILLS) (माइक्रो–एटीएम, बायोमेट्रिक्स और अन्य डिवाइसेस, कनेक्टिविटी की मूल समस्याओं को संभालना)', title: 'उद्देश्य', video: 'images/chapter9_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'बीसी मॉडल की मदद से आईटी सक्षम वित्तीय समावेशन' },
      { id: 4, title: 'कम लागत वाले वित्तीय समावेशन के लिए प्रौद्योगिकी' }
    ],
    10: [
      { id: 1, topic: 'डिजिटल बैंकिंग उत्पाद', title: 'उद्देश्य', video: 'images/Chapter10_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'डिजिटल बैंकिंग की जरूरत' },
      { id: 4, title: 'विभिन्न प्रकार के कार्ड्स' },
      { id: 5, title: 'मोबाइल बैंकिंग' },
      { id: 6, title: 'इंटरनेट बैंकिंग' },
      { id: 7, title: 'ऑटोमेटेड टेलर मशीन' },
      { id: 8, title: 'प्वाइंट ऑफ सेल टर्मिनल और माइक्रो एटीएम' },
      { id: 9, title: 'आधार सीडिंग और ई-केवाईसी' },
      { id: 10, title: 'रुपे कार्ड्स' },
      { id: 10, title: 'यूपीआई (UPI), भीम (BHIM) और भारत क्यूआर' },
      { id: 10, title: 'विफल लेनदेन के लिए टर्न-अराउंड टाइम (TAT) का सामंजस्य' }
    ],
    11: [
      { id: 1, topic: 'संचार और वित्तीय परामर्श (वित्तीय साक्षरता और वित्तीय शिक्षा सहित)', title: 'उद्देश्य', video: 'images/Chapter11_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'वित्तीय शिक्षा' },
      { id: 4, title: 'बैंकों के लिए वित्तीय शिक्षा का महत्व' },
      { id: 5, title: 'वित्तीय शिक्षा और परामर्श में संचार की भूमिका' },
      { id: 6, title: 'प्रभावी परामर्श' },
      { id: 7, title: 'वित्तीय शिक्षा में वित्तीय परामर्शदाताओं की भूमिका' },
      { id: 8, title: 'क्रॉस सेलिंग में वित्तीय परामर्शदाताओं की भूमिका' },
      { id: 9, title: 'उधारकर्ता की प्रोफाइलिंग' },
      { id: 10, title: 'कर्ज प्रबंधन कौशल' },
      { id: 11, title: 'ऋण परामर्श केंद्र' },
      { id: 12, title: 'नेशनल सेंटर फॉर फाइनेंशियल एजुकेशन' },
      { id: 13, title: 'जमाकर्ताओं की शिक्षा और जागरुकता फंड' }
    ],
    12: [
      { id: 1, topic: 'विभिन्न प्रकार के ग्राहकों को कैसे संभालें?', title: 'उद्देश्य', video: 'images/Chapter12_HindiVideo.mp4', duration: '' },
      { id: 2, title: 'परिचय' },
      { id: 3, title: 'अनौपचारिक कौशल और व्यावहारिक कौशल' },
      { id: 4, title: 'संबंध बनाने के लिए अनौपचारिक कौशल' },
      { id: 5, title: 'विभिन्न प्रकार के ग्राहकों को संभालना' },
      { id: 6, title: 'ग्राहक संबंध में विश्वास को कैसे बनाए रखा जाए?' },
      { id: 7, title: 'शिकायत का निपटारा कैसे करें?' },
      { id: 8, title: 'ग्राहक शिकायतों का निपटारा करने के लिए क्या करें और क्या न करें' },
      { id: 9, title: 'बैंक के कर्त्तव्य' }
    ],
  };

  async isCameraAllowed(): Promise<boolean> {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return false;
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    const hasCamera = devices.some(device => device.kind === 'videoinput');

    if (!hasCamera) {
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch {
      return false;
    }
  }

  private onVisibilityChange = () => {
    if (!this.isChapterPlayActive) return;

    if (document.hidden) {
      this.handleTabViolation();
    } else {
      this.clearTabViolation();
    }
  };

  private onWindowBlur = () => {
    if (!this.isChapterPlayActive) return;
    this.handleTabViolation();
  };

  private onWindowFocus = () => {
    if (!this.isChapterPlayActive) return;
    this.clearTabViolation();
  };

  private handleTabViolation() {
    // Show warning
    this.showWarning = true;
    this.warningMsg = '⚠️ Do not switch tabs or minimize the browser!';
    this.showWarningMsg = true;

    // Pause video after 3 seconds
    this.tabSwitchTimer = setTimeout(() => {

      // ⏸ Pause video
      this.pauseVideo();

      this.tabViolationCount++;

      // 🚫 If user violates again → kick out
      if (this.tabViolationCount >= 2) {
        alert('आपने कई बार यह पेज छोड़ा है। आपको अध्यायों की सूची पर रीडायरेक्ट किया जा रहा है।');

        // 🔒 IMPORTANT: disable further tab checks
        this.isChapterPlayActive = false;

        this.cleanup();
        this.router.navigate([
          this.fromLanguage === 'hi' ? '/chapterhindi' : '/chapter'
        ]);
      }
    }, this.TAB_GRACE_TIME);
  }

  private clearTabViolation() {
    // User came back
    this.showWarning = false;
    this.showWarningMsg = false;

    if (this.tabSwitchTimer) {
      clearTimeout(this.tabSwitchTimer);
      this.tabSwitchTimer = null;
    }
  }

  showRegistrationWarning() {
    alert('इस सुविधा का उपयोग करने के लिए, कृपया पहले पंजीकरण करें!');
  }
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

    /* ================= LANGUAGE ================= */
    this.fromLanguage =
      (this.route.snapshot.queryParamMap.get('lang') as 'en' | 'hi') || 'hi';
    this.lang = this.fromLanguage;

    /* ================= REGISTRATION CHECK ================= */
    this.isRegistered = localStorage.getItem('isRegistered') === 'true';
    this.canAccessExam = this.isRegistered;

    /* ================= USER ================= */
    if (this.isRegistered) {
      this.userId = Number(localStorage.getItem('userId'));

      if (this.userId) {
        this.regService.getUsernameByUserId(this.userId).subscribe({
          next: (res) => (this.username = res.username || 'अतिथि'),
          error: () => (this.username = 'अतिथि')
        });
      }

      if (!this.userId) {
        console.error('UserId not found in localStorage');
      }
    } else {
    }

    /* ================= ROUTE PARAMS ================= */
    const videoUrl = this.route.snapshot.queryParamMap.get('video');
    const localVideoUrl = this.route.snapshot.queryParamMap.get('localVideo');

    if (localVideoUrl) {
      this.summaryVideoUrl = localVideoUrl;
      this.isLocalVideo = true;
      this.safeVideoUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(localVideoUrl);

      // ✅ Load overview duration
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

    /* ================= CHAPTER ================= */
    this.chapterId =
      Number(this.route.snapshot.queryParamMap.get('chapterId')) || 0;

    const sections = this.chapterSections[this.chapterId];
    if (sections && sections.length) {
      this.currentChapterTopic = sections[0].topic || '';
    }

    // Load section durations
    if (sections) {
      sections.forEach(section => {
        if (section.video && !section.duration) {
          this.loadVideoDuration(section);
        }
      });
    }

    /* ================= YOUTUBE INIT ================= */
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

    /* ================= PROGRESS ================= */
    // const saved = localStorage.getItem(`chapter_${this.chapterId}_progress`);
    // this.videoProgress = saved ? +saved : 0;

    /* ================= TIMERS & QUIZ ================= */
    this.startTimer();
    this.fetchQuestions(5);

    /* ================= CAMERA / FACE MONITOR ================= */
    if (this.isRegistered) {
      const cameraAllowed = await this.isCameraAllowed();

      if (!cameraAllowed) {
        alert('Camera is mandatory to access chapter videos.');
        this.router.navigate([
          this.fromLanguage === 'hi' ? '/chapterhindi' : '/chapter'
        ]);
        return;
      }

      setTimeout(() => {
        this.startCameraMonitoring();
      }, 500);
    }
    /* ================= DEFAULT STATE ================= */
    this.selectedSectionId = null;
    this.activeSection = 0;

    // 🔐 Mark chapterplay as active
    this.isChapterPlayActive = true;

    // 🔍 Attach listeners
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('focus', this.onWindowFocus);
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

  async startCameraMonitoring() {
    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      });

      const video = this.cameraRef.nativeElement;
      video.srcObject = this.cameraStream;
      await video.play();

      // Start presence check loop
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
    // ✅ Call face verification API with exact key matching backend
    this.quizService.verifyUser({
      userId: this.userId,
      snapshotBase64 // shorthand for snapshotBase64: snapshotBase64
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
    // Pass chapterId as the third argument
    this.quizService.getQuestions(count, this.lang, this.chapterId).subscribe({
      next: (res) => {
        this.questions = res?.questions || [];
        this.selectedAnswers = {};
        this.questions.forEach(q => this.selectedAnswers[q.question_id] = -1);
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'प्रश्न लोड करने में विफल।';
        this.loading = false;
      }
    });
  }

  private startTimer(): void {
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.currentDateTime = new Date();
    }, 1000);
  }

  private initYouTubePlayer() {
    const iframe = document.querySelector('iframe');
    if (!iframe) return;

    this.player = new YT.Player(iframe, {
      events: {
        onReady: (event: any) => {
          event.target.mute();
          event.target.playVideo();
        },
        onStateChange: (event: any) => this.onPlayerStateChange(event)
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

  onLocalVideoProgress(video: HTMLVideoElement) {
    if (!video.duration) return;
    const percent = Math.floor((video.currentTime / video.duration) * 100);
    this.saveProgress(percent);
  }

  onLocalVideoEnd() {
    this.saveProgress(100);
    this.onVideoEnded();
  }

  backToChapters() {
    this.cleanup();
    this.router.navigate(['/chapterhindi']);
  }

  ngOnDestroy() {
    // 🔒 Deactivate page
    this.isChapterPlayActive = false;

    // 🧹 Remove listeners
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('focus', this.onWindowFocus);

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

    if (this.tabSwitchTimer)
      clearTimeout(this.tabSwitchTimer);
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

  isMobileDevice(): boolean {
    return window.innerWidth <= 768;
  }

  sendMessage() {
    if (!this.userInput.trim()) return;

    // 🛑 Stop previous AI voice
    this.stopBotAudio();

    // ⏸ Pause video if playing
    if (this.player && this.player.pauseVideo) {
      this.player.pauseVideo();
    }

    // 🔕 Stop speaking state of previous messages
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

    // 🤖 AI THINKING PLACEHOLDER (same behaviour as English)
    const thinkingMessage: ChatMessage = {
      text: '',               // IMPORTANT (prevents TS error)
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

          // ✅ Convert thinking → real answer
          thinkingMessage.isThinking = false;
          thinkingMessage.isLargeAvatar = false;
          thinkingMessage.text = result?.answer || 'एआई ने उत्तर दिया।';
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
          thinkingMessage.text = 'एआई से संपर्क करने में समस्या हुई।';

          this.loading = false;
          this.scrollToBottom();
        }
      });
  }

  startRecording() {
    console.log("Start recording clicked");

    if (this.isRecording) return;
    // ❗ Check browser + HTTPS support
    if (!navigator.mediaDevices?.getUserMedia) {
      alert("Microphone not supported. Please use Chrome and HTTPS connection.");
      return;
    }

    this.isRecording = true;
    this.listeningMessageIndex = this.messages.length;
    this.messages.push({ text: "🎧 एआई सुन रहा है...", sender: "bot" });
    this.scrollToBottom();

    this.audioChunks = [];

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        this.audioStream = stream;
        this.mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });

        this.mediaRecorder.ondataavailable = e => {
          if (e.data.size > 0) this.audioChunks.push(e.data);
        };

        this.mediaRecorder.start(100);
        console.log("Recording started");
      })

      .catch(err => {
        console.error("Microphone error:", err);

        if (location.protocol !== "https:") {
          alert("Microphone requires HTTPS secure connection. Please enable SSL on server.");
        } else {
          alert("Please allow microphone access in browser settings.");
        }

        this.isRecording = false;
      });
  }
  stopRecording() {
    if (!this.isRecording || !this.mediaRecorder) return;

    console.log("Stop recording clicked");
    this.isRecording = false;

    // ⛳ ensure last chunk
    this.mediaRecorder.requestData();

    this.mediaRecorder.stop();
    this.mediaRecorder.onstop = () => {

      if (this.audioStream) {
        this.audioStream.getTracks().forEach(track => track.stop());
        this.audioStream = null;
      }
      // ❌ remove listening bubble
      if (this.listeningMessageIndex !== null) {
        this.messages.splice(this.listeningMessageIndex, 1);
        this.listeningMessageIndex = null;
      }

      console.log("mediaRecorder stopped, chunks =", this.audioChunks.length);

      const audioBlob = new Blob(this.audioChunks, { type: "audio/webm" });
      this.audioChunks = [];

      const reader = new FileReader();
      reader.onloadend = () => {

        const base64Data = (reader.result as string).split(",")[1];
        console.log("WebM Base64 size:", base64Data.length);

        // 🤖 AI THINKING PLACEHOLDER (same as typing)
        const thinkingMessage: ChatMessage = {
          sender: 'bot',
          text: '',                 // required for TS
          isThinking: true,
          isLargeAvatar: true,
          isSpeaking: false
        };

        const thinkingIndex = this.messages.length;
        this.messages.push(thinkingMessage);
        this.scrollToBottom();
        this.loading = true;

        this.AIAssistenceService.SendVoiceQuery(base64Data, this.lang).subscribe({
          next: (res: any) => {

            console.log("Voice API response:", res);

            // 🗣 USER MESSAGE (insert ABOVE bot)
            const userMsg: ChatMessage = {
              text: res?.user_text || "ध्वनि संदेश भेजा गया",
              sender: 'user'
            };

            this.messages.splice(thinkingIndex, 0, userMsg);

            // 🤖 BOT RESPONSE (replace thinking)
            thinkingMessage.isThinking = false;
            thinkingMessage.isLargeAvatar = false;
            thinkingMessage.text = res?.text || "कोई उचित जवाब नहीं मिला.";
            thinkingMessage.isSpeaking = true;

            this.loading = false;

            // 🔊 bot audio (unchanged)
            if (res?.audio_base64) {
              this.playBotAudio(res.audio_base64);
            }

            this.scrollToBottom();
          },
          error: () => {
            thinkingMessage.isThinking = false;
            thinkingMessage.isLargeAvatar = false;
            thinkingMessage.text = "ध्वनि सेवा त्रुटि.";
            this.loading = false;
            this.scrollToBottom();
          }
        });
      };

      reader.readAsDataURL(audioBlob);
    };
  }

  playBotAudio(base64Audio: string) {
    this.stopBotAudio(); // 🛑 stop previous audio first

    const audio = new Audio("data:audio/wav;base64," + base64Audio);
    audio.preload = 'auto';
    this.currentAudio = audio;

    // 🔊 Show speaking gif
    this.isBotSpeaking = true;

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

      // 🛑 STOP AI VOICE (NEW — same as English)
      this.stopBotAudio();

      // 📱 MOBILE ONLY → scroll page to top
      if (this.isMobileDevice()) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // existing cleanup
      this.messages = [];
    }
  }

  scrollToBottom() {
    setTimeout(() => {
      const container = document.querySelector('.message-container');
      if (container) container.scrollTop = container.scrollHeight;
    }, 100);
  }

  chapterplay() {
    this.cleanup();
    this.languageTracker.setLastAttemptLang(this.fromLanguage || this.lang);
    this.router.navigate(['/assessment'], {
      queryParams: {
        chapterId: this.chapterId,
        lang: this.fromLanguage || this.lang
      }
    });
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
    }, 200);
  }

  canTakeAssessment() {
    if (!this.isRegistered) {
      this.showRegistrationWarning();
      return;
    }
    if (this.videoProgress < 100) {
      alert('कृपया आत्म-मूल्यांकन टेस्ट अनलॉक करने के लिए पूरा वीडियो देखें।');
      return;
    }
    // ✅ Existing navigation
    this.chapterplay();
  }

  goToPayment() {
    this.router.navigate(['/payment'], { queryParams: { lang: 'hi' } });
  }

  hasVideo(section: any): boolean {
    return !!section.video;
  }
  onRegisterForExamClick() {
    if (!this.isRegistered) {
      alert('इस सुविधा का उपयोग करने के लिए, कृपया पहले पंजीकरण करें।');
      return;
    }

    if (!this.areAllChaptersCompleted()) {
      alert('कृपया अंतिम परीक्षा के लिए पंजीकरण करने से पहले सभी अध्याय के वीडियो (100%) पूर्ण कर लें।');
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
      alert('इस सुविधा का उपयोग करने के लिए, कृपया पहले पंजीकरण करें!');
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
