import { useSyncExternalStore } from 'react';
import { dayOf, seasonOn, type Season } from '@/data/seasons';

const never = () => () => undefined;

/**
 * The season today. Pages are built beforehand, so they first show the season of the day
 * they were built, and then correct themselves if that has passed.
 */
export const useSeason = (): Season | null =>
  useSyncExternalStore(never, () => seasonOn(dayOf(new Date())), () => seasonOn(__BUILD_DATE__.slice(5)));

/** The year now. Like the season, it starts from the day the page was built. */
export const useYear = (): number => useSyncExternalStore(never, () => new Date().getFullYear(), () => Number(__BUILD_DATE__.slice(0, 4)));
