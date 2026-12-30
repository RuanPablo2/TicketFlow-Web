import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let backend: HttpTestingController;

  const token = (role: string) => `x.${btoa(JSON.stringify({ role, sub: 'ana@example.com' }))}.y`;

  beforeEach(() => {
    localStorage.removeItem('jwt_token');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => localStorage.removeItem('jwt_token'));

  it('should keep the token after the login', () => {
    service.login({ email: 'ana@example.com', password: '123456' }).subscribe();
    backend
      .expectOne((request) => request.url.endsWith('/auth/login'))
      .flush({ token: token('SUPPORT') });

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.getUserRole()).toBe('SUPPORT');
    expect(service.getUserEmail()).toBe('ana@example.com');
  });

  it('should forget the token after the logout', () => {
    localStorage.setItem('jwt_token', token('CLIENT'));
    service.logout();

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getUserRole()).toBeNull();
  });

  it('should have no role when the token is unreadable', () => {
    spyOn(console, 'error');
    localStorage.setItem('jwt_token', 'broken');

    expect(service.getUserRole()).toBeNull();
  });
});
