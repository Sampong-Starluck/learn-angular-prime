import { Injectable, signal } from '@angular/core';
import {environment} from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class IdleService {
  private idleTimeout: any;
  private idleState = signal<'active' | 'idle'>('active');
  private idleTimeMs = environment.idleTimeout; // 5 minutes

  constructor() {
    this.resetTimer();
    this.registerEvents();
  }

  private registerEvents() {
    ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(event => {
      document.addEventListener(event, () => this.resetTimer());
    });
  }

  private resetTimer() {
    clearTimeout(this.idleTimeout);
    this.idleState.set('active');
    this.idleTimeout = setTimeout(() => {
      this.idleState.set('idle');
    }, this.idleTimeMs);
  }

  getIdleState() {
    return this.idleState();
  }
}
