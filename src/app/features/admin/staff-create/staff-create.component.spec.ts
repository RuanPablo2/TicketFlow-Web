import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { StaffCreateComponent } from './staff-create.component';

describe('StaffCreateComponent', () => {
  let fixture: ComponentFixture<StaffCreateComponent>;
  let component: StaffCreateComponent;
  let authService: jasmine.SpyObj<AuthService>;
  let navigate: jasmine.Spy;
  let openSnackBar: jasmine.Spy;

  const staff = { name: 'Ana', email: 'ana@example.com', password: '123456', role: 'SUPPORT' };

  beforeEach(() => {
    authService = jasmine.createSpyObj('AuthService', ['registerStaff']);
    openSnackBar = spyOn(MatSnackBar.prototype, 'open');
    TestBed.configureTestingModule({
      imports: [StaffCreateComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: AuthService, useValue: authService },
      ],
    });
    navigate = spyOn(TestBed.inject(Router), 'navigate');
    fixture = TestBed.createComponent(StaffCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should not send an incomplete form', () => {
    component.onSubmit();

    expect(authService.registerStaff).not.toHaveBeenCalled();
  });

  it('should create the account and go to the tickets', () => {
    authService.registerStaff.and.returnValue(of({}));
    component.staffForm.setValue(staff);
    component.onSubmit();

    expect(authService.registerStaff).toHaveBeenCalledOnceWith(staff);
    expect(navigate).toHaveBeenCalledOnceWith(['/tickets']);
  });

  it('should show the reason of a failure', () => {
    authService.registerStaff.and.returnValue(
      throwError(() => ({ error: { message: 'Email already in use' } })),
    );
    component.staffForm.setValue(staff);
    component.onSubmit();

    expect(openSnackBar.calls.mostRecent().args[0]).toBe('Este e-mail já está cadastrado.');
    expect(component.isLoading).toBeFalse();
    expect(navigate).not.toHaveBeenCalled();
  });
});
