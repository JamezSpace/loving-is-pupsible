import {Routes, CanActivateFn,Router} from '@angular/router';
import {inject} from '@angular/core';
import {Store} from './core/store';

const signedIn:CanActivateFn=()=> !!inject(Store).user() || inject(Router).parseUrl('/auth/sign-in');
const ready:CanActivateFn=()=> !!inject(Store).user()?.consentAt || inject(Router).parseUrl('/onboarding');
const admin:CanActivateFn=()=> !!inject(Store).user()?.admin || inject(Router).parseUrl('/forbidden');
const member=[signedIn,ready];
const info=()=>import('./features/info').then(m=>m.Info);
const account=()=>import('./features/auth').then(m=>m.Account);
export const routes:Routes=[
  {path:'',title:'Loving is Pupsible',loadComponent:()=>import('./features/landing').then(m=>m.Landing)},
  ...['sign-in','register','reset'].map(path=>({path:'auth/'+path,title:'Account · Loving is Pupsible',loadComponent:()=>import('./features/auth').then(m=>m.Auth)})),
  {path:'onboarding',title:'Owner details',canActivate:[signedIn],loadComponent:account},
  {path:'settings',title:'Settings',canActivate:member,loadComponent:account},
  ...['help','terms','privacy','forbidden'].map(path=>({path,title:path[0].toUpperCase()+path.slice(1)+' · Loving is Pupsible',loadComponent:info})),
  {path:'**',title:'Page not found',loadComponent:info}
];
