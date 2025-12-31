import { Component } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';

import { RegistrationForm } from './components/registration-form/registration-form';
import { RegistrationList } from './components/registration-list/registration-list';
import { Alert } from './components/shared/alert/alert';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule,
    RegistrationForm,
    RegistrationList,
    Alert
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App { }