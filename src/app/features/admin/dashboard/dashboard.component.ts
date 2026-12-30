import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TicketService } from '../../../core/services/ticket.service';
import { apiErrorMessage } from '../../../shared/api-error';
import { cssName, STATUS_LABELS } from '../../../shared/labels';
import { TimeAgoPipe } from '../../../shared/time-ago.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, TimeAgoPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private ticketService = inject(TicketService);

  readonly statusLabels = STATUS_LABELS;
  readonly cssName = cssName;

  stats: any = null;
  summary: { status: string; count: number }[] = [];
  total = 0;
  isLoading = true;
  errorMessage = '';

  agents: any[] = [];
  agentsFailed = false;

  urgentTickets: any[] = [];
  urgentTotal = 0;
  urgentFailed = false;

  ngOnInit(): void {
    this.loadStats();
    this.loadAgentStats();
    this.loadUrgentTickets();
  }

  loadStats() {
    this.ticketService.getStats().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.summary = [
          { status: 'OPEN', count: stats.open },
          { status: 'IN_PROGRESS', count: stats.inProgress },
          { status: 'WAITING_CUSTOMER', count: stats.waiting },
          { status: 'RESOLVED', count: stats.resolved },
        ];
        this.total = this.summary.reduce((sum, item) => sum + item.count, 0);
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = apiErrorMessage(err, 'Não foi possível carregar o painel.');
        this.isLoading = false;
      },
    });
  }

  loadAgentStats() {
    this.ticketService.getAgentStats().subscribe({
      next: (agents) => (this.agents = agents),
      error: () => (this.agentsFailed = true),
    });
  }

  loadUrgentTickets() {
    this.ticketService
      .getTickets({
        page: 0,
        size: 5,
        direction: 'asc',
        category: '',
        priority: 'URGENT',
        includeResolved: false,
      })
      .subscribe({
        next: (page) => {
          this.urgentTickets = page.content;
          this.urgentTotal = page.totalElements;
        },
        error: () => (this.urgentFailed = true),
      });
  }
}
