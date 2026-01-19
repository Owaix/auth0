import { Component, OnInit } from '@angular/core';
import { OidcBridgeService } from './oidc-bridge.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-auth-callback',
  standalone: true,
  template: `
    <div style="padding:2rem;">
      <h2>Finalizing login...</h2>
      <p>Please wait while we verify your identity.</p>
    </div>
  `
})
export class AuthCallbackComponent implements OnInit {
  private callbackHandled = false;

  constructor(private bridge: OidcBridgeService, private router: Router) {}

  ngOnInit() {
    // Only process callback if there are Auth0 callback params in the URL
    const params = new URLSearchParams(window.location.search);
    const hasCallbackParams = params.has('code') && params.has('state');

    if (!hasCallbackParams) {
      console.warn('No Auth0 callback params found, redirecting to dashboard');
      this.router.navigateByUrl('/dashboard');
      return;
    }

    if (this.callbackHandled) {
      return;
    }
    this.callbackHandled = true;

    this.bridge
      .handleCallbackAndExchange()
      .catch((err) => {
        console.error('Auth callback error', err);
        this.router.navigateByUrl('/dashboard');
      });
  }
}
