import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Registrationservice } from '../regservice/registrationservice';
import { Stepper } from '../stepper/stepper';

@Component({
  selector: 'app-passwordsuccesfully',
  imports: [CommonModule, FormsModule, RouterModule,Stepper],
  templateUrl: './passwordsuccesfully.html',
  styleUrls: ['./passwordsuccesfully.scss'], // <-- corrected
})
export class Passwordsuccesfully {
  constructor(private router: Router, private registration: Registrationservice) { }

  enteryouraddress() {
    // If needed, you can save any additional data here, e.g.,
    // this.registration.setStepData('someStep', someData);

    // Navigate to Enter Your Address page
    this.router.navigate(['/enteryouraddress']);
  }
}
