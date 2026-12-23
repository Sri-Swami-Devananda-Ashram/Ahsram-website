import type { VisitPurpose, VisitRequest, VisitStatus } from '@ashram/types';
import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import type { VisitRequestRepository } from '../repositories';
import { NO_VISIT_REQUEST_CHANGED, validateVisitStatus } from '../visitRequests';

/** A row of public.visit_requests as Supabase returns it. */
interface VisitRequestRow {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  email: string | null;
  /** Postgres `date`, returned as "YYYY-MM-DD". */
  visit_date: string;
  visitors: number;
  purpose: VisitPurpose;
  message: string | null;
  status: VisitStatus;
}

const COLUMNS =
  'id, created_at, name, phone, email, visit_date, visitors, purpose, message, status';

function fromRow(row: VisitRequestRow): VisitRequest {
  return {
    id: row.id,
    createdAt: row.created_at,
    name: row.name,
    phone: row.phone,
    email: row.email || undefined,
    // Kept as the plain "YYYY-MM-DD" string: parsing it as a Date would shift the day.
    visitDate: row.visit_date,
    visitors: row.visitors,
    purpose: row.purpose,
    message: row.message || undefined,
    status: row.status,
  };
}

function friendlyError(error: PostgrestError, action: string): Error {
  // 42501 = insufficient privilege (a grant or RLS rejected the request).
  if (error.code === '42501') {
    return new Error(`You do not have permission to ${action} visit requests.`);
  }
  return new Error(`Could not ${action} the visit request. Please try again.`);
}

/** Visit requests backed by public.visit_requests. Grants and RLS decide who may read or change them. */
export function createSupabaseVisitRequests(supabase: SupabaseClient): VisitRequestRepository {
  return {
    async list() {
      const { data, error } = await supabase
        .from('visit_requests')
        .select(COLUMNS)
        .order('visit_date', { ascending: true })
        .order('created_at', { ascending: true })
        .overrideTypes<VisitRequestRow[], { merge: false }>();
      if (error) throw friendlyError(error, 'load');
      return data.map(fromRow);
    },

    async setStatus(id, status) {
      validateVisitStatus(status);
      // Staff may update only the status column, so send nothing else.
      const { data, error } = await supabase
        .from('visit_requests')
        .update({ status })
        .eq('id', id)
        .select('id');
      if (error) throw friendlyError(error, 'update');
      // RLS silently filters rows it will not update, so an empty result means nothing changed.
      if (!data || data.length === 0) throw new Error(NO_VISIT_REQUEST_CHANGED);
    },

    async delete(id) {
      const { data, error } = await supabase
        .from('visit_requests')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) throw friendlyError(error, 'delete');
      if (!data || data.length === 0) throw new Error(NO_VISIT_REQUEST_CHANGED);
    },
  };
}
