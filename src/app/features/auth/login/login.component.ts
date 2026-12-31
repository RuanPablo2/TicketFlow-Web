import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../shared/api-error';
import { FieldErrorComponent } from '../../../shared/field-error.component';

type DemoRole = 'CLIENT' | 'SUPPORT' | 'ADMIN';

const PRIVATE_PAGE = /^\/(tickets|dashboard|admin)(\/|$)/;

const DEMO_CREDENTIALS: Record<DemoRole, { email: string; password: string }> = {
  CLIENT: { email: 'client-test@ticketflow.com', password: 'ticket@demo123' },
  SUPPORT: { email: 'support-test@ticketflow.com', password: 'sup@demo123' },
  ADMIN: { email: 'admin@ticketflow.com', password: 'admin@demo123' },
};

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly demoProfiles: { role: DemoRole; name: string; description: string }[] = [
    { role: 'CLIENT', name: 'Cliente', description: 'Abre chamados e conversa com o suporte' },
    { role: 'SUPPORT', name: 'Suporte', description: 'Atende a fila e troca notas internas' },
    { role: 'ADMIN', name: 'Gestor', description: 'Acompanha o painel e cadastra a equipe' },
  ];

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  hidePassword = true;
  isLoading = false;
  errorMessage = '';

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.login(this.loginForm.value);
  }

  loginAsDemo(role: DemoRole) {
    this.login(DEMO_CREDENTIALS[role]);
  }

  private login(credentials: { email: string; password: string }) {
    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(credentials).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '';
        this.router.navigateByUrl(PRIVATE_PAGE.test(returnUrl) ? returnUrl : '/tickets');
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = apiErrorMessage(err, 'Não foi possível entrar. Tente novamente.');
      },
    });
  }
}
