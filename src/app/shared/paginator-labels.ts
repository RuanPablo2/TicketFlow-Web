import { Injectable } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';

@Injectable()
export class PaginatorLabels extends MatPaginatorIntl {
  override itemsPerPageLabel = 'Chamados por página:';
  override nextPageLabel = 'Próxima página';
  override previousPageLabel = 'Página anterior';

  override getRangeLabel = (page: number, pageSize: number, length: number) => {
    const start = Math.min(page * pageSize + 1, length);
    const end = Math.min((page + 1) * pageSize, length);
    return `${start}–${end} de ${length}`;
  };
}
