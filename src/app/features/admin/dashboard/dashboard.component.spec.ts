import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { TicketService } from '../../../core/services/ticket.service';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let ticketService: jasmine.SpyObj<TicketService>;

  const create = () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  beforeEach(() => {
    ticketService = jasmine.createSpyObj('TicketService', [
      'getStats',
      'getAgentStats',
      'getTickets',
    ]);
    ticketService.getStats.and.returnValue(of({ open: 4, inProgress: 3, waiting: 0, resolved: 1 }));
    ticketService.getAgentStats.and.returnValue(
      of([{ name: 'Ana', activeTickets: 5, resolvedThisWeek: 2 }]),
    );
    ticketService.getTickets.and.returnValue(
      of({ content: [{ id: 7, title: 'Printer offline', status: 'OPEN' }], totalElements: 1 }),
    );
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideRouter([]), { provide: TicketService, useValue: ticketService }],
    });
  });

  it('should show the totals and one bar segment for each status in use', () => {
    const element = create();
    const texts = (selector: string) =>
      [...element.querySelectorAll(selector)].map((e) => e.textContent);
    const segments = [...element.querySelectorAll<HTMLElement>('.bar span')];

    expect(texts('.value')).toEqual(['4', '3', '0', '1']);
    expect(element.textContent).toContain('8 chamados no total');
    expect(segments.map((segment) => segment.style.flexGrow)).toEqual(['4', '3', '1']);
    expect(texts('.agent td')).toEqual(['Ana', '5', '2']);
  });

  it('should list the unresolved urgent tickets', () => {
    const element = create();

    expect(ticketService.getTickets.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({ priority: 'URGENT', includeResolved: false }),
    );
    expect(element.querySelector('.urgent')?.getAttribute('href')).toBe('/tickets/7');
  });

  it('should explain a failure', () => {
    ticketService.getStats.and.returnValue(throwError(() => ({ status: 500 })));

    expect(create().textContent).toContain('O servidor encontrou um erro.');
  });
});
