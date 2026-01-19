export const appEnv = {
    auth0: {
        domain: 'dev-sls0ev8sbejc5n6q.us.auth0.com',
        clientId: 'C4LG1mOeZwntVjiBLahtA787Z3Hd4i6a',
        authorizationParams: {
            audience: 'https://carcentric-api.local',
            scope: 'openid profile email'
        },
        redirectUri: typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : 'http://localhost:4200/auth/callback'
    },
    api: {
        baseUrl: 'https://horrible-monocular-ione.ngrok-free.dev/api/chat/check'
    },
    storage: {
        backendJwtKey: 'app_backend_jwt'
    }
};