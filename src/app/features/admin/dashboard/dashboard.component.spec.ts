import { TestBed } from '@angular/core/testing';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { of } from 'rxjs';

import { TicketService } from '../../../core/services/ticket.service';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  it('should show the totals, the chart and the agents', () => {
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideCharts(withDefaultRegisterables()),
        {
          provide: TicketService,
          useValue: {
            getStats: () => of({ open: 4, inProgress: 3, waiting: 2, resolved: 1 }),
            getAgentStats: () => of([{ name: 'Ana', activeTickets: 5, resolvedThisWeek: 2 }]),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect([...element.querySelectorAll('.value')].map((e) => e.textContent)).toEqual([
      '4',
      '3',
      '2',
      '1',
    ]);
    expect(fixture.componentInstance.pieChartData.datasets[0].data).toEqual([4, 3, 2, 1]);
    expect(element.querySelector('canvas')).not.toBeNull();
    expect(element.querySelector('.agent-item')?.textContent).toContain('Ana');
  });
});
