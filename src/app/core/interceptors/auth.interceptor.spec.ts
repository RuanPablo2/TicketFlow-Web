import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    localStorage.setItem('jwt_token', 'token');
    router = jasmine.createSpyObj('Router', ['navigate'], { url: '/tickets/9' });
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: router },
        { provide: MatSnackBar, useValue: jasmine.createSpyObj('MatSnackBar', ['open']) },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => localStorage.removeItem('jwt_token'));

  it('should send the token', () => {
    http.get('/tickets').subscribe();

    expect(backend.expectOne('/tickets').request.headers.get('Authorization')).toBe('Bearer token');
  });

  it('should go back to the login when the session expires', () => {
    http.get('/tickets').subscribe({ error: () => {} });
    backend.expectOne('/tickets').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('jwt_token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledOnceWith(['/login'], {
      queryParams: { returnUrl: '/tickets/9' },
    });
  });

  it('should keep the session when the access is denied', () => {
    http.get('/tickets').subscribe({ error: () => {} });
    backend.expectOne('/tickets').flush(null, { status: 403, statusText: 'Forbidden' });

    expect(localStorage.getItem('jwt_token')).toBe('token');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
