import { Routes, CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Store } from './core/store';

const signedIn: CanActivateFn = () => !!inject(Store).user() || inject(Router).parseUrl('/auth/sign-in');
const ready: CanActivateFn = () =>
  !!inject(Store).user()?.consentAt || inject(Router).parseUrl('/onboarding');
const admin: CanActivateFn = () =>
  !!inject(Store).user()?.admin || inject(Router).parseUrl('/forbidden');
const member = [signedIn, ready];
const info = () => import('./features/info').then((m) => m.Info);
const account = () => import('./features/auth').then((m) => m.Account);
export const routes: Routes = [
  {
    path: '',
    title: 'Loving is Pupsible',
    loadComponent: () => import('./features/landing').then((m) => m.Landing),
  },
  ...['sign-in', 'register', 'reset'].map((path) => ({
    path: 'auth/' + path,
    title: 'Account · Loving is Pupsible',
    loadComponent: () => import('./features/auth').then((m) => m.Auth),
  })),
  { path: 'onboarding', title: 'Owner details', canActivate: [signedIn], loadComponent: account },
  { path: 'settings', title: 'Settings', canActivate: member, loadComponent: account },
  ...['messages', 'connections'].map((path) => ({
    path,
    title: 'Inbox',
    canActivate: member,
    loadComponent: () => import('./features/connections').then((m) => m.Inbox),
  })),
  ...['messages/:id', 'connections/:id'].map((path) => ({
    path,
    title: 'Conversation',
    canActivate: member,
    loadComponent: () => import('./features/connections').then((m) => m.Thread),
  })),
  {
    path: 'notifications',
    title: 'Notifications',
    canActivate: member,
    loadComponent: () => import('./features/connections').then((m) => m.Notifications),
  },
  ...['reports', 'users', 'dogs'].map((path) => ({
    path: 'admin/' + path,
    title: 'Moderation',
    canActivate: [...member, admin],
    loadComponent: () => import('./features/admin').then((m) => m.Admin),
  })),
  {
    path: 'discover',
    title: 'Discover dogs',
    loadComponent: () => import('./features/discovery').then((m) => m.Discovery),
  },
  {
    path: 'my-dogs',
    title: 'My dogs',
    canActivate: member,
    loadComponent: () => import('./features/discovery').then((m) => m.MyDogs),
  },
  ...['my-dogs/new', 'my-dogs/:id/edit'].map((path) => ({
    path,
    title: 'Dog details',
    canActivate: member,
    loadComponent: () => import('./features/dog-form').then((m) => m.DogForm),
  })),
  {
    path: 'dogs/:id',
    title: 'Dog profile',
    loadComponent: () => import('./features/profile').then((m) => m.Profile),
  },
  ...['help', 'terms', 'privacy', 'forbidden'].map((path) => ({
    path,
    title: path[0].toUpperCase() + path.slice(1) + ' · Loving is Pupsible',
    loadComponent: info,
  })),
  { path: '**', title: 'Page not found', loadComponent: info },
];
