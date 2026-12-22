import type { Enquiry } from '@ashram/types';
import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import { NO_ENQUIRY_CHANGED, validateEnquiry } from '../enquiries';
import type { EnquiryRepository } from '../repositories';

/** A row of public.enquiries as Supabase returns it. */
interface EnquiryRow {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  subject: string | null;
  message: string;
  handled: boolean;
  created_at: string;
  updated_at: string;
}

const COLUMNS = 'id, name, email, phone, subject, message, handled, created_at, updated_at';

function fromRow(row: EnquiryRow): Enquiry {
  return {
    id: row.id,
    name: row.name,
    email: row.email || undefined,
    phone: row.phone || undefined,
    subject: row.subject ?? '',
    message: row.message,
    handled: row.handled,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Empty optional fields are stored as null, not as empty strings. */
function blankToNull(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function friendlyError(error: PostgrestError, action: string): Error {
  // 42501 = insufficient privilege (RLS rejected the request).
  if (error.code === '42501') {
    return new Error(`You do not have permission to ${action} messages.`);
  }
  return new Error(`Could not ${action} the message. Please try again.`);
}

/** Contact-form messages backed by public.enquiries. RLS decides who may read or change them. */
export function createSupabaseEnquiries(supabase: SupabaseClient): EnquiryRepository {
  return {
    async list() {
      const { data, error } = await supabase
        .from('enquiries')
        .select(COLUMNS)
        .order('created_at', { ascending: false })
        .overrideTypes<EnquiryRow[], { merge: false }>();
      if (error) throw friendlyError(error, 'load');
      return data.map(fromRow);
    },

    async submit(input) {
      validateEnquiry(input);
      // No .select(): visitors may insert but not read, so asking for the row back would fail.
      const { error } = await supabase.from('enquiries').insert({
        name: input.name.trim(),
        email: blankToNull(input.email),
        phone: blankToNull(input.phone),
        subject: input.subject.trim(),
        message: input.message.trim(),
      });
      if (error) throw friendlyError(error, 'send');
    },

    async setHandled(id, handled) {
      // Only `handled` and `updated_at` may be updated.
      const { data, error } = await supabase
        .from('enquiries')
        .update({ handled, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select('id');
      if (error) throw friendlyError(error, 'update');
      // RLS silently filters rows it will not update, so an empty result means nothing changed.
      if (!data || data.length === 0) throw new Error(NO_ENQUIRY_CHANGED);
    },

    async delete(id) {
      const { data, error } = await supabase.from('enquiries').delete().eq('id', id).select('id');
      if (error) throw friendlyError(error, 'delete');
      if (!data || data.length === 0) throw new Error(NO_ENQUIRY_CHANGED);
    },
  };
}
