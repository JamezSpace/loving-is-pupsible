import { Component, input } from '@angular/core';

const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  shield: 'M12 2 3.7 5.5v6q.3 7 8.3 10.5 8-3.5 8.3-10.5v-6L12 2ZM8.5 12l2.4 2.4 4.8-5',
  plus: 'M5 12h14M12 5v14',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M5 19 19 5',
  dogs: 'M6 10a1.7 2.3 0 1 1-3.4 0A1.7 2.3 0 1 1 6 10M11 5a1.7 2.3 0 1 1-3.4 0A1.7 2.3 0 1 1 11 5M16.5 5a1.7 2.3 0 1 1-3.4 0A1.7 2.3 0 1 1 16.5 5M21.5 10a1.7 2.3 0 1 1-3.4 0A1.7 2.3 0 1 1 21.5 10M12 10C9 10 3 18 6 20S10 20 12 20 15 22 18 20 15 10 12 10Z',
  connections: 'M3 20v-2a6 5 0 0 1 12 0v2M13 6.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 3q6 4 0 7M18 14q4 1 3 6',
  messages: 'M21 11a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11ZM8 10h8M8 14h5',
  bell: 'M6 9a6 6 0 0 1 12 0q0 6 3 8H3q3-2 3-8M10 21h4',
  down: 'M6 9l6 6 6-6',
  filter: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7ZM13 15h4v4h-4Z',
  male: 'M16 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0M14 10l7-7m-6 0h6v6',
  female: 'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 15v7M9 19h6',
  check: 'M4 12l5 5L20 6',
};
@Component({
  selector: 'i-pup',
  template:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="paths[name()]"/></svg>',
})
export class Icon {
  name = input.required<keyof typeof paths>();
  paths = paths;
}
