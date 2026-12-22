import type { Announcement, LocalizedText, PublishStatus } from '@ashram/types';
import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import { NO_ROW_CHANGED, validateAnnouncement } from '../announcements';
import type { AnnouncementInput, ContentRepository } from '../repositories';

/** A row of public.announcements as Supabase returns it. */
interface AnnouncementRow {
  id: string;
  title: LocalizedText;
  body: LocalizedText | null;
  publish_from: string | null;
  publish_until: string | null;
  status: PublishStatus;
  created_at: string;
  updated_at: string;
}

const COLUMNS = 'id, title, body, publish_from, publish_until, status, created_at, updated_at';

function fromRow(row: AnnouncementRow): Announcement {
  return {
    id: row.id,
    title: row.title,
    body: row.body ?? { en: '' },
    publishFrom: row.publish_from ?? undefined,
    publishUntil: row.publish_until ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Converts only the fields present, so a status change leaves the rest untouched. */
function toRow(input: Partial<AnnouncementInput>): Partial<AnnouncementRow> {
  const row: Partial<AnnouncementRow> = {};
  if (input.title !== undefined) row.title = input.title;
  if (input.body !== undefined) row.body = input.body;
  if (input.publishFrom !== undefined) row.publish_from = input.publishFrom;
  if (input.publishUntil !== undefined) row.publish_until = input.publishUntil;
  if (input.status !== undefined) row.status = input.status;
  return row;
}

function friendlyError(error: PostgrestError, action: string): Error {
  // 42501 = insufficient privilege (RLS rejected an insert).
  if (error.code === '42501') {
    return new Error(`You do not have permission to ${action} announcements.`);
  }
  // 23514 = check constraint (e.g. a status or date rule in the database).
  if (error.code === '23514') {
    return new Error('The database rejected these values. Please check the dates and status.');
  }
  return new Error(`Could not ${action} the announcement. Please try again.`);
}

/** Announcement methods backed by public.announcements. RLS decides who may write. */
export function createSupabaseAnnouncements(
  supabase: SupabaseClient,
): Pick<
  ContentRepository,
  'listAnnouncements' | 'createAnnouncement' | 'updateAnnouncement' | 'deleteAnnouncement'
> {
  return {
    async listAnnouncements(options) {
      let query = supabase
        .from('announcements')
        .select(COLUMNS)
        .order('created_at', { ascending: false });
      if (options?.publishedOnly) query = query.eq('status', 'published');
      if (options?.limit !== undefined) query = query.limit(options.limit);
      const { data, error } = await query.overrideTypes<AnnouncementRow[], { merge: false }>();
      if (error) throw friendlyError(error, 'load');
      return data.map(fromRow);
    },

    async createAnnouncement(input) {
      validateAnnouncement(input);
      const { data, error } = await supabase
        .from('announcements')
        .insert(toRow(input))
        .select(COLUMNS)
        .single<AnnouncementRow>();
      if (error) throw friendlyError(error, 'create');
      return fromRow(data);
    },

    async updateAnnouncement(id, changes) {
      validateAnnouncement(changes);
      const { data, error } = await supabase
        .from('announcements')
        .update({ ...toRow(changes), updated_at: new Date().toISOString() })
        .eq('id', id)
        .select(COLUMNS)
        .maybeSingle<AnnouncementRow>();
      if (error) throw friendlyError(error, 'save');
      // RLS silently filters rows it will not update, so an empty result means nothing changed.
      if (!data) throw new Error(NO_ROW_CHANGED);
      return fromRow(data);
    },

    async deleteAnnouncement(id) {
      const { data, error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) throw friendlyError(error, 'delete');
      if (!data || data.length === 0) throw new Error(NO_ROW_CHANGED);
    },
  };
}
