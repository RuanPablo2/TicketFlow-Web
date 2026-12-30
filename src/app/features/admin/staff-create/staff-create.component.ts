import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../shared/api-error';
import { FieldErrorComponent } from '../../../shared/field-error.component';

@Component({
  selector: 'app-staff-create',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  templateUrl: './staff-create.component.html',
  styleUrl: './staff-create.component.scss',
})
export class StaffCreateComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  isLoading = false;

  staffForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(255)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(72)]],
    role: ['SUPPORT', [Validators.required]],
  });

  onSubmit() {
    if (this.staffForm.invalid) {
      this.staffForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    this.authService.registerStaff(this.staffForm.value).subscribe({
      next: () => {
        this.snackBar.open('Conta criada para a equipe.', 'Fechar', { duration: 4000 });
        this.router.navigate(['/tickets']);
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open(
          apiErrorMessage(err, 'Não foi possível criar a conta. Confira os dados.'),
          'Fechar',
          { duration: 6000 },
        );
      },
    });
  }
}
