import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { MainLayoutComponent } from './main-layout.component';

describe('MainLayoutComponent', () => {
  let authService: jasmine.SpyObj<AuthService>;

  const create = (role: string) => {
    authService.getUserRole.and.returnValue(role);
    const fixture = TestBed.createComponent(MainLayoutComponent);
    fixture.detectChanges();
    return fixture;
  };

  beforeEach(() => {
    authService = jasmine.createSpyObj('AuthService', ['getUserRole', 'logout']);
    TestBed.configureTestingModule({
      imports: [MainLayoutComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }],
    });
  });

  it('should show the management links to the admin', () => {
    const text = create('ADMIN').nativeElement.textContent;

    expect(text).toContain('Gestor');
    expect(text).toContain('Painel');
    expect(text).toContain('Equipe');
  });

  it('should hide the management links from the other roles', () => {
    const text = create('SUPPORT').nativeElement.textContent;

    expect(text).not.toContain('Painel');
    expect(text).not.toContain('Equipe');
  });

  it('should end the session and go to the login', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    create('CLIENT').componentInstance.logout();

    expect(authService.logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledOnceWith(['/login']);
  });
});
