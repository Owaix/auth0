import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OidcBridgeService } from '../auth/oidc-bridge.service';

@Component({
  selector: 'app-profile-completion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container">
      <h2>Complete Your Profile</h2>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>
          Name
          <input [value]="bridge.userName() ?? ''" readonly class="readonly" />
        </label>

        <label>
          Email
          <input [value]="bridge.userEmail() ?? ''" readonly class="readonly" />
        </label>

        <label>
          Phone
          <input formControlName="phone" placeholder="e.g. +1 555 123 4567" />
        </label>

        <label>
          Hobbies (comma-separated)
          <input formControlName="hobbies" placeholder="e.g. hiking, chess" />
        </label>

        <button type="submit" [disabled]="form.invalid || submitting">Save & Continue</button>
      </form>

      <p *ngIf="error" class="error">{{ error }}</p>
    </div>
  `,
  styles: [
    `
    .container { max-width: 520px; margin: 2rem auto; padding: 1rem; }
    form { display: grid; gap: 1rem; }
    label { display: grid; gap: 0.5rem; }
    input { padding: 0.5rem; }
    input.readonly { background-color: #f5f5f5; color: #666; cursor: not-allowed; border: 1px solid #ddd; }
    .error { color: #c00; }
    `
  ]
})
export class ProfileCompletionComponent {
  private fb = inject(FormBuilder);
  bridge = inject(OidcBridgeService);  // public for template access

  submitting = false;
  error: string | null = null;

  form = this.fb.group({
    phone: ['', [Validators.required, Validators.minLength(6)]],
    hobbies: ['', [Validators.required]]
  });

  async submit() {
    this.error = null;
    this.submitting = true;
    try {
      const phone = this.form.value.phone ?? '';
      const hobbiesInput = (this.form.value.hobbies ?? '') as string;
      const hobbies = hobbiesInput
        .split(',')
        .map((h) => h.trim())
        .filter((h) => !!h);
      await this.bridge.completeProfile({ phone, hobbies });
    } catch (err: any) {
      this.error = err?.message ?? 'Failed to complete profile';
    } finally {
      this.submitting = false;
    }
  }
}
