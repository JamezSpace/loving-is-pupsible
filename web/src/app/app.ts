import { Component, inject, signal } from '@angular/core';
import {
  NavigationEnd,
  NavigationError,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { Store } from './core/store';
import { Icon } from './shared/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  template: ` <a class="skip" href="#content">Skip to content</a>
    <header [class.home]="home()">
      <div class="wrap bar" (focusout)="closeIfOutside($event)">
        <a routerLink="/" class="brand"><img src="/paw.svg" alt="" />Loving is Pupsible</a>
        <nav class="desktop">
          @if (s.user()?.consentAt) {
            @for (n of nav; track n.url) {
              <a [routerLink]="n.url" routerLinkActive="active">{{ n.label }}</a>
            }
          } @else {
            <a routerLink="/discover" routerLinkActive="active">Discover dogs</a>
            <a routerLink="/" fragment="how">How it works</a>
            <a routerLink="/" fragment="safety">Safety & care</a>
          }
        </nav>
        <div class="actions">
          @if (s.user(); as me) {
            @if (me.consentAt) {
              <a class="icon-btn" routerLink="/notifications" aria-label="Notifications"
                ><i-pup name="bell" />
                @if (unread()) {
                  <b class="dot"></b>
                }
              </a>
            }
            <button
              class="avatar"
              aria-label="Account menu"
              [attr.aria-expanded]="menu()"
              (click)="menu.set(!menu())"
            >
              {{ me.name[0] || '?' }}
            </button>
          } @else {
            <a routerLink="/auth/sign-in" class="desktop">Sign in</a>
            <a routerLink="/auth/register" class="btn primary">Get started <i-pup name="arrow" /></a>
            <button
              class="mobile icon-btn"
              aria-label="Menu"
              [attr.aria-expanded]="menu()"
              (click)="menu.set(!menu())"
            >
              <i-pup name="menu" />
            </button>
          }
        </div>
        @if (menu()) {
          <div class="scrim" (click)="menu.set(false)"></div>
          <nav class="dropdown" (click)="menu.set(false)">
            @if (s.user(); as me) {
              <strong>{{ me.name }} · Demo</strong>
              @if (me.consentAt) {
                <a routerLink="/settings">Settings</a><a routerLink="/notifications">Notifications</a>
              }
              @if (me.admin) {
                <a routerLink="/admin/reports">Moderation</a>
              }
              <button (click)="logout()">Sign out</button>
            } @else {
              <a routerLink="/auth/sign-in">Sign in</a><a routerLink="/discover">Discover dogs</a>
              <a routerLink="/" fragment="how">How it works</a
              ><a routerLink="/" fragment="safety">Safety & care</a>
            }
            <a routerLink="/help">Help</a>
          </nav>
        }
      </div>
    </header>
    @if (!online()) {
      <div class="notice" role="status">Offline · Only local demo data is available.</div>
    }
    @if (s.error()) {
      <div role="alert" class="notice error">
        {{ s.error() }} <button (click)="s.error.set('')">Dismiss</button>
      </div>
    }
    @if (!home()) {
      <small class="demo">Demo · Fictional profiles and changes saved in this tab only</small>
    }
    @if (router.currentNavigation()) {
      <progress aria-label="Loading page"></progress>
    }
    <main id="content" tabindex="-1"><router-outlet /></main>
    <footer [class.has-nav]="s.user()?.consentAt">
      <div class="wrap between">
        <a routerLink="/" class="brand"><img src="/paw.svg" alt="" />Loving is Pupsible</a>
        <nav>
          <a routerLink="/help">Help</a><a routerLink="/privacy">Privacy</a
          ><a routerLink="/terms">Terms</a>
        </nav>
      </div>
    </footer>
    @if (s.user()?.consentAt) {
      <nav class="mobile bottom">
        @for (n of nav; track n.url) {
          <a [routerLink]="n.url" routerLinkActive="active"><i-pup [name]="n.icon" />{{ n.label }}</a>
        }
      </nav>
    }`,
  host: {
    '(document:keydown.escape)': 'menu.set(false)',
    '(window:offline)': 'online.set(false)',
    '(window:online)': 'online.set(true)',
  },
})
export class App {
  s = inject(Store);
  router = inject(Router);
  menu = signal(false);
  home = signal(true);
  online = signal(navigator.onLine);
  nav = [
    { url: '/discover', label: 'Discover', icon: 'search' },
    { url: '/my-dogs', label: 'My Dogs', icon: 'dogs' },
    { url: '/connections', label: 'Connections', icon: 'connections' },
    { url: '/messages', label: 'Messages', icon: 'messages' },
  ] as const;
  constructor() {
    this.router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        this.home.set(e.urlAfterRedirects.split(/[?#]/)[0] === '/');
        this.menu.set(false);
      }
      if (e instanceof NavigationError)
        this.s.error.set('This page could not load. Check your connection and try again.');
    });
  }
  closeIfOutside(event: FocusEvent) {
    if (
      event.relatedTarget instanceof Node &&
      !(event.currentTarget as HTMLElement).contains(event.relatedTarget)
    )
      this.menu.set(false);
  }
  unread() {
    return this.s.activity().some((a) => !a.read);
  }
  logout() {
    if (this.s.change((s) => (s.session = ''))) this.router.navigateByUrl('/auth/sign-in');
  }
}
