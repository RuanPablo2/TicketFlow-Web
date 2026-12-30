import { Pipe, PipeTransform } from '@angular/core';

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

@Pipe({ name: 'timeAgo', standalone: true })
export class TimeAgoPipe implements PipeTransform {
  private formatter = new Intl.RelativeTimeFormat('pt-BR');

  transform(date: string | null | undefined): string {
    if (!date) return '';

    const seconds = (Date.now() - new Date(date).getTime()) / 1000;

    for (const [unit, size] of UNITS) {
      if (seconds >= size) {
        return this.formatter.format(-Math.floor(seconds / size), unit);
      }
    }
    return 'agora';
  }
}
