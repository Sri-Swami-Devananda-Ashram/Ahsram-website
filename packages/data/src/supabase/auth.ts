import type { AdminRole, AdminUser } from '@ashram/types';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AuthService } from '../repositories';

const ADMIN_ROLES: readonly AdminRole[] = ['super_admin', 'editor', 'accounts', 'viewer'];

function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === 'string' && (ADMIN_ROLES as readonly string[]).includes(value);
}

export function createSupabaseAuth(supabase: SupabaseClient): AuthService {
  /** Returns the staff user, or null when the account has no admin role. Throws if the check itself fails. */
  async function loadStaff(id: string, email: string): Promise<AdminUser | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error("Could not check your access. Please try again.");
    if (!data || !isAdminRole(data.role)) return null;
    return {
      id,
      email,
      displayName: data.full_name || email,
      role: data.role,
    };
  }

  return {
    async getCurrentUser() {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return null;
      try {
        return await loadStaff(data.user.id, data.user.email ?? '');
      } catch {
        // Treat a failed access check as signed out, so the login page still loads.
        return null;
      }
    },

    async signIn(email, password) {
      if (!email.trim() || !password) {
        throw new Error('Please enter an email and password.');
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        throw new Error(
          error.code === 'invalid_credentials'
            ? 'Email or password is incorrect.'
            : error.message,
        );
      }

      let user: AdminUser | null;
      try {
        user = await loadStaff(data.user.id, data.user.email ?? '');
      } catch (err) {
        // Don't leave a session behind when the access check fails.
        await supabase.auth.signOut();
        throw err;
      }
      if (!user) {
        await supabase.auth.signOut();
        throw new Error('This account does not have admin access.');
      }
      return user;
    },

    async signOut() {
      await supabase.auth.signOut();
    },

    async requestPasswordReset(email, redirectTo) {
      if (!email.trim()) throw new Error('Please enter your email address.');
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) {
        throw new Error(
          error.status === 429
            ? 'Too many requests. Please wait a few minutes and try again.'
            : 'Could not send the reset email. Please try again.',
        );
      }
    },

    async updatePassword(password) {
      if (password.length < 8) throw new Error('Password must be at least 8 characters.');
      const { error } = await supabase.auth.updateUser({ password });
      if (!error) return;
      switch (error.code) {
        case 'same_password':
          throw new Error('Please choose a password different from your current one.');
        case 'weak_password':
          throw new Error('This password is too weak. Please choose a stronger one.');
        case 'session_not_found':
        case 'session_expired':
          throw new Error('This link is invalid or has expired. Please request a new one.');
        default:
          throw new Error('Could not update your password. Please try again.');
      }
    },
  };
}
