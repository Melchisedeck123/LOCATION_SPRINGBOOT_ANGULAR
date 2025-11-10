import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarUser } from "../navbar/navbar-user/navbar-user";
import { Footer } from "../footer/footer";

@Component({
  selector: 'app-user-layout',
  imports: [RouterOutlet, NavbarUser, Footer],
  templateUrl: './user-layout.html',
  styleUrl: './user-layout.css',
})
export class UserLayout {

}
