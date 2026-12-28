import { useSyncExternalStore } from 'react';

const never = () => () => undefined;

/** False while a prebuilt page is starting up, then true. Anything the build could not know,
    such as the filters in the address, has to wait for it. */
export const useHydrated = (): boolean => useSyncExternalStore(never, () => true, () => false);
