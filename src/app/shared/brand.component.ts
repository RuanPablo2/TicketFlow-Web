import { Component } from '@angular/core';

@Component({
  selector: 'app-brand',
  standalone: true,
  template: `
    <svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true">
      <path
        d="M2 0h22a2 2 0 0 1 2 2v4a3 3 0 0 0 0 6v4a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-4a3 3 0 0 0 0-6V2a2 2 0 0 1 2-2z"
        fill="currentColor"
      />
      <path d="M17 3v12" stroke="var(--primary)" stroke-width="2" stroke-dasharray="2 2.5" />
    </svg>
    TicketFlow
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 18px;
      font-weight: 600;
      color: #fff;
    }
  `,
})
export class BrandComponent {}
