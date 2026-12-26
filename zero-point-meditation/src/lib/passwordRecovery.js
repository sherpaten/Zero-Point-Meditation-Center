// The production origin is the only recovery destination requested by the application.
// Supabase may fall back to its Site URL; index.html preserves recovery fragments
// and normalizes that landing to the dedicated recovery route before SDK startup.
export const passwordRecoveryRedirect = 'https://www.zeropointmeditationcenter.org/password-recovery';

export function recoveryTokenFromHash(hash) {
  const params = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  return params.get('type') === 'recovery' && params.get('refresh_token')
    ? params.get('access_token') : null;
}

// Memory only. A link marker alone or an unrelated existing session is not proof
// of recovery. Trust a Supabase PASSWORD_RECOVERY event or the matching token
// supplied by the recovery link, then verify the user with Auth before updating.
export function createRecoveryLatch(initialToken) {
  let token = initialToken || null;
  return {
    observe(event, session) {
      if (event === 'PASSWORD_RECOVERY' && session?.access_token) token = session.access_token;
      if (event === 'SIGNED_OUT') token = null;
    },
    matches(session) { return Boolean(token && session?.access_token === token); },
    clear() { token = null; },
  };
}
