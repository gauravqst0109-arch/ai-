import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Registrationservice {
  private apiUrl = environment.apiUrl;

  getUsernameByUserId(userId: number) {
    return this.http.get<{ userId: number; username: string }>(
      `${this.apiUrl}/UserName/${userId}/name`
    );
  }
  constructor(private http: HttpClient) { }
  submitSignup(payload: any): Observable<any> {
    const formData = new FormData();

    // -------- PERSONAL DETAILS --------
    formData.append('Name', payload.Name);
    formData.append('Email', payload.Email);
    formData.append('MobileNumber', payload.MobileNumber);
    formData.append('Gender', payload.Gender);
    formData.append('DateOfBirth', payload.DateOfBirth);
    formData.append('FatherName', payload.FatherName);
    formData.append('IsPhysicallyChallenged', payload.IsPhysicallyChallenged);
    formData.append('Category', payload.Category);
    // formData.append('Password', payload.Password);
    formData.append('CourseType', payload.CourseType);

    // -------- ADDRESS --------
    formData.append('Address', payload.Address);
    formData.append('City', payload.City);
    formData.append('State', payload.State);
    formData.append('Pincode', payload.Pincode);
    formData.append('Language', payload.Language);

    // -------- EDUCATION --------
    formData.append('Qualification', payload.Qualification);
    if (payload.QualificationCertificate) {
      formData.append(
        'QualificationCertificate',
        payload.QualificationCertificate,
        payload.QualificationCertificate.name
      );
    }

    // -------- IDENTITY --------
    formData.append('IDProofType', payload.IDProofType);
    formData.append('IDProofNumber', payload.IDProofNumber);

    if (payload.IDProofFile) {
      formData.append('IDProofFile', payload.IDProofFile, payload.IDProofFile.name);
    }
    if (payload.Photo) {
      formData.append('Photo', payload.Photo, payload.Photo.name);
    }
    if (payload.Signature) {
      formData.append('Signature', payload.Signature, payload.Signature.name);
    }
    if (payload.LivePhoto) {
      formData.append('LivePhoto', payload.LivePhoto, payload.LivePhoto.name);
    }

    formData.append('Status', 'Pending');

    // ✅ Debug
    for (const pair of (formData as any).entries()) {
      console.log(pair[0], pair[1]);
    }

    return this.http.post(`${this.apiUrl}/user/register`, formData);
  }

}
