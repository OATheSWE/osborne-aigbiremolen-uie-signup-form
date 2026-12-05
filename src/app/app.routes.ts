import { Routes } from '@angular/router';
import { Signup } from './signup/signup';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Signup },
  { path: '**', redirectTo: '' },
];
