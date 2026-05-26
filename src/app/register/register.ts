import { Component, ElementRef, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { Registrationservice } from '../regservice/registrationservice';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
  imports: [CommonModule, FormsModule]
})
export class Register {

  @ViewChild('video') videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('qualificationFileInput') qualificationFileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('idProofFileInput') idProofFileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('passportPhotoFileInput') passportPhotoFileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('signatureFileInput') signatureFileInput!: ElementRef<HTMLInputElement>;
  @ViewChildren('nameInput, emailInput, employeecodeInput, departmentInput, designationInput') inputs!: QueryList<ElementRef>;

  // Camera & Photo
  cameraOpen = false;
  stream: MediaStream | null = null;
  capturedPhotoUrl: string | null = null;
  isCaptured = false;
  livePhoto: File | null = null;
  livePhotoError = false;
  cameraReady = false;


  // File Uploads
  qualificationFile: File | null = null;
  idFile: File | null = null;
  passportPhoto: File | null = null;
  signature: File | null = null;

  // Validation touched flags
  qualificationTouched = false;
  idFileTouched = false;
  passportPhotoTouched = false;
  signatureTouched = false;

  readonly FILE_MIN_SIZE = 4 * 1024; // 5 KB
  readonly FILE_MAX_SIZE = 5 * 1024 * 1024; // 5 MB 
  qualificationFileError = '';
  passportPhotoError = '';
  signatureFileError = '';
  IDProofNumberError: string = '';
  idFileError: string = '';
  isSubmitting = false;
  dobError = '';

  // ngModel variables
  Name = '';
  Gender = '';
  Category = '';
  FatherName = '';
  DateOfBirth = '';
  IsPhysicallyChallenged = '';
  Address = '';
  City = '';
  Pincode = '';
  State = '';
  Qualification = '';
  IDProofType = '';
  IDProofNumber = '';
  Language = '';
  Email = '';
  MobileNumber = '';
  CourseType = '';
  Designation = '';
  Department = '';
  EmployeeCode = '';

  constructor(private registration: Registrationservice, private router: Router) { }

  states: string[] = [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Delhi',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Tamil Nadu',
    'Telangana',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal'
  ];
  // ---------------- FILE HANDLERS ----------------
  onQualificationSelect(event: any) {
    this.qualificationTouched = true;
    this.qualificationFileError = '';
    this.qualificationFile = null;

    const file = event.target.files[0];
    if (!file) return;

    // ❌ TYPE CHECK
    if (!this.isValidImageType(file)) {
      this.qualificationFileError = 'Only PNG or JPG or JPEG files are allowed';
      event.target.value = '';
      return;
    }

    // ❌ SIZE CHECK
    if (file.size < this.FILE_MIN_SIZE || file.size > this.FILE_MAX_SIZE) {
      this.qualificationFileError = 'File size must be between 5 KB and 5 MB';
      event.target.value = '';
      return;
    }
    this.qualificationFile = file;
  }

  validateDOB(): boolean {
    this.dobError = '';

    if (!this.DateOfBirth) return false;

    const dob = new Date(this.DateOfBirth);
    const year = dob.getFullYear();
    const currentYear = new Date().getFullYear();

    // ❌ Invalid year range
    if (year < 1900 || year > currentYear) {
      this.dobError = 'Invalid DOB. Year must be between 1900 and ' + currentYear;
      return false;
    }

    // ❌ Future date check
    if (dob > new Date()) {
      this.dobError = 'Invalid DOB. Date cannot be in the future';
      return false;
    }
    return true;
  }

  focusFirstInvalidField(form: NgForm) {
    setTimeout(() => {
      for (const input of this.inputs.toArray()) {
        const element = input.nativeElement;
        const controlName = element.getAttribute('name');

        if (controlName && form.controls[controlName]?.invalid) {
          element.focus();
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          break;
        }
      }
    });
  }

  validateIDProofNumber(): boolean {
    this.IDProofNumberError = ''; // reset previous error

    if (!this.IDProofType || !this.IDProofNumber) return true; // skip if empty

    const value = this.IDProofNumber.trim();

    switch (this.IDProofType.toLowerCase()) {
      case 'aadhar':
        if (!/^\d{12}$/.test(value)) {
          this.IDProofNumberError = 'Invalid Aadhar number. It must be 12 digits.';
          return false;
        }
        break;

      case 'pan':
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value.toUpperCase())) {
          this.IDProofNumberError = 'Invalid PAN number. Example: ABCDE1234F';
          return false;
        }
        break;

      case 'passport':
        if (!/^[A-Z]{1}[0-9]{7}$/.test(value.toUpperCase())) {
          this.IDProofNumberError = 'Invalid Passport number. Example: A1234567';
          return false;
        }
        break;

      case 'driving licence':
        if (!/^[A-Z]{2}[0-9]{13}$/.test(value.toUpperCase())) {
          this.IDProofNumberError = 'Invalid Driving Licence number. Example: KA1234567890123';
          return false;
        }
        break;
    }
    return true;
  }

  restrictIDInput(event: any) {
    const input = event.target as HTMLInputElement;
    let value = input.value || '';

    // ❌ Block starting space
    value = value.replace(/^\s+/, '');

    switch (this.IDProofType) {

      // -------- AADHAR --------
      case 'Aadhar':
        // Only digits, max 12
        value = value.replace(/\D/g, '').slice(0, 12);
        break;

      // -------- PAN --------
      case 'PAN':
        // Uppercase, alphanumeric, max 10
        value = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
        break;

      // -------- PASSPORT --------
      case 'Passport':
        // Uppercase, alphanumeric, max 8
        value = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
        break;

      // -------- DRIVING LICENCE --------
      case 'Driving Licence':
        // Uppercase, alphanumeric, max 15
        value = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
        break;
    }

    // 🔥 Force-correct value (works on mobile)
    input.value = value;
    this.IDProofNumber = value;
  }

  onIDProofNumberChange() {
    this.validateIDProofNumber();
  }

  onIdProofSelect(event: any) {
    this.idFileTouched = true;
    this.idFileError = '';
    this.idFile = null;

    const file = event.target.files[0];
    if (!file) return;

    if (!this.isValidImageType(file)) {
      this.idFileError = 'Only PNG or JPG files are allowed';
      event.target.value = '';
      return;
    }

    if (file.size < this.FILE_MIN_SIZE || file.size > this.FILE_MAX_SIZE) {
      this.idFileError = 'File size must be between 5 KB and 5 MB';
      event.target.value = '';
      return;
    }

    this.idFile = file;
  }

  private isValidImageType(file: File): boolean {
    return (
      file.type === 'image/png' ||
      file.type === 'image/jpeg'
    );
  }

  onPassportPhotoSelect(event: any) {
    this.passportPhotoTouched = true;
    this.passportPhotoError = '';
    this.passportPhoto = null;

    const file = event.target.files[0];
    if (!file) return;

    if (!this.isValidImageType(file)) {
      this.passportPhotoError = 'Only PNG or JPG files are allowed';
      event.target.value = '';
      return;
    }

    if (file.size < this.FILE_MIN_SIZE || file.size > this.FILE_MAX_SIZE) {
      this.passportPhotoError = 'File size must be between 5 KB and 5 MB';
      event.target.value = '';
      return;
    }

    this.passportPhoto = file;
  }

  onSignatureSelect(event: any) {
    this.signatureTouched = true;
    this.signatureFileError = '';
    this.signature = null;

    const file = event.target.files[0];
    if (!file) return;

    if (!this.isValidImageType(file)) {
      this.signatureFileError = 'Only PNG or JPG files are allowed';
      event.target.value = '';
      return;
    }

    if (file.size < this.FILE_MIN_SIZE || file.size > this.FILE_MAX_SIZE) {
      this.signatureFileError = 'File size must be between 5 KB and 5 MB';
      event.target.value = '';
      return;
    }

    this.signature = file;
  }

  ngOnInit() {
    this.MobileNumber = sessionStorage.getItem('loginMobile') || localStorage.getItem('mobile') || '';
  }

  // ---------------- CAMERA ----------------
  async startCamera() {
    this.cameraReady = false;
    this.cameraOpen = true;
    this.isCaptured = false;
    this.livePhoto = null;

    setTimeout(async () => {
      const video = this.videoRef.nativeElement;

      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: false
        });

        video.srcObject = this.stream;
        video.muted = true;
        video.playsInline = true;

        await video.play();

        // 🔴 WAIT until frames are ACTUALLY flowing
        const waitForFrame = () =>
          new Promise<void>(resolve => {
            const check = () => {
              if (video.videoWidth > 0 && video.videoHeight > 0) {
                resolve();
              } else {
                requestAnimationFrame(check);
              }
            };
            check();
          });

        await waitForFrame();

        this.cameraReady = true;
        console.log('Camera is fully ready');

      } catch (err) {
        alert('Camera permission denied');
        console.error(err);
      }
    }, 0);
  }
  async capturePhoto() {
    if (!this.stream || !this.cameraReady) {
      alert('Camera still warming up. Please wait.');
      return;
    }

    const track = this.stream.getVideoTracks()[0];
    const imageCapture = new ImageCapture(track);

    try {
      const blob = await imageCapture.takePhoto();

      if (!blob || blob.size === 0) {
        alert('Blank image captured. Try again.');
        return;
      }

      this.livePhoto = new File([blob], 'livephoto.jpg', { type: 'image/jpeg' });
      this.capturedPhotoUrl = URL.createObjectURL(blob);
      this.isCaptured = true;

      this.stopCamera();
      console.log('Captured OK:', blob.size);

    } catch (err) {
      console.error(err);
      alert('Failed to capture photo');
    }
  }

  stopCamera() {
    if (this.stream) this.stream.getTracks().forEach(track => track.stop());
    this.cameraOpen = false;
  }

  allowNumbersOnly(event: KeyboardEvent) {
    const charCode = event.charCode || event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) event.preventDefault();
  }

  trimStartingSpace(value: string): string {
    if (!value) return value;
    return value.replace(/^\s+/, '');
  }

  sanitizePincode(value: string): string {
    if (!value) return value;
    return value.replace(/\D/g, '').slice(0, 6);
  }

  allowOnlyLetters(event: KeyboardEvent) {
    const char = event.key;
    // Allow backspace, space, delete, arrow keys
    if (
      char === 'Backspace' ||
      char === 'Delete' ||
      char === 'ArrowLeft' ||
      char === 'ArrowRight' ||
      char === ' '
    ) {
      return;
    }
    // Allow only A–Z and a–z
    if (!/^[A-Za-z]$/.test(char)) {
      event.preventDefault();
    }
  }

  sanitizeName(value: string): string {
    if (!value) return value;

    return value
      .replace(/[^A-Za-z ]/g, '') // ❌ remove digits & special chars
      .replace(/^\s+/, '')        // ❌ remove starting spaces
      .replace(/\s{2,}/g, ' ');   // ❌ prevent multiple spaces
  }

  blockStartingSpace(event: KeyboardEvent, value: string) {
    if (event.key === ' ' && (!value || value.length === 0)) {
      event.preventDefault();
    }
  }
  isValidDOB(): boolean {
    if (!this.DateOfBirth) return false;

    const year = new Date(this.DateOfBirth).getFullYear();
    return year >= 1900 && year <= new Date().getFullYear();
  }

  validateQualification(): boolean {
    const value = this.Qualification?.trim();
    if (!value) return false;

    // Must contain at least one letter
    if (!/[A-Za-z]/.test(value)) {
      alert('Invalid Highest Qualification');
      return false;
    }
    return true;
  }

  onIDTypeChange() {
    this.IDProofNumber = '';
    this.IDProofNumberError = '';
  }
  // ---------------- FORM SUBMISSION ----------------
  onSubmit(form: NgForm) {

    form.control.markAllAsTouched();

    if (!form.valid) {
      this.focusFirstInvalidField(form);
      return;
    }

    if (!this.livePhoto) {
      this.livePhotoError = true;
      return;
    }

    this.livePhotoError = false;

    // ✅ LOCK BUTTON
    this.isSubmitting = true;

    const payload = {
      Name: this.Name,
      Email: this.Email,
      EmployeeCode: this.EmployeeCode,
      Department: this.Department,
      Designation: this.Designation,
      LivePhoto: this.livePhoto
    };

    this.registration.submitSignup(payload).subscribe({

      next: (res: any) => {

        if (res?.userId) {
          localStorage.setItem('userId', res.userId.toString());
        }

        alert('Registration successful!');

        localStorage.setItem('isRegistered', 'true');

        this.router.navigate(['/payments']);
      },

      error: (err) => {

        console.error(err);

        alert('Error submitting registration');

        this.isSubmitting = false;
      }
    });
  }
}
