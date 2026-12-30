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
  let role: string;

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
    openSnackBar = spyOn(MatSnackBar.prototype, 'open');
    ticketService = jasmine.createSpyObj('TicketService', [
      'getTicketById',
      'getMessages',
      'sendMessage',
      'updateTicketStatus',
    ]);
    ticketService.getMessages.and.returnValue(of([]));
    TestBed.configureTestingModule({
      imports: [TicketDetailComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: TicketService, useValue: ticketService },
        { provide: AuthService, useValue: { getUserRole: () => role, getUserEmail: () => 'ana@example.com' } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '7' }) } },
        },
      ],
    });
    role = 'SUPPORT';
  });

  const create = (changes = {}) => {
    ticketService.getTicketById.and.returnValue(of({ ...ticket, ...changes }));
    fixture = TestBed.createComponent(TicketDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('should show the ticket of the route', () => {
    const { textContent } = create();

    expect(ticketService.getTicketById).toHaveBeenCalledOnceWith('7');
    expect(textContent).toContain('Printer offline');
    expect(textContent).toContain('It does not print');
    expect(textContent).toContain('Assumir chamado');
  });

  it('should add the sent message to the conversation', () => {
    const message = { id: 1, content: 'Hello', sender: { name: 'Ana', role: 'SUPPORT' } };
    ticketService.sendMessage.and.returnValue(of(message));
    create();
    component.newMessage = 'Hello';
    component.isInternalNote = true;
    component.sendMessage();

    expect(ticketService.sendMessage).toHaveBeenCalledOnceWith('7', 'Hello', true);
    expect(component.messages).toEqual([message]);
    expect(component.newMessage).toBe('');
  });

  it('should not send a blank message', () => {
    create();
    component.newMessage = '   ';
    component.sendMessage();

    expect(ticketService.sendMessage).not.toHaveBeenCalled();
  });

  it('should show the reason when the status does not change', () => {
    ticketService.updateTicketStatus.and.returnValue(
      throwError(() => ({ error: {
          message: 'A ticket must be assigned to a support agent before it can be resolved.',
        } })),
    );
    create();
    component.selectedStatus = 'RESOLVED';
    component.changeStatus('RESOLVED');

    expect(openSnackBar.calls.mostRecent().args[0]).toContain('precisa assumir o chamado');
    expect(component.selectedStatus).toBe('OPEN');
    expect(component.ticketData.status).toBe('OPEN');
  });

  it('should not offer the ticket to who already has it', () => {
    const element = create({ assignedSupport: { name: 'Ana', email: 'ana@example.com' } });

    expect(element.textContent).not.toContain('Assumir chamado');
  });

  it('should close the conversation of a resolved ticket', () => {
    const element = create({ status: 'RESOLVED' });

    expect(element.querySelector('textarea')).toBeNull();
    expect(component.statusOptions).toEqual(['RESOLVED', 'OPEN']);
  });

  it('should keep the team tools away from the client', () => {
    role = 'CLIENT';
    const element = create({ status: 'WAITING_CUSTOMER' });

    expect(element.querySelector('select')).toBeNull();
    expect(element.textContent).not.toContain('Nota interna');
    expect(element.textContent).toContain('Devolver ao suporte');
  });

  it('should explain when the ticket does not exist', () => {
    ticketService.getTicketById.and.returnValue(throwError(() => ({ status: 404 })));
    fixture = TestBed.createComponent(TicketDetailComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Este chamado não existe.');
  });
});
