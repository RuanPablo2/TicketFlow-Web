import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let authService: jasmine.SpyObj<AuthService>;
  let navigateByUrl: jasmine.Spy;
  let queryParams: Record<string, string>;

  beforeEach(() => {
    queryParams = {};
    authService = jasmine.createSpyObj('AuthService', ['login']);
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: AuthService, useValue: authService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              get queryParamMap() {
                return convertToParamMap(queryParams);
              },
            },
          },
        },
      ],
    });
    navigateByUrl = spyOn(TestBed.inject(Router), 'navigateByUrl');
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should not send an empty form', () => {
    component.onSubmit();
    fixture.detectChanges();

    expect(authService.login).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Preencha este campo.');
  });

  for (const role of ['CLIENT', 'SUPPORT', 'ADMIN'] as const) {
    it(`should enter with the demo account of ${role}`, () => {
      authService.login.and.returnValue(of({}));
      component.loginAsDemo(role);

      expect(authService.login).toHaveBeenCalledTimes(1);
      expect(navigateByUrl).toHaveBeenCalledOnceWith('/tickets');
    });
  }

  it('should go back to the page that asked for the login', () => {
    queryParams = { returnUrl: '/tickets/9' };
    authService.login.and.returnValue(of({}));
    component.loginAsDemo('CLIENT');

    expect(navigateByUrl).toHaveBeenCalledOnceWith('/tickets/9');
  });

  for (const returnUrl of ['https://example.com', '//example.com', '/register', '/ticketsx']) {
    it(`should ignore ${returnUrl} as the page to go back to`, () => {
      queryParams = { returnUrl };
      authService.login.and.returnValue(of({}));
      component.loginAsDemo('CLIENT');

      expect(navigateByUrl).toHaveBeenCalledOnceWith('/tickets');
    });
  }

  it('should tell a server failure from wrong credentials', () => {
    authService.login.and.returnValue(throwError(() => ({ status: 0 })));
    component.loginAsDemo('CLIENT');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Sem conexão com o servidor.');
    expect(component.isLoading).toBeFalse();
  });

  it('should show a message when the credentials are wrong', () => {
    authService.login.and.returnValue(
      throwError(() => ({
        status: 401,
        error: { message: 'Incorrect email address or password.' },
      })),
    );
    component.loginForm.setValue({ email: 'ana@example.com', password: '123456' });
    component.onSubmit();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('E-mail ou senha incorretos.');
    expect(navigateByUrl).not.toHaveBeenCalled();
  });
});
