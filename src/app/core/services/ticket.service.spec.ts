import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TicketQuery, TicketService } from './ticket.service';

describe('TicketService', () => {
  let service: TicketService;
  let backend: HttpTestingController;

  const query: TicketQuery = {
    page: 2,
    size: 25,
    direction: 'asc',
    category: '',
    priority: '',
    includeResolved: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TicketService);
    backend = TestBed.inject(HttpTestingController);
  });

  it('should ask for the page without the empty filters', () => {
    service.getTickets(query).subscribe();
    const { params } = backend.expectOne((request) => request.url.endsWith('/tickets')).request;

    expect(params.toString()).toBe(
      'page=2&size=25&sort=createdAt,asc&sort=id,asc&includeResolved=false',
    );
  });

  it('should send the chosen filters to the assigned queue', () => {
    service.getMyQueue({ ...query, category: 'BUG', priority: 'HIGH' }).subscribe();
    const { params } = backend.expectOne((request) =>
      request.url.endsWith('/tickets/my-queue'),
    ).request;

    expect(params.get('category')).toBe('BUG');
    expect(params.get('priority')).toBe('HIGH');
  });
});
