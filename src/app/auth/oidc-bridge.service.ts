import { Injectable, signal } from '@angular/core';
import { AuthService as Auth0Service } from '@auth0/auth0-angular';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { appEnv } from '../config';
import { firstValueFrom } from 'rxjs';

interface ExchangeResponse {
    exists: boolean;
    token?: string;
    name?: string;
    email?: string;
}

interface CompleteProfilePayload {
    phone: string;
    hobbies: string[];
    [key: string]: unknown;
}

@Injectable({ providedIn: 'root' })
export class OidcBridgeService {
    backendJwt = signal<string | null>(this.getStoredJwt());
    lastIdToken: string | null = null;
    
    // User info from exchange response (for profile completion)
    userName = signal<string | null>(null);
    userEmail = signal<string | null>(null);

    constructor(private auth0: Auth0Service, private http: HttpClient, private router: Router) { }

    login() {
        return this.auth0.loginWithRedirect({
            authorizationParams: appEnv.auth0.authorizationParams
        });
    }

    async logout() {
        this.clearJwt();
        await this.auth0.logout({ logoutParams: { returnTo: window.location.origin } });
    }

    async handleCallbackAndExchange() {
        await this.auth0.handleRedirectCallback();
        const claims = await firstValueFrom(this.auth0.idTokenClaims$);
        const rawIdToken = claims?.__raw;
        this.lastIdToken = rawIdToken ?? null;

        if (!rawIdToken) {
            throw new Error('No ID token from Auth0; cannot proceed');
        }

        const res = await this.http
            .post<ExchangeResponse>(`${appEnv.api.baseUrl}/`, { id_token: rawIdToken })
            .toPromise();

        if (!res) throw new Error('No response from backend during exchange');

        if (res.exists && res.token) {
            this.storeJwt(res.token);
            await this.router.navigateByUrl('/');
            return;
        }

        // Store user info for profile completion page
        this.userName.set(res.name ?? null);
        this.userEmail.set(res.email ?? null);

        await this.router.navigateByUrl('/complete-profile');
    }

    async completeProfile(data: CompleteProfilePayload) {
        if (!this.lastIdToken) throw new Error('Missing ID token for profile completion');

        const res = await this.http
            .post<{ token: string }>(`${appEnv.api.baseUrl}/auth/complete-profile`, {
                id_token: this.lastIdToken,
                ...data
            })
            .toPromise();

        if (!res?.token) throw new Error('Profile completion failed');

        this.storeJwt(res.token);
        await this.router.navigateByUrl('/');
    }

    // idTokenClaims$ is used directly via firstValueFrom

    private getStoredJwt(): string | null {
        try {
            return localStorage.getItem(appEnv.storage.backendJwtKey);
        } catch {
            return null;
        }
    }

    private storeJwt(token: string) {
        try {
            localStorage.setItem(appEnv.storage.backendJwtKey, token);
            this.backendJwt.set(token);
        } catch {
            // no-op
        }
    }

    private clearJwt() {
        try {
            localStorage.removeItem(appEnv.storage.backendJwtKey);
            this.backendJwt.set(null);
        } catch {
            // no-op
        }
    }
}
