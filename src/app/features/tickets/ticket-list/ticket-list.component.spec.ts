import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { TicketService } from '../../../core/services/ticket.service';
import { TicketListComponent } from './ticket-list.component';

describe('TicketListComponent', () => {
  let fixture: ComponentFixture<TicketListComponent>;
  let component: TicketListComponent;
  let ticketService: jasmine.SpyObj<TicketService>;

  beforeEach(async () => {
    ticketService = jasmine.createSpyObj('TicketService', ['getTickets', 'getMyQueue']);
    const page = {
      content: [
        { id: 1, title: 'Printer offline', category: 'BUG', priority: 'LOW', status: 'OPEN' },
      ],
      totalElements: 14,
    };
    ticketService.getTickets.and.returnValue(of(page));
    ticketService.getMyQueue.and.returnValue(of(page));
    await TestBed.configureTestingModule({
      imports: [TicketListComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: TicketService, useValue: ticketService },
        { provide: AuthService, useValue: { getUserRole: () => 'SUPPORT' } },
        { provide: MatDialog, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TicketListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should show how many tickets exist beyond the first page', () => {
    expect(fixture.nativeElement.querySelectorAll('.ticket-row').length).toBe(1);
    expect(fixture.nativeElement.querySelector('mat-paginator').textContent).toContain('1–10 de 14');
  });

  it('should link each ticket and describe it in Portuguese', () => {
    const row: HTMLAnchorElement = fixture.nativeElement.querySelector('.ticket-row');

    expect(row.getAttribute('href')).toBe('/tickets/1');
    for (const text of ['Printer offline', 'Erro', 'Aberto', 'Baixa', 'Sem responsável']) {
      expect(row.textContent).toContain(text);
    }
  });

  it('should ask the API for the chosen page', () => {
    fixture.nativeElement.querySelector('.mat-mdc-paginator-navigation-next').click();

    expect(ticketService.getTickets.calls.mostRecent().args[0]).toEqual({
      page: 1,
      size: 10,
      direction: 'asc',
      category: '',
      priority: '',
      includeResolved: false,
    });
  });

  it('should filter in the API and go back to the first page', () => {
    component.pageIndex = 1;
    component.filterCategory = 'BUG';
    component.showResolved = true;
    component.onFilterChange();

    expect(ticketService.getTickets.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({ page: 0, category: 'BUG', includeResolved: true }),
    );
  });

  it('should load the assigned tickets in the second tab', () => {
    component.showQueue(true);

    expect(ticketService.getMyQueue).toHaveBeenCalledTimes(1);
  });

  it('should tell a failure from an empty list', () => {
    spyOn(console, 'error');
    ticketService.getTickets.and.returnValue(throwError(() => new Error()));
    component.loadTickets();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar os chamados.');
  });
});
