import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAuth0 } from '@auth0/auth0-angular';

import { routes } from './app.routes';
import { appEnv } from './config';
import { jwtInterceptor } from './auth/jwt-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    provideAuth0({
      domain: 'dev-sls0ev8sbejc5n6q.us.auth0.com',
      clientId: 'C4LG1mOeZwntVjiBLahtA787Z3Hd4i6a',
      authorizationParams: {
        ...appEnv.auth0.authorizationParams,
        redirect_uri: appEnv.auth0.redirectUri
      },
      useRefreshTokens: true,
      cacheLocation: 'localstorage'
    })
  ]
};