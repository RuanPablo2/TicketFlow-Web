import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let authService: jasmine.SpyObj<AuthService>;
  let navigate: jasmine.Spy;

  beforeEach(() => {
    authService = jasmine.createSpyObj('AuthService', ['login']);
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: AuthService, useValue: authService },
      ],
    });
    navigate = spyOn(TestBed.inject(Router), 'navigate');
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should not send an empty form', () => {
    component.onSubmit();

    expect(authService.login).not.toHaveBeenCalled();
  });

  for (const role of ['CLIENT', 'SUPPORT', 'ADMIN'] as const) {
    it(`should enter with the demo account of ${role}`, () => {
      authService.login.and.returnValue(of({}));
      component.loginAsDemo(role);

      expect(authService.login).toHaveBeenCalledTimes(1);
      expect(navigate).toHaveBeenCalledOnceWith(['/tickets']);
    });
  }

  it('should show a message when the credentials are wrong', () => {
    authService.login.and.returnValue(throwError(() => new Error()));
    component.loginForm.setValue({ email: 'ana@example.com', password: '123456' });
    component.onSubmit();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('E-mail ou senha inválidos');
    expect(navigate).not.toHaveBeenCalled();
  });
});
