'use strict';
/* Play together: safe generated player names and live rooms (Supabase, EU). Same backend as the other Leerpret games. */
const NET = (() => {
  const URL = 'https://qgknorctvcdfcinbpeau.supabase.co';
  const KEY = 'sb_publishable_4rZMWAI2ETXXpOwrqL1A-Q_p_PzAEzl'; // public key, safe to ship in the app
  let sb = null, loading = null;
  const load = () => window.supabase ? Promise.resolve() : (loading || (loading = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'vendor/supabase.js';
    s.onload = ok; s.onerror = () => { loading = null; no(new Error('load')); }; document.head.append(s);
  })));
  const db = () => sb || (sb = window.supabase.createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } }));
  async function claim(adj, word, num) { await load(); const { data, error } = await db().rpc('wacky_naam_claim', { p_bijv: adj, p_woord: word, p_nummer: num }); if (error) throw error; return data; }
  async function check(id, secret) { await load(); const { data, error } = await db().rpc('wacky_naam_check', { p_id: id, p_geheim: secret }); if (error) throw error; return data === true; }
  // one room per 4-letter code, up to 4 players
  function room(code, id, on, info) {
    const ch = db().channel('footballfame-' + code, { config: { broadcast: { self: false }, presence: { key: id } } });
    ch.on('broadcast', { event: 'm' }, ({ payload }) => { if (payload && typeof payload.t === 'string') on.msg(payload); });
    ch.on('presence', { event: 'sync' }, () => on.members(ch.presenceState()));
    ch.subscribe(async s => { if (s === 'SUBSCRIBED') { try { await ch.track(info()); } catch {} on.ready(); } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') on.fail(s); });
    return { stuur: p => { try { ch.send({ type: 'broadcast', event: 'm', payload: p }); } catch {} }, track: () => { try { ch.track(info()); } catch {} }, weg: () => { try { db().removeChannel(ch); } catch {} } };
  }
  return { load, claim, check, room };
})();
