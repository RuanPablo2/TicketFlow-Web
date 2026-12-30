import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-field-error',
  standalone: true,
  template: `
    @if (message) {
      <span role="alert">{{ message }}</span>
    }
  `,
  styles: `
    span {
      display: block;
      margin-top: 5px;
      font-size: 14px;
      color: var(--danger);
    }
  `,
})
export class FieldErrorComponent {
  @Input({ required: true }) control!: AbstractControl | null;

  get message(): string {
    const errors = this.control?.touched ? this.control.errors : null;

    if (!errors) return '';
    if (errors['required']) return 'Preencha este campo.';
    if (errors['email']) return 'Digite um e-mail válido.';
    if (errors['minlength']) {
      return `Use pelo menos ${errors['minlength'].requiredLength} caracteres.`;
    }
    if (errors['maxlength']) {
      return `Use no máximo ${errors['maxlength'].requiredLength} caracteres.`;
    }
    return 'Valor inválido.';
  }
}
