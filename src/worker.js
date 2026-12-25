// Anvilborn: strona gry (pliki z katalogu public) i pokoje do wspólnej gry.
// Serwer niczego nie zapisuje. Przekazuje tylko wiadomości między graczami w jednym pokoju.
import {DurableObject} from 'cloudflare:workers';

const MAX = 4;                       // graczy w pokoju
const CODE = /^[A-HJ-NP-Z2-9]{5}$/;  // bez liter i cyfr, które łatwo pomylić
const SIZE = 96 * 1024;              // największa wiadomość
const RATE = 60, BURST = 240;        // wiadomości na sekundę i zapas na chwilowy skok
const json = (o, s = 200) => new Response(JSON.stringify(o), {status: s, headers: {'content-type': 'application/json', 'cache-control': 'no-store'}});
const name = s => (s || '').replace(/[\p{C}<>&"']/gu, '').trim().slice(0, 18) || 'Kowal';

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/ping') return json({anvilborn: 1, max: MAX});
    if (u.pathname === '/api/room') {
      if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return json({error: 'websocket'}, 426);
      // tylko gra z tej samej strony może korzystać z pokoi
      const o = req.headers.get('Origin');
      let same = false;
      try { same = !!o && new URL(o).host === u.host; } catch {}
      if (!same) return json({error: 'origin'}, 403);
      const c = (u.searchParams.get('c') || '').toUpperCase();
      if (!CODE.test(c)) return json({error: 'code'}, 400);
      return env.ROOMS.get(env.ROOMS.idFromName(c)).fetch(req);
    }
    if (u.pathname.startsWith('/api/')) return json({error: 'not found'}, 404);
    return env.ASSETS.fetch(req);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.lim = new Map();
    // odpowiedź na "ping" nie budzi pokoju
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  who() {
    const l = [];
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a && a.id >= 0 && ws.readyState === 1) l.push({ws, ...a});
    }
    return l.sort((a, b) => a.id - b.id);
  }
  async fetch(req) {
    const u = new URL(req.url), make = u.searchParams.get('new') === '1', l = this.who();
    const [client, ws] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(ws);
    const no = why => { ws.serializeAttachment({id: -1}); ws.send('!' + why); ws.close(4000, why); return new Response(null, {status: 101, webSocket: client}); };
    if (make && l.length) return no('taken');
    if (!make && !l.length) return no('empty');
    if (l.length >= MAX) return no('full');
    let id = 0;
    while (l.some(p => p.id === id)) id++;
    const n = name(u.searchParams.get('n'));
    ws.serializeAttachment({id, n});
    ws.send('@' + JSON.stringify({id, max: MAX, l: [...l.map(p => [p.id, p.n]), [id, n]]}));
    this.send('+' + JSON.stringify([id, n]), id);
    return new Response(null, {status: 101, webSocket: client});
  }
  send(m, not) {
    for (const p of this.who()) if (p.id !== not) try { p.ws.send(m); } catch {}
  }
  // wiadomość zaczyna się od adresu: "*" to wszyscy, cyfra to jeden gracz
  webSocketMessage(ws, m) {
    const a = ws.deserializeAttachment();
    if (!a || a.id < 0) return;
    if (typeof m !== 'string' || m.length > SIZE) return ws.close(4001, 'size');
    const t = Date.now(), r = this.lim.get(a.id) || {k: BURST, t};
    r.k = Math.min(BURST, r.k + (t - r.t) / 1000 * RATE);
    r.t = t;
    this.lim.set(a.id, r);
    if (--r.k < 0) { this.lim.delete(a.id); return ws.close(4002, 'rate'); }
    const to = m[0], out = a.id + m.slice(1);
    if (to === '*') return this.send(out, a.id);
    const id = +to;
    for (const p of this.who()) if (p.id === id && id !== a.id) try { p.ws.send(out); } catch {}
  }
  gone(ws) {
    const a = ws.deserializeAttachment();
    if (!a || a.id < 0) return;
    ws.serializeAttachment({id: -1});
    this.lim.delete(a.id);
    this.send('-' + a.id, a.id);
  }
  webSocketClose(ws, code) {
    this.gone(ws);
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code); } catch {}
  }
  webSocketError(ws) { this.gone(ws); }
}
