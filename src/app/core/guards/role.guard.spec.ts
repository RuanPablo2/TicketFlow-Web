import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  let router: jasmine.SpyObj<Router>;
  let snackBar: jasmine.SpyObj<MatSnackBar>;
  let role: string | null;

  const run = () => {
    const route = { data: { roles: ['ADMIN'] } } as unknown as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => roleGuard(route, {} as RouterStateSnapshot));
  };

  beforeEach(() => {
    router = jasmine.createSpyObj('Router', ['navigate']);
    snackBar = jasmine.createSpyObj('MatSnackBar', ['open']);
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: router },
        { provide: MatSnackBar, useValue: snackBar },
        { provide: AuthService, useValue: { getUserRole: () => role } },
      ],
    });
  });

  it('should let the expected role in', () => {
    role = 'ADMIN';

    expect(run()).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  for (const other of ['CLIENT', 'SUPPORT', null]) {
    it(`should send ${other} back to the tickets`, () => {
      role = other;

      expect(run()).toBeFalse();
      expect(snackBar.open).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledOnceWith(['/tickets']);
    });
  }
});
