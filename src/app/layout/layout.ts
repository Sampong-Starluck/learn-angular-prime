import { Component, OnInit } from '@angular/core';
import {Router, RouterOutlet} from '@angular/router';
import { MegaMenuItem } from 'primeng/api';
import { MegaMenuModule } from 'primeng/megamenu';
import { ButtonModule } from 'primeng/button';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import {AuthService} from '../core/service/auth.service';
import {AuthState} from '../store/auth/auth.reducer';
import {selectUser} from '../store/auth/auth.selector';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, MegaMenuModule, ButtonModule, RouterOutlet],
  templateUrl: './layout.html',
  styleUrls: ['./layout.css']
})
export class Layout implements OnInit {
  // Reactive auth state
  isLoggedIn!: () => boolean; // Signal from AuthService
  user$!: Observable<any>;    // Observable from NgRx store

  // Menu state
  menuItems: MegaMenuItem[] = [];
  isHorizontal = true;

  constructor(
    private auth: AuthService,
    private store: Store<{ auth: AuthState }>,
    private router: Router
  ) {}

  ngOnInit() {
    // ✅ Initialize reactive state AFTER DI
    this.isLoggedIn = this.auth.isLoggedIn;
    this.user$ = this.store.select(selectUser);

    // Load menu layout preference
    const saved = localStorage.getItem('menuLayout');
    this.isHorizontal = saved ? saved === 'horizontal' : true;

    // Build menu
    this.menuItems = [
      { label: 'Dashboard', icon: 'pi pi-th-large', routerLink: '/' },
      { label: 'Customer', icon: 'pi pi-users', routerLink: '/customer' },
      {
        label: 'Reports',
        icon: 'pi pi-chart-line',
        items: [
          [
            { label: 'Sales', icon: 'pi pi-dollar', routerLink: '/reports/sales' },
            { label: 'Analytics', icon: 'pi pi-chart-bar', routerLink: '/reports/analytics' }
          ]
        ]
      },
      {
        label: this.isHorizontal ? 'Switch to Vertical' : 'Switch to Horizontal',
        icon: 'pi pi-exchange',
        command: () => this.toggleMenuLayout()
      }
    ];
  }

  toggleMenuLayout() {
    this.isHorizontal = !this.isHorizontal;
    localStorage.setItem(
      'menuLayout',
      this.isHorizontal ? 'horizontal' : 'vertical'
    );

    // Update toggle button label
    const toggleItem = this.menuItems.find(item => item.icon === 'pi pi-exchange');
    if (toggleItem) {
      toggleItem.label = this.isHorizontal
        ? 'Switch to Vertical'
        : 'Switch to Horizontal';
    }
  }

  async logout() {
    this.auth.logout();
    await this.router.navigate(['/auth']);
  }
}
