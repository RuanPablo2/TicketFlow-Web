import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { ResetPasswordComponent } from './reset-password.component';

describe('ResetPasswordComponent', () => {
  let authService: jasmine.SpyObj<AuthService>;

  const create = (queryParams: Record<string, string>) => {
    TestBed.configureTestingModule({
      imports: [ResetPasswordComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: AuthService, useValue: authService },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } },
        },
      ],
    });
    const fixture = TestBed.createComponent(ResetPasswordComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  };

  beforeEach(() => {
    authService = jasmine.createSpyObj('AuthService', ['resetPassword']);
  });

  it('should refuse a link without the token', () => {
    const component = create({});
    component.resetForm.setValue({ password: '123456', confirmPassword: '123456' });
    component.onSubmit();

    expect(component.errorMessage).toBe('Este link está incompleto. Abra o link exatamente como veio no e-mail.');
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('should not send different passwords', () => {
    const component = create({ token: 'token' });
    component.resetForm.setValue({ password: '123456', confirmPassword: '654321' });
    component.onSubmit();

    expect(component.showMismatch).toBeTrue();
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('should change the password and go to the login', () => {
    const openSnackBar = spyOn(MatSnackBar.prototype, 'open');
    authService.resetPassword.and.returnValue(of({}));
    const component = create({ token: 'token' });
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    component.resetForm.setValue({ password: '123456', confirmPassword: '123456' });
    component.onSubmit();

    expect(authService.resetPassword).toHaveBeenCalledOnceWith('token', '123456');
    expect(navigate).toHaveBeenCalledOnceWith(['/login']);
    expect(openSnackBar.calls.mostRecent().args[0]).toContain('Senha alterada.');
  });

  it('should ask for a new link when the token has expired', () => {
    authService.resetPassword.and.returnValue(throwError(() => new Error()));
    const component = create({ token: 'token' });
    component.resetForm.setValue({ password: '123456', confirmPassword: '123456' });
    component.onSubmit();

    expect(component.errorMessage).toContain('O link expirou ou já foi usado.');
    expect(component.isLoading).toBeFalse();
  });
});
