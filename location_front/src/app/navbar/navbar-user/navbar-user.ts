import { Component, inject } from '@angular/core';
import { AuthService } from '../../login/service/AuthService';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar-user',
  imports: [],
  templateUrl: './navbar-user.html',
  styleUrl: './navbar-user.css',
})
export class NavbarUser {
  private auth = inject(AuthService);
  private router = inject(Router);

  logout(){
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
