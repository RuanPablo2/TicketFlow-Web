import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { Subscription } from 'rxjs';

import { TicketQuery, TicketService } from '../../../core/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { TicketCreateComponent } from '../ticket-create/ticket-create.component';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatTableModule, MatCardModule, MatIconModule, 
    MatButtonModule, MatChipsModule, MatTabsModule, 
    MatSlideToggleModule, MatSelectModule, MatFormFieldModule,
    MatPaginatorModule
  ],
  templateUrl: './ticket-list.component.html',
  styleUrl: './ticket-list.component.scss'
})
export class TicketListComponent implements OnInit, OnDestroy {
  private ticketService = inject(TicketService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);

  displayedColumns: string[] = ['id', 'title', 'client', 'category', 'priority', 'status', 'createdAt', 'actions'];
  dataSource: any[] = [];

  isLoading = true;
  loadFailed = false;
  userRole: string | null = '';

  showResolved = false;
  filterCategory: string = '';
  filterPriority: string = '';

  showMyQueue = false;
  pageIndex = 0;
  pageSize = 10;
  totalTickets = 0;

  private request?: Subscription;

  ngOnInit(): void {
    this.userRole = this.authService.getUserRole();
    this.loadTickets();
  }

  loadTickets() {
    const query: TicketQuery = {
      page: this.pageIndex,
      size: this.pageSize,
      direction: this.userRole === 'CLIENT' ? 'desc' : 'asc',
      category: this.filterCategory,
      priority: this.filterPriority,
      includeResolved: this.showResolved,
    };

    this.isLoading = true;
    this.loadFailed = false;
    this.request?.unsubscribe();
    this.request = (
      this.showMyQueue
        ? this.ticketService.getMyQueue(query)
        : this.ticketService.getTickets(query)
    ).subscribe({
      next: (response) => {
        this.dataSource = response.content;
        this.totalTickets = response.totalElements;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error retrieving tickets:', err);
        this.dataSource = [];
        this.totalTickets = 0;
        this.loadFailed = true;
        this.isLoading = false;
      },
    });
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }

  onFilterChange() {
    this.pageIndex = 0;
    this.loadTickets();
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadTickets();
  }

  onTabChange(event: any) {
    this.showMyQueue = event.index === 1;
    this.dataSource = [];
    this.totalTickets = 0;
    this.onFilterChange();
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(TicketCreateComponent, {
      width: '600px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.onFilterChange();
      }
    });
  }
}