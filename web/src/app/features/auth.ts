import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '../core/store';
import { locations, Owner } from '../core/models';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  template: ` <section class="wrap compact page">
    <div class="panel stack">
      <div class="center">
        <img src="/paw.svg" width="48" alt="" />
        <h1>{{ title }}</h1>
      </div>
      @if (mode === 'sign-in') {
        <label
          >Try a demo account
          <select #account>
            @for (o of s.state().owners; track o.id) {
              <option [value]="o.id">{{ o.name || o.email }}{{ o.admin ? ' · Admin' : '' }}</option>
            }
          </select>
        </label>
        <button class="btn primary wide" (click)="enter(s.owner(account.value))">
          Continue as demo user
        </button>
        <small
          >Try Tola for an incoming request and an active chat. Switch users by signing out in this
          tab.</small
        >
      }
      @if (mode === 'reset') {
        <form [formGroup]="form" (ngSubmit)="reset()" class="stack">
          <label>Email<input type="email" formControlName="email" /></label>
          <button class="btn primary">Preview reset request</button>
        </form>
        @if (sent()) {
          <p class="notice" role="status">
            Reset preview complete. Email delivery is off. Choose your account on the sign-in screen to
            return.
          </p>
        }
        <a routerLink="/auth/sign-in">Back to sign in</a>
      } @else {
        <form
          class="stack"
          [class.divider]="mode === 'sign-in'"
          [formGroup]="form"
          (ngSubmit)="submit()"
        >
          <small
            >Use fictional details only. This preview checks email format and discards passwords. Anyone
            in this tab can switch accounts.</small
          >
          <label
            >Email<input
              formControlName="email"
              type="email"
              autocomplete="off"
              placeholder="owner@example.test"
          /></label>
          <label
            >Demo password<input
              formControlName="password"
              type="password"
              autocomplete="new-password"
              placeholder="At least 8 characters"
          /></label>
          @if (mode === 'sign-in') {
            <a routerLink="/auth/reset">Forgot password?</a>
          }
          <button class="btn primary wide">
            {{ mode === 'sign-in' ? 'Sign in' : 'Create account' }}
          </button>
          <button type="button" class="btn wide" (click)="google()">Preview Google sign-in</button>
        </form>
        @if (mode === 'sign-in') {
          <span>New here? <a routerLink="/auth/register">Create an account</a></span>
        } @else {
          <span>Already registered? <a routerLink="/auth/sign-in">Sign in</a></span>
        }
      }
      @if (error()) {
        <span class="danger" role="alert">{{ error() }}</span>
      }
    </div>
  </section>`,
})
export class Auth {
  s = inject(Store);
  router = inject(Router);
  mode = inject(ActivatedRoute).snapshot.url.at(-1)!.path;
  title =
    this.mode === 'reset'
      ? 'Reset password'
      : this.mode === 'sign-in'
        ? 'Welcome back'
        : 'Create an account';
  error = signal('');
  sent = signal(false);
  form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.minLength(8)],
  });
  reset() {
    this.sent.set(this.form.controls.email.valid);
    this.error.set(this.sent() ? '' : 'Enter a valid email address.');
  }
  submit() {
    const { email, password } = this.form.getRawValue();
    if (this.form.invalid || !password) {
      this.error.set('Enter a valid demo email and at least 8 characters for the password.');
      return;
    }
    const emailKey = email.toLowerCase();
    const owner = this.s.state().owners.find((o) => o.email === emailKey);
    if (this.mode === 'sign-in') {
      if (owner) this.enter(owner);
      else this.error.set('No demo account found. Create one first.');
    } else if (owner) this.error.set('That account already exists in this tab.');
    else this.create(emailKey, false);
  }
  google() {
    const email = 'google-demo@example.test';
    const owner = this.s.state().owners.find((o) => o.email === email);
    if (owner) this.enter(owner);
    else this.create(email, true);
  }
  create(email: string, verified: boolean) {
    this.enter({ id: crypto.randomUUID(), email, name: '', city: 'Ibadan', verified, blocked: [] });
  }
  enter(o: Owner) {
    if (this.s.signIn(o))
      this.router.navigateByUrl(!o.consentAt ? '/onboarding' : o.admin ? '/admin/reports' : '/discover');
  }
}

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  template: ` <section class="wrap compact page">
    <h1>{{ setup ? 'Tell us about you' : 'Settings' }}</h1>
    <form [formGroup]="form" class="panel stack" (ngSubmit)="save()">
      <label>Display name<input formControlName="name" maxlength="50" /></label>
      <label
        >City and state<select formControlName="city">
          @for (l of places; track l.city) {
            <option [value]="l.city">{{ l.city }}, {{ l.state }}</option>
          }
        </select></label
      >
      @if (setup) {
        <label><input formControlName="adult" type="checkbox" />I am at least 18 years old.</label>
        <label
          ><input formControlName="accept" type="checkbox" /><span
            >I accept the <a target="_blank" routerLink="/terms">terms</a> and
            <a target="_blank" routerLink="/privacy">privacy notice</a>.</span
          ></label
        >
      }
      <div class="tint-panel">
        <strong>{{ me.email }}</strong
        ><br />
        @if (s.user()?.verified) {
          Email verified in demo
        } @else {
          <p>Verify your email before publishing a dog or sending requests.</p>
          <button type="button" class="btn" (click)="s.update({ verified: true })">
            Simulate email verification
          </button>
        }
      </div>
      <button class="btn primary">{{ setup ? 'Continue' : 'Save changes' }}</button>
      @if (note()) {
        <span role="status">{{ note() }}</span>
      }
    </form>
    @if (!setup) {
      <div class="panel stack">
        <h2>Privacy & safety</h2>
        <span
          >Other owners can see your display name and your published dogs’ cities. Email addresses stay
          off profiles.</span
        >
        <a routerLink="/privacy">Privacy notice</a>
        <h3>Blocked owners</h3>
        @for (id of s.user()?.blocked ?? []; track id) {
          <div class="between">
            {{ s.owner(id).name }}<button class="btn" (click)="unblock(id)">Unblock</button>
          </div>
        } @empty {
          <span>No blocked owners.</span>
        }
        <small>Unblocking won’t reopen closed conversations.</small>
      </div>
      <div class="panel stack">
        <h2>Account</h2>
        @if (s.user()?.deletion) {
          <span>Deletion request recorded locally. No request was sent.</span>
        } @else {
          <button class="danger" (click)="deletion.showModal()">Request account deletion</button>
        }
        <button (click)="clear.showModal()">Reset all demo data</button>
      </div>
      <dialog #deletion>
        <h3>Request account deletion?</h3>
        <p>This only simulates a request. To erase data in this tab, reset the demo.</p>
        <div class="actions">
          <button class="btn" (click)="deletion.close()">Cancel</button
          ><button (click)="s.update({ deletion: true }); deletion.close()">Request deletion</button>
        </div>
      </dialog>
      <dialog #clear>
        <h3>Reset this tab?</h3>
        <p>This erases all local accounts, photos, requests and messages you added.</p>
        <div class="actions">
          <button class="btn" (click)="clear.close()">Cancel</button
          ><button class="danger" (click)="reset()">Erase demo data</button>
        </div>
      </dialog>
    }
  </section>`,
})
export class Account {
  s = inject(Store);
  router = inject(Router);
  me = this.s.user()!;
  places = locations;
  setup = !this.me.consentAt;
  note = signal('');
  form = inject(FormBuilder).nonNullable.group({
    name: this.me.name,
    city: this.me.city,
    adult: !this.setup,
    accept: !this.setup,
  });
  save() {
    const { name, city, adult, accept } = this.form.getRawValue();
    if (!name.trim() || !adult || !accept) {
      this.note.set('Enter a display name and confirm all required details.');
      return;
    }
    if (this.s.update({ name: name.trim(), city, consentAt: this.me.consentAt ?? Date.now() })) {
      if (this.setup) this.router.navigateByUrl('/my-dogs');
      else this.note.set('Changes saved.');
    }
  }
  unblock(id: string) {
    this.s.update({ blocked: this.s.user()!.blocked.filter((b) => b !== id) });
  }
  reset() {
    this.s.clear();
    this.router.navigateByUrl('/');
  }
}
