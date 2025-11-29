import { Routes } from '@angular/router';
import { Uploaded } from './components/uploaded/uploaded';
import { NotUploaded } from './components/not-uploaded/not-uploaded';

export const routes: Routes = [
    { path: '', redirectTo: 'uploaded', pathMatch: 'full' },
    {path:'uploaded',component:Uploaded},
    {path:'not-uploaded',component:NotUploaded}
];
