import { createDataClient } from '@ashram/data';

/**
 * The admin app's single data client.
 * Version 1: in-memory mock data and prototype login.
 * Later: Supabase – only @ashram/data changes, not the pages.
 */
export const data = createDataClient();
