import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';


@Component({
  selector: 'app-payments',
  imports: [],
  templateUrl: './payments.html',
  styleUrl: './payments.scss',
})
export class Payments {
  constructor(private router: Router, private route: ActivatedRoute) { }
  paymentconfirm() {    
      this.router.navigate(['/paymentconfirm']);    
  }
}
