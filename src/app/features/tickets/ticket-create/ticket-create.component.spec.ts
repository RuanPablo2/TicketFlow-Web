import { TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';

import { TicketService } from '../../../core/services/ticket.service';
import { TicketCreateComponent } from './ticket-create.component';

describe('TicketCreateComponent', () => {
  let component: TicketCreateComponent;
  let ticketService: jasmine.SpyObj<TicketService>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<TicketCreateComponent>>;
  let openSnackBar: jasmine.Spy;

  const ticket = { title: 'Printer offline', description: 'It does not print', category: 'BUG' };

  beforeEach(() => {
    ticketService = jasmine.createSpyObj('TicketService', ['createTicket']);
    dialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);
    openSnackBar = spyOn(MatSnackBar.prototype, 'open');
    TestBed.configureTestingModule({
      imports: [TicketCreateComponent],
      providers: [
        provideNoopAnimations(),
        { provide: TicketService, useValue: ticketService },
        { provide: MatDialogRef, useValue: dialogRef },
      ],
    });
    const fixture = TestBed.createComponent(TicketCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should refuse a title longer than the API accepts', () => {
    component.ticketForm.setValue({ ...ticket, title: 'x'.repeat(256) });
    component.onSubmit();

    expect(ticketService.createTicket).not.toHaveBeenCalled();
  });

  it('should create the ticket and close', () => {
    ticketService.createTicket.and.returnValue(of({}));
    component.ticketForm.setValue(ticket);
    component.onSubmit();

    expect(ticketService.createTicket).toHaveBeenCalledOnceWith(ticket);
    expect(dialogRef.close).toHaveBeenCalledOnceWith(true);
  });

  it('should stay open and show the reason of a failure', () => {
    ticketService.createTicket.and.returnValue(
      throwError(() => ({ error: { message: 'You have reached the limit of open tickets. Please wait for support to resolve your current requests.' } })),
    );
    component.ticketForm.setValue(ticket);
    component.onSubmit();

    expect(openSnackBar.calls.mostRecent().args[0]).toContain('limite de 5 chamados');
    expect(dialogRef.close).not.toHaveBeenCalled();
    expect(component.isLoading).toBeFalse();
  });
});
