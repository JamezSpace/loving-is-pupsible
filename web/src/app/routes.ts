import {Routes, CanActivateFn,Router} from '@angular/router';
import {inject} from '@angular/core';
import {Store} from './core/store';

const signedIn:CanActivateFn=()=> !!inject(Store).user() || inject(Router).parseUrl('/auth/sign-in');
const ready:CanActivateFn=()=> !!inject(Store).user()?.consentAt || inject(Router).parseUrl('/onboarding');
const admin:CanActivateFn=()=> !!inject(Store).user()?.admin || inject(Router).parseUrl('/forbidden');
const member=[signedIn,ready];
export const routes:Routes=[
  {path:'',title:'Loving is Pupsible',loadComponent:()=>import('./features/landing').then(m=>m.Landing)},
  {path:'**',redirectTo:''}
];
