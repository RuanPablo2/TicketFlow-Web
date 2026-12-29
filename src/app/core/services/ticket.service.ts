import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TicketQuery {
  page: number;
  size: number;
  direction: 'asc' | 'desc';
  category: string;
  priority: string;
  includeResolved: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/tickets`;

  getTickets(query: TicketQuery): Observable<any> {
    return this.http.get<any>(this.apiUrl, { params: this.toParams(query) });
  }

  createTicket(ticketData: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, ticketData);
  }

  getTicketById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  getMessages(ticketId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${ticketId}/messages`);
  }

  sendMessage(
    ticketId: string,
    content: string,
    internalNote: boolean,
  ): Observable<any> {
    const payload = { content, internalNote };
    return this.http.post<any>(`${this.apiUrl}/${ticketId}/messages`, payload);
  }

  assignTicket(ticketId: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${ticketId}/assign`, {});
  }

  updateTicketStatus(ticketId: string, status: string): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${ticketId}/status?status=${status}`,
      {},
    );
  }

  updateTicketPriority(ticketId: string, priority: string): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${ticketId}/priority?priority=${priority}`,
      {},
    );
  }

  getMyQueue(query: TicketQuery): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/my-queue`, {
      params: this.toParams(query),
    });
  }

  resumeTicket(ticketId: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${ticketId}/resume`, {});
  }

  getStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats`);
  }
  getAgentStats(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/stats/agents`);
  }

  private toParams(query: TicketQuery): HttpParams {
    let params = new HttpParams()
      .set('page', query.page)
      .set('size', query.size)
      .append('sort', `createdAt,${query.direction}`)
      .append('sort', `id,${query.direction}`)
      .set('includeResolved', query.includeResolved);
    if (query.category) {
      params = params.set('category', query.category);
    }
    if (query.priority) {
      params = params.set('priority', query.priority);
    }
    return params;
  }
}
