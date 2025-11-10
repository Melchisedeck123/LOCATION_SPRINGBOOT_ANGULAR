import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-terms',
  imports: [],
  templateUrl: './terms.html',
  styleUrl: './terms.css',
})
export class Terms {
  private router = inject(Router);

  register() {
    this.router.navigate(['/register']);
  }

  connect() {
    this.router.navigate(['/login']);
  }

}
