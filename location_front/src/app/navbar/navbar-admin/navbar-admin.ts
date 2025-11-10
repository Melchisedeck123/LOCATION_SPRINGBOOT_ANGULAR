import { Component, inject } from '@angular/core';
import { AuthService } from '../../login/service/AuthService';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar-admin',
  imports: [],
  templateUrl: './navbar-admin.html',
  styleUrl: './navbar-admin.css',
})
export class NavbarAdmin {
  private auth = inject(AuthService);
  private router = inject(Router);

  logout(){
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
