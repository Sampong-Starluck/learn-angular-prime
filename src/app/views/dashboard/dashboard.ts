import { Component } from '@angular/core';
import {Card} from 'primeng/card';

@Component({
  selector: 'app-dashboard',
  imports: [
    Card
  ],
  standalone: true,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  username = 'Starluck'; // You can fetch this from AuthService later

  // constructor(private authService: AuthService, private router: Router) {}
  cards = Array.from({ length: 12 }).map((_, i) => ({
    title: `Simple Card ${i + 1}`,
    description: 'Lorem ipsum dolor sit amet...'
  }));
  logout() {
    // this.authService.logout();
    // this.router.navigateByUrl('/auth');
  }
}
