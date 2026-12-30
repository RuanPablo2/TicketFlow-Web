import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { ForgotPasswordComponent } from './forgot-password.component';

describe('ForgotPasswordComponent', () => {
  let authService: jasmine.SpyObj<AuthService>;

  const submit = (email: string) => {
    const fixture = TestBed.createComponent(ForgotPasswordComponent);
    fixture.componentInstance.forgotForm.setValue({ email });
    fixture.componentInstance.onSubmit();
    fixture.detectChanges();
    return fixture.nativeElement.textContent;
  };

  beforeEach(() => {
    authService = jasmine.createSpyObj('AuthService', ['forgotPassword']);
    TestBed.configureTestingModule({
      imports: [ForgotPasswordComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: AuthService, useValue: authService },
      ],
    });
  });

  it('should not send an invalid email', () => {
    expect(submit('ana')).toContain('Digite um e-mail válido.');

    expect(authService.forgotPassword).not.toHaveBeenCalled();
  });

  it('should not reveal whether the email exists', () => {
    const message = 'Se o e-mail estiver cadastrado, você receberá um link de recuperação.';

    authService.forgotPassword.and.returnValue(of({}));
    expect(submit('ana@example.com')).toContain(message);

    authService.forgotPassword.and.returnValue(throwError(() => new Error()));
    expect(submit('ana@example.com')).toContain(message);
  });
});
