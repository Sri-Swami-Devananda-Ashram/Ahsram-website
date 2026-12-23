import type { LocalizedText, PublishStatus, ScheduleEntry } from '@ashram/types';
import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import { NO_SCHEDULE_CHANGED, validateScheduleEntry } from '../schedule';
import type { ContentRepository, ScheduleEntryInput } from '../repositories';

/** A row of public.schedule_entries as Supabase returns it. */
interface ScheduleRow {
  id: string;
  days_of_week: number[];
  /** Postgres `time`: "HH:mm:ss". */
  start_time: string;
  end_time: string | null;
  title: LocalizedText;
  description: LocalizedText | null;
  sort_order: number;
  status: PublishStatus;
  created_at: string;
  updated_at: string;
}

const COLUMNS =
  'id, days_of_week, start_time, end_time, title, description, sort_order, status, created_at, updated_at';

/** "06:30:00" → "06:30". */
function trimTime(value: string): string {
  return value.slice(0, 5);
}

function fromRow(row: ScheduleRow): ScheduleEntry {
  return {
    id: row.id,
    daysOfWeek: [...(row.days_of_week ?? [])].sort((a, b) => a - b),
    startTime: trimTime(row.start_time),
    endTime: row.end_time ? trimTime(row.end_time) : undefined,
    title: row.title,
    description: row.description ?? undefined,
    sortOrder: row.sort_order,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Converts only the fields present, so a status change leaves the rest untouched. */
function toRow(input: Partial<ScheduleEntryInput>): Partial<ScheduleRow> {
  const row: Partial<ScheduleRow> = {};
  if (input.daysOfWeek !== undefined) row.days_of_week = input.daysOfWeek;
  if (input.startTime !== undefined) row.start_time = input.startTime;
  if (input.endTime !== undefined) row.end_time = input.endTime;
  if (input.title !== undefined) row.title = input.title;
  if (input.description !== undefined) row.description = input.description;
  if (input.sortOrder !== undefined) row.sort_order = input.sortOrder;
  if (input.status !== undefined) row.status = input.status;
  return row;
}

function friendlyError(error: PostgrestError, action: string): Error {
  // 42501 = insufficient privilege (RLS rejected an insert).
  if (error.code === '42501') {
    return new Error(`You do not have permission to ${action} the schedule.`);
  }
  // 23514 = check constraint (e.g. end time before start time).
  if (error.code === '23514') {
    return new Error('The database rejected these values. Please check the times and days.');
  }
  return new Error(`Could not ${action} the programme. Please try again.`);
}

/** Daily schedule methods backed by public.schedule_entries. RLS decides who may write. */
export function createSupabaseSchedule(
  supabase: SupabaseClient,
): Pick<
  ContentRepository,
  'listSchedule' | 'createScheduleEntry' | 'updateScheduleEntry' | 'deleteScheduleEntry'
> {
  return {
    async listSchedule(options) {
      let query = supabase
        .from('schedule_entries')
        .select(COLUMNS)
        .order('sort_order', { ascending: true })
        .order('start_time', { ascending: true });
      if (options?.publishedOnly) query = query.eq('status', 'published');
      if (options?.limit !== undefined) query = query.limit(options.limit);
      const { data, error } = await query.overrideTypes<ScheduleRow[], { merge: false }>();
      if (error) throw friendlyError(error, 'load');
      return data.map(fromRow);
    },

    async createScheduleEntry(input) {
      validateScheduleEntry(input);
      const { data, error } = await supabase
        .from('schedule_entries')
        .insert(toRow(input))
        .select(COLUMNS)
        .single<ScheduleRow>();
      if (error) throw friendlyError(error, 'add to');
      return fromRow(data);
    },

    async updateScheduleEntry(id, changes) {
      validateScheduleEntry(changes);
      const { data, error } = await supabase
        .from('schedule_entries')
        .update({ ...toRow(changes), updated_at: new Date().toISOString() })
        .eq('id', id)
        .select(COLUMNS)
        .maybeSingle<ScheduleRow>();
      if (error) throw friendlyError(error, 'save');
      // RLS silently filters rows it will not update, so an empty result means nothing changed.
      if (!data) throw new Error(NO_SCHEDULE_CHANGED);
      return fromRow(data);
    },

    async deleteScheduleEntry(id) {
      const { data, error } = await supabase
        .from('schedule_entries')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) throw friendlyError(error, 'delete from');
      if (!data || data.length === 0) throw new Error(NO_SCHEDULE_CHANGED);
    },
  };
}
