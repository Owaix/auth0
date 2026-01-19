# Auth0

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.1.0.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Auth0 Angular Integration

This app integrates Auth0 login in the Angular frontend while keeping a Node.js backend as the source of truth. The backend issues its own JWT and all protected APIs continue to require the backend JWT.

### Flow Overview

- User clicks "Login with Auth0" in the dashboard.
- Angular redirects to Auth0 for authentication.
- After redirect back to `/auth/callback`, Angular extracts the Auth0 ID token and calls the backend to exchange it for a backend JWT.
- Backend checks if the user exists (by `sub` or email). If yes, it returns the backend JWT. If not, the frontend navigates to `/complete-profile` to collect required fields. After saving, the backend returns a backend JWT.
- Angular stores the backend JWT and continues to call protected APIs with it.

### Frontend Config

Update [src/app/config.ts](src/app/config.ts) with your Auth0 and backend settings:

```ts
export const appEnv = {
	auth0: {
		domain: 'YOUR_AUTH0_DOMAIN',
		clientId: 'YOUR_AUTH0_CLIENT_ID',
		authorizationParams: {
    	audience: 'https://carcentric-api.local', // 👈 MUST MATCH API identifier
			scope: 'openid profile email'
		},
		redirectUri: typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : 'http://localhost:4200/auth/callback'
	},
	api: { baseUrl: 'http://localhost:3000' },
	storage: { backendJwtKey: 'app_backend_jwt' }
};
```

The `JwtInterceptor` attaches the backend JWT to all requests targeting `api.baseUrl`.

### Backend Contract

Implement these endpoints in your Node.js API:

1. `POST /auth/oidc/login`
	 - Request body: `{ id_token: string }`
	 - Steps:
		 - Verify the Auth0 ID token (RS256/JWKs) and extract claims (`sub`, `email`, `name`, etc.).
		 - Lookup user by Auth0 `sub` or email.
		 - If exists: issue backend JWT and return `{ exists: true, token: '<backend-jwt>' }`.
		 - If not exists: return `{ exists: false }`.

2. `POST /auth/complete-profile`
	 - Request body: `{ id_token: string, phone: string, hobbies: string[] }`
	 - Steps:
		 - Verify the ID token again to ensure identity.
		 - Create user record with required fields and store Auth0 `sub`.
		 - Issue backend JWT and return `{ token: '<backend-jwt>' }`.

Recommended backend JWT claims: `sub` = your internal user ID, plus roles/permissions as needed.

#### Sample Node.js (Express) outline

```js
import express from 'express';
import jwt from 'jsonwebtoken';
import jwksRsa from 'jwks-rsa';
import { expressjwt } from 'express-jwt';

// Verify Auth0 ID token via JWKS
const checkAuth0IdToken = expressjwt({
	issuer: 'https://YOUR_AUTH0_DOMAIN/',
	algorithms: ['RS256'],
	secret: jwksRsa.expressJwtSecret({
		jwksUri: 'https://YOUR_AUTH0_DOMAIN/.well-known/jwks.json',
		cache: true,
		rateLimit: true,
		jwksRequestsPerMinute: 10
	})
});

const app = express();
app.use(express.json());

// Exchange endpoint (simplified outline)
app.post('/auth/oidc/login', async (req, res) => {
	const { id_token } = req.body || {};
	if (!id_token) return res.status(400).json({ error: 'missing id_token' });
	try {
		// TODO: Verify `id_token` and get claims
		const claims = {/* sub: 'auth0|...', email: 'user@example.com' */};
		const user = await findUserBySubOrEmail(claims.sub, claims.email);
		if (user) {
			const backendJwt = jwt.sign({ sub: user.id, roles: user.roles }, process.env.JWT_SECRET, { expiresIn: '1h' });
			return res.json({ exists: true, token: backendJwt });
		}
		return res.json({ exists: false });
	} catch (e) {
		return res.status(401).json({ error: 'invalid id_token' });
	}
});

app.post('/auth/complete-profile', async (req, res) => {
	const { id_token, phone, hobbies } = req.body || {};
	if (!id_token) return res.status(400).json({ error: 'missing id_token' });
	try {
		// TODO: Verify `id_token`, create user and issue backend JWT
		const user = await createUser({ /* ... */ });
		const backendJwt = jwt.sign({ sub: user.id, roles: user.roles }, process.env.JWT_SECRET, { expiresIn: '1h' });
		return res.json({ token: backendJwt });
	} catch (e) {
		return res.status(400).json({ error: 'profile completion failed' });
	}
});
```

All other protected APIs should validate the backend JWT you issue (e.g., via a middleware using your `JWT_SECRET`).

### Run

1. Install deps:

```bash
npm install
```

2. Start Angular dev server:

```bash
npm start
```

3. Backend should run locally at `http://localhost:3000` with the endpoints above.

### Notes

- Auth0 is used only for identity verification; the backend remains the source of truth and issues JWTs.
- The frontend stores only the backend JWT (key: `app_backend_jwt`) and uses it for API calls.
- The Auth0 access/ID tokens are not used to call your backend APIs directly.
