import { Component } from '@angular/core';
import { Footer } from "../footer/footer";
import { RouterOutlet } from "@angular/router";
import { NavbarAdmin } from "../navbar/navbar-admin/navbar-admin";

@Component({
  selector: 'app-admin-layout',
  imports: [Footer, RouterOutlet, NavbarAdmin],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout {

}
