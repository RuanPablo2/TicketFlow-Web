import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { BrandComponent } from '../../shared/brand.component';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterLink, RouterOutlet, BrandComponent],
  template: `
    <header class="topbar">
      <div class="topbar-inner">
        <a routerLink="/login" aria-label="TicketFlow, ir para a entrada"><app-brand /></a>
      </div>
    </header>
    <main>
      <router-outlet />
    </main>
  `,
  styles: `
    a {
      text-decoration: none;
    }
  `,
})
export class AuthLayoutComponent {}
