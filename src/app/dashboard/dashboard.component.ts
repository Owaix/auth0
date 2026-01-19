import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OidcBridgeService } from '../auth/oidc-bridge.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="wrap">
      <h2>Dashboard</h2>
      <p>
        Backend JWT: <strong>{{ (bridge.backendJwt() ? 'Present' : 'Missing') }}</strong>
      </p>
      <div class="actions">
        <button (click)="login()">Login with Auth0</button>
        <button (click)="logout()">Logout</button>
      </div>
      <p class="hint">Use login to start Auth0 redirect flow.</p>
    </div>
  `,
  styles: [
    `
      .wrap { max-width: 720px; margin: 2rem auto; padding: 1rem; }
      .actions { display: flex; gap: 1rem; margin-top: 1rem; }
      button { padding: 0.5rem 1rem; }
      .hint { color: #666; }
    `
  ]
})
export class DashboardComponent {
  bridge = inject(OidcBridgeService);

  login() {
    this.bridge.login();
  }

  logout() {
    this.bridge.logout();
  }
}
