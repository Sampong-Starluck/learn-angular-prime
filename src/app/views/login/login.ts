import { Component } from '@angular/core';
import {Card} from 'primeng/card';
import {InputText} from 'primeng/inputtext';
import {Password} from 'primeng/password';
import {Router} from '@angular/router';
import {FormsModule} from '@angular/forms';
import {Button} from 'primeng/button';
import {AuthService} from '../../core/service/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    InputText,
    Password,
    FormsModule,
    Button
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  username = '';
  password = '';

  constructor(private router: Router, private authService: AuthService ) {}

  login() {
    console.log('login');
    this.authService.login(this.username, this.password).subscribe({
      next: () => {
        this.router.navigate(['']);
      },
      error: () => {
        alert('Invalid credentials');
      }
    });
  }
}
