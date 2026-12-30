import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { TicketService } from '../../../core/services/ticket.service';
import { apiErrorMessage } from '../../../shared/api-error';
import {
  CATEGORY_LABELS,
  cssName,
  PRIORITY_LABELS,
  ROLE_LABELS,
  STATUS_LABELS,
} from '../../../shared/labels';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './ticket-detail.component.html',
  styleUrl: './ticket-detail.component.scss',
})
export class TicketDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private ticketService = inject(TicketService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  readonly statusLabels = STATUS_LABELS;
  readonly priorityLabels = PRIORITY_LABELS;
  readonly categoryLabels = CATEGORY_LABELS;
  readonly priorities = Object.entries(PRIORITY_LABELS);
  readonly cssName = cssName;

  ticketId: string | null = null;
  ticketData: any = null;
  isLoading = true;
  loadError = '';

  messages: any[] = [];
  messagesFailed = false;
  newMessage = '';
  isSending = false;
  isInternalNote = false;

  userRole: string | null = '';
  selectedStatus = '';
  selectedPriority = '';

  get isStaff(): boolean {
    return this.userRole === 'ADMIN' || this.userRole === 'SUPPORT';
  }

  get canAssign(): boolean {
    return (
      this.userRole === 'SUPPORT' &&
      this.ticketData.status !== 'RESOLVED' &&
      this.ticketData.assignedSupport?.email !== this.authService.getUserEmail()
    );
  }

  get statusOptions(): string[] {
    return this.ticketData.status === 'RESOLVED'
      ? ['RESOLVED', 'OPEN']
      : Object.keys(STATUS_LABELS);
  }

  ngOnInit(): void {
    this.userRole = this.authService.getUserRole();

    this.ticketId = this.route.snapshot.paramMap.get('id');
    if (this.ticketId) {
      this.loadTicketDetails(this.ticketId);
      this.loadMessages(this.ticketId);
    }
  }

  roleName(role: string | undefined): string {
    return (ROLE_LABELS[role ?? ''] ?? '').toLowerCase();
  }

  loadTicketDetails(id: string) {
    this.ticketService.getTicketById(id).subscribe({
      next: (ticket) => {
        this.showTicket(ticket);
        this.isLoading = false;
      },
      error: (err) => {
        this.loadError =
          err?.status === 404
            ? 'Este chamado não existe.'
            : apiErrorMessage(err, 'Não foi possível abrir o chamado.');
        this.isLoading = false;
      },
    });
  }

  loadMessages(id: string) {
    this.ticketService.getMessages(id).subscribe({
      next: (messages) => (this.messages = messages),
      error: () => (this.messagesFailed = true),
    });
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.ticketId || this.isSending) return;

    this.isSending = true;

    this.ticketService
      .sendMessage(this.ticketId, this.newMessage, this.isInternalNote)
      .subscribe({
        next: (message) => {
          this.messages.push(message);
          this.newMessage = '';
          this.isInternalNote = false;
          this.isSending = false;
        },
        error: (err) => {
          this.showError(err, 'Não foi possível enviar a mensagem.');
          this.isSending = false;
        },
      });
  }

  assignToMe() {
    if (!this.ticketId) return;

    this.ticketService.assignTicket(this.ticketId).subscribe({
      next: (ticket) => {
        this.showTicket(ticket);
        this.notify('Agora este chamado está com você.');
      },
      error: (err) => this.showError(err, 'Não foi possível assumir o chamado.'),
    });
  }

  changeStatus(status: string) {
    if (!this.ticketId) return;

    this.ticketService.updateTicketStatus(this.ticketId, status).subscribe({
      next: (ticket) => {
        this.showTicket(ticket);
        this.notify(`Situação alterada para ${STATUS_LABELS[status]}.`);
      },
      error: (err) => {
        this.selectedStatus = this.ticketData.status;
        this.showError(err, 'Não foi possível mudar a situação.');
      },
    });
  }

  changePriority(priority: string) {
    if (!this.ticketId) return;

    this.ticketService.updateTicketPriority(this.ticketId, priority).subscribe({
      next: (ticket) => {
        this.showTicket(ticket);
        this.notify(`Prioridade alterada para ${PRIORITY_LABELS[priority]}.`);
      },
      error: (err) => {
        this.selectedPriority = this.ticketData.priority;
        this.showError(err, 'Não foi possível mudar a prioridade.');
      },
    });
  }

  resumeTicket() {
    if (!this.ticketId) return;

    this.ticketService.resumeTicket(this.ticketId).subscribe({
      next: (ticket) => {
        this.showTicket(ticket);
        this.notify('Chamado devolvido ao suporte.');
      },
      error: (err) => this.showError(err, 'Não foi possível devolver o chamado ao suporte.'),
    });
  }

  private showTicket(ticket: any) {
    this.ticketData = ticket;
    this.selectedStatus = ticket.status;
    this.selectedPriority = ticket.priority;
  }

  private notify(message: string) {
    this.snackBar.open(message, 'Fechar', { duration: 3000 });
  }

  private showError(err: any, fallback: string) {
    this.snackBar.open(apiErrorMessage(err, fallback), 'Fechar', { duration: 6000 });
  }
}
