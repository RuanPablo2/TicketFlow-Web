import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { BrandComponent } from '../../../shared/brand.component';
import { ROLE_LABELS } from '../../../shared/labels';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
})
export class MainLayoutComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  userRole: string | null = '';
  roleLabel = '';

  ngOnInit() {
    this.userRole = this.authService.getUserRole();
    this.roleLabel = ROLE_LABELS[this.userRole ?? ''] ?? '';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
