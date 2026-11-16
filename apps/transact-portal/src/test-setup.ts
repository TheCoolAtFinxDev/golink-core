import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { beforeEach } from 'vitest';
import { rootReducer } from './app/store';

// The admin theme's components are NgModule-declared and their generated
// specs declare them in isolation. Provide the app-wide services they rely
// on (store with the real reducers, translations, router, HttpClient), and
// render shallowly so third-party elements (ngb-*, lord-icon, formGroup
// bindings) don't need their modules. Specs can still add their own
// imports/providers on top — TestBed merges configuration.
beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [StoreModule.forRoot(rootReducer), TranslateModule.forRoot()],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
  });
});
