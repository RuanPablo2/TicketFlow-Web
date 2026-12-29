import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { TicketService } from '../../../core/services/ticket.service';
import { TicketDetailComponent } from './ticket-detail.component';

describe('TicketDetailComponent', () => {
  let fixture: ComponentFixture<TicketDetailComponent>;
  let component: TicketDetailComponent;
  let ticketService: jasmine.SpyObj<TicketService>;
  let openSnackBar: jasmine.Spy;

  const ticket = {
    id: 7,
    title: 'Printer offline',
    description: 'It does not print',
    category: 'BUG',
    priority: 'LOW',
    status: 'OPEN',
    createdAt: '2026-12-29T20:00:00Z',
  };

  beforeEach(() => {
    spyOn(console, 'log');
    openSnackBar = spyOn(MatSnackBar.prototype, 'open');
    ticketService = jasmine.createSpyObj('TicketService', [
      'getTicketById',
      'getMessages',
      'sendMessage',
      'updateTicketStatus',
    ]);
    ticketService.getTicketById.and.returnValue(of(ticket));
    ticketService.getMessages.and.returnValue(of([]));
    TestBed.configureTestingModule({
      imports: [TicketDetailComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: TicketService, useValue: ticketService },
        { provide: AuthService, useValue: { getUserRole: () => 'SUPPORT' } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '7' }) } },
        },
      ],
    });
    fixture = TestBed.createComponent(TicketDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should show the ticket of the route', () => {
    expect(ticketService.getTicketById).toHaveBeenCalledOnceWith('7');
    expect(fixture.nativeElement.textContent).toContain('Ticket Details #7');
    expect(fixture.nativeElement.textContent).toContain('Printer offline');
  });

  it('should add the sent message to the conversation', () => {
    const message = { id: 1, content: 'Hello', sender: { name: 'Ana', role: 'SUPPORT' } };
    ticketService.sendMessage.and.returnValue(of(message));
    component.newMessage = 'Hello';
    component.isInternalNote = true;
    component.sendMessage();

    expect(ticketService.sendMessage).toHaveBeenCalledOnceWith('7', 'Hello', true);
    expect(component.messages).toEqual([message]);
    expect(component.newMessage).toBe('');
  });

  it('should not send a blank message', () => {
    component.newMessage = '   ';
    component.sendMessage();

    expect(ticketService.sendMessage).not.toHaveBeenCalled();
  });

  it('should show the reason when the status does not change', () => {
    ticketService.updateTicketStatus.and.returnValue(
      throwError(() => ({ error: { message: 'Not allowed' } })),
    );
    component.changeStatus('RESOLVED');

    expect(openSnackBar.calls.mostRecent().args[0]).toBe('Not allowed');
    expect(component.ticketData.status).toBe('OPEN');
  });
});
