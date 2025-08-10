import {Component} from '@angular/core';
import {AuthService} from '../../core/service/auth.service';
import {DynamicDialogConfig, DynamicDialogRef} from 'primeng/dynamicdialog';
import {MessageService} from 'primeng/api';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-relogin-dialog',
  imports: [
    FormsModule
  ],
  templateUrl: './relogin-dialog.html',
  styleUrl: './relogin-dialog.css'
})
export class ReloginDialog {
  username = '';
  password = '';

  constructor(
    private auth: AuthService,
    private ref: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private messageService: MessageService
  ) {
  }

  onLogin(): void {
    this.auth.login(this.username, this.password).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Logged in successfully',
          detail: 'Please continue on what you\'re working',
          life: 2000
        });
        this.ref.close(true);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Login Failed',
          detail: 'Invalid credentials.',
          life: 3000
        });
      }
    });
  }
}
