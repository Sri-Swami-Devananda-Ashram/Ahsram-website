import type { AshramEvent, LocalizedText, PublishStatus } from '@ashram/types';
import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import { NO_EVENT_CHANGED, SLUG_TAKEN, validateEvent } from '../events';
import type { ContentRepository, EventInput } from '../repositories';

/** A row of public.events as Supabase returns it. */
interface EventRow {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText | null;
  starts_at: string;
  ends_at: string | null;
  location: LocalizedText | null;
  image_url: string | null;
  status: PublishStatus;
  created_at: string;
  updated_at: string;
}

const COLUMNS =
  'id, slug, title, summary, description, starts_at, ends_at, location, image_url, status, created_at, updated_at';

function fromRow(row: EventRow): AshramEvent {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    description: row.description ?? undefined,
    startsAt: row.starts_at,
    endsAt: row.ends_at ?? undefined,
    location: row.location ?? undefined,
    imageUrl: row.image_url ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Converts only the fields present, so a status change leaves the rest untouched. */
function toRow(input: Partial<EventInput>): Partial<EventRow> {
  const row: Partial<EventRow> = {};
  if (input.slug !== undefined) row.slug = input.slug;
  if (input.title !== undefined) row.title = input.title;
  if (input.summary !== undefined) row.summary = input.summary;
  if (input.description !== undefined) row.description = input.description;
  if (input.startsAt !== undefined) row.starts_at = input.startsAt;
  if (input.endsAt !== undefined) row.ends_at = input.endsAt;
  if (input.location !== undefined) row.location = input.location;
  if (input.imageUrl !== undefined) row.image_url = input.imageUrl;
  if (input.status !== undefined) row.status = input.status;
  return row;
}

function friendlyError(error: PostgrestError, action: string): Error {
  // 23505 = unique violation; slug is the only unique column besides the id.
  if (error.code === '23505') return new Error(SLUG_TAKEN);
  // 42501 = insufficient privilege (RLS rejected an insert).
  if (error.code === '42501') {
    return new Error(`You do not have permission to ${action} events.`);
  }
  // 23514 = check constraint (e.g. end before start, or a badly formed web address).
  if (error.code === '23514') {
    return new Error('The database rejected these values. Please check the dates and web address.');
  }
  return new Error(`Could not ${action} the event. Please try again.`);
}

/** Event methods backed by public.events. RLS decides who may read drafts and who may write. */
export function createSupabaseEvents(
  supabase: SupabaseClient,
): Pick<
  ContentRepository,
  'listEvents' | 'getEventBySlug' | 'createEvent' | 'updateEvent' | 'deleteEvent'
> {
  return {
    async listEvents(options) {
      let query = supabase.from('events').select(COLUMNS).order('starts_at', { ascending: true });
      if (options?.publishedOnly) query = query.eq('status', 'published');
      if (options?.limit !== undefined) query = query.limit(options.limit);
      const { data, error } = await query.overrideTypes<EventRow[], { merge: false }>();
      if (error) throw friendlyError(error, 'load');
      return data.map(fromRow);
    },

    async getEventBySlug(slug) {
      const { data, error } = await supabase
        .from('events')
        .select(COLUMNS)
        .eq('slug', slug)
        .maybeSingle<EventRow>();
      if (error) throw friendlyError(error, 'load');
      return data ? fromRow(data) : null;
    },

    async createEvent(input) {
      validateEvent(input);
      const { data, error } = await supabase
        .from('events')
        .insert(toRow(input))
        .select(COLUMNS)
        .single<EventRow>();
      if (error) throw friendlyError(error, 'create');
      return fromRow(data);
    },

    async updateEvent(id, changes) {
      validateEvent(changes);
      const { data, error } = await supabase
        .from('events')
        .update({ ...toRow(changes), updated_at: new Date().toISOString() })
        .eq('id', id)
        .select(COLUMNS)
        .maybeSingle<EventRow>();
      if (error) throw friendlyError(error, 'save');
      // RLS silently filters rows it will not update, so an empty result means nothing changed.
      if (!data) throw new Error(NO_EVENT_CHANGED);
      return fromRow(data);
    },

    async deleteEvent(id) {
      const { data, error } = await supabase.from('events').delete().eq('id', id).select('id');
      if (error) throw friendlyError(error, 'delete');
      if (!data || data.length === 0) throw new Error(NO_EVENT_CHANGED);
    },
  };
}
