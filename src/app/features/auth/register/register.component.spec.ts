import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  let fixture: ComponentFixture<RegisterComponent>;
  let component: RegisterComponent;
  let authService: jasmine.SpyObj<AuthService>;
  let navigate: jasmine.Spy;
  let openSnackBar: jasmine.Spy;

  const client = { name: 'Ana', email: 'ana@example.com', password: '123456' };

  beforeEach(() => {
    authService = jasmine.createSpyObj('AuthService', ['registerClient']);
    openSnackBar = spyOn(MatSnackBar.prototype, 'open');
    TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: AuthService, useValue: authService },
      ],
    });
    navigate = spyOn(TestBed.inject(Router), 'navigate');
    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should not send an invalid email', () => {
    component.registerForm.setValue({ ...client, email: 'ana' });
    component.onSubmit();

    expect(authService.registerClient).not.toHaveBeenCalled();
  });

  it('should create the account and go to the login', () => {
    authService.registerClient.and.returnValue(of({}));
    component.registerForm.setValue(client);
    component.onSubmit();

    expect(authService.registerClient).toHaveBeenCalledOnceWith(client);
    expect(navigate).toHaveBeenCalledOnceWith(['/login']);
  });

  it('should show the reason of a failure', () => {
    authService.registerClient.and.returnValue(
      throwError(() => ({ error: { message: 'Email already in use' } })),
    );
    component.registerForm.setValue(client);
    component.onSubmit();

    expect(openSnackBar.calls.mostRecent().args[0]).toBe('Este e-mail já está cadastrado.');
    expect(component.isLoading).toBeFalse();
    expect(navigate).not.toHaveBeenCalled();
  });
});
