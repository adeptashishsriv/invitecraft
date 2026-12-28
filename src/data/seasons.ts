/* Which occasion the home page and the category page put first, and when. Outside these
   days nothing is singled out. Only add an occasion that has at least four upright designs. */

export interface Season {
  /** Category id. */
  category: string;
  /** First and last day, as month-day. A season may run past the end of the year. */
  from: string;
  to: string;
  title: string;
  text: string;
}

export const SEASONS: Season[] = [
  { category: 'new-year', from: '12-26', to: '01-05', title: 'Ring in the New Year', text: 'Invitations and greeting cards for every age, from noon countdowns for toddlers to tea with grandparents.' },
  { category: 'wedding', from: '01-06', to: '02-28', title: 'It is wedding season', text: 'Florals, palace arches and traditional patrikas for the big day.' },
  { category: 'wedding', from: '11-01', to: '11-20', title: 'It is wedding season', text: 'Florals, palace arches and traditional patrikas for the big day.' },
  { category: 'christmas', from: '11-21', to: '12-25', title: 'Christmas is coming', text: 'Party invitations and greeting cards with trimmed trees and snowmen.' },
];

/** The season on a day such as "12-31". */
export const seasonOn = (day: string): Season | null =>
  SEASONS.find((s) => (s.from <= s.to ? day >= s.from && day <= s.to : day >= s.from || day <= s.to)) ?? null;

export const dayOf = (date: Date) => `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
