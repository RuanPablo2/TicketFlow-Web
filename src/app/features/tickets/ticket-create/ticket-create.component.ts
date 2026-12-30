import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { TicketService } from '../../../core/services/ticket.service';
import { apiErrorMessage } from '../../../shared/api-error';
import { FieldErrorComponent } from '../../../shared/field-error.component';
import { CATEGORY_LABELS } from '../../../shared/labels';

@Component({
  selector: 'app-ticket-create',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, FieldErrorComponent],
  templateUrl: './ticket-create.component.html',
  styleUrl: './ticket-create.component.scss',
})
export class TicketCreateComponent {
  private fb = inject(FormBuilder);
  private ticketService = inject(TicketService);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<TicketCreateComponent>);

  readonly categories = Object.entries(CATEGORY_LABELS);

  isLoading = false;

  ticketForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(255)]],
    description: ['', [Validators.required]],
    category: ['', Validators.required],
  });

  onSubmit() {
    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    this.ticketService.createTicket(this.ticketForm.value).subscribe({
      next: () => {
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open(
          apiErrorMessage(err, 'Não foi possível abrir o chamado. Tente novamente.'),
          'Fechar',
          { duration: 6000 },
        );
      },
    });
  }
}
