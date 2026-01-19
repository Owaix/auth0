import { Routes } from '@angular/router';
import { AuthCallbackComponent } from './auth/auth-callback.component';
import { ProfileCompletionComponent } from './profile/profile-completion.component';

export const routes: Routes = [
	{ path: '', pathMatch: 'full', redirectTo: 'dashboard' },
	{ path: 'auth/callback', component: AuthCallbackComponent },
	{ path: 'complete-profile', component: ProfileCompletionComponent },
	{
		path: 'dashboard',
		loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
	},
	{ path: '**', redirectTo: 'dashboard' }
];
