'use strict';
/* Verbinding voor "Samen spelen": unieke spelersnamen en spelkamers via Supabase (EU). */
const NET = (() => {
  const URL = 'https://qgknorctvcdfcinbpeau.supabase.co';
  const KEY = 'sb_publishable_4rZMWAI2ETXXpOwrqL1A-Q_p_PzAEzl'; // publieke sleutel, mag in de app staan
  let sb = null, laden = null;
  const laad = () => window.supabase ? Promise.resolve() : (laden || (laden = new Promise((ok, nee) => {
    const s = document.createElement('script'); s.src = 'vendor/supabase.js';
    s.onload = ok; s.onerror = () => { laden = null; nee(new Error('laden')); }; document.head.append(s);
  })));
  const db = () => sb || (sb = window.supabase.createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } }));
  async function claim(bijv, woord, nummer) {
    await laad(); const { data, error } = await db().rpc('taco_naam_claim', { p_bijv: bijv, p_woord: woord, p_nummer: nummer });
    if (error) throw error; return data;
  }
  async function check(id, geheim) {
    await laad(); const { data, error } = await db().rpc('taco_naam_check', { p_id: id, p_geheim: geheim });
    if (error) throw error; return data === true;
  }
  // één kamer per spelcode; berichten gaan rechtstreeks naar de andere speler
  function kamer(code, id, on, info) {
    const ch = db().channel('taco-' + code, { config: { broadcast: { self: false }, presence: { key: id } } });
    ch.on('broadcast', { event: 'm' }, ({ payload }) => { if (payload && typeof payload.t === 'string') on.bericht(payload); });
    ch.on('presence', { event: 'sync' }, () => on.leden(ch.presenceState()));
    ch.subscribe(async s => {
      if (s === 'SUBSCRIBED') { try { await ch.track(info()); } catch {} on.klaar(); }
      else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') on.fout(s);
    });
    return {
      stuur: p => { try { ch.send({ type: 'broadcast', event: 'm', payload: p }); } catch {} },
      track: () => { try { ch.track(info()); } catch {} },
      weg: () => { try { db().removeChannel(ch); } catch {} }
    };
  }
  return { laad, claim, check, kamer };
})();
