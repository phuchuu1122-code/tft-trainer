const ALLOWED_RIOT_HOSTS = new Set([
  'vn2.api.riotgames.com',
  'kr.api.riotgames.com',
  'na1.api.riotgames.com',
  'euw1.api.riotgames.com',
  'sg2.api.riotgames.com',
  'tw2.api.riotgames.com',
  'sea.api.riotgames.com',
  'asia.api.riotgames.com',
  'americas.api.riotgames.com',
  'europe.api.riotgames.com',
]);

function jsonResponse(data, status = 200, cacheControl = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': cacheControl,
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Official Riot Games TFT API proxy (bypasses browser CORS safely)
    if (url.pathname === '/api/riot-tft' && request.method === 'GET') {
      const host = url.searchParams.get('host') || '';
      const apiPath = url.searchParams.get('path') || '';
      const token = (request.headers.get('x-riot-token') || '').trim();

      if (!ALLOWED_RIOT_HOSTS.has(host)) {
        return jsonResponse({ error: 'Host Riot API không hợp lệ.' }, 400);
      }
      if (!apiPath.startsWith('/tft/')) {
        return jsonResponse({ error: 'Endpoint TFT API không hợp lệ.' }, 400);
      }
      if (!token) {
        return jsonResponse({ error: 'Thiếu X-Riot-Token (Riot API Key).' }, 401);
      }

      try {
        const upstream = await fetch(`https://${host}${apiPath}`, {
          headers: {
            'X-Riot-Token': token,
            Accept: 'application/json',
          },
        });
        const body = await upstream.text();
        return new Response(body, {
          status: upstream.status,
          headers: {
            'Content-Type': upstream.headers.get('content-type') || 'application/json',
            'Cache-Control': 'no-store',
          },
        });
      } catch (err) {
        return jsonResponse(
          { error: `Cloudflare Worker Proxy error: ${err instanceof Error ? err.message : String(err)}` },
          502
        );
      }
    }

    // 2. Shared Challenger Cache backed by Cloudflare D1 (env.DB)
    if (url.pathname === '/api/challenger-cache') {
      if (!env || !env.DB) {
        return jsonResponse({ error: 'D1 database chưa được kết nối.' }, 503);
      }

      if (request.method === 'GET') {
        const server = (url.searchParams.get('server') || 'vn2').toLowerCase();
        try {
          const row = await env.DB.prepare(
            'SELECT server, patch, matches_analyzed, players_scanned, comps_json, updated_at FROM challenger_snapshots WHERE server = ?'
          )
            .bind(server)
            .first();

          if (!row) {
            return jsonResponse({ found: false, payload: null });
          }

          return jsonResponse(
            {
              found: true,
              payload: {
                server: row.server,
                patch: row.patch,
                matchesAnalyzed: row.matches_analyzed,
                playersScanned: row.players_scanned,
                comps: JSON.parse(row.comps_json),
                updatedAt: row.updated_at,
              },
            },
            200,
            'public, max-age=60, s-maxage=120'
          );
        } catch (err) {
          return jsonResponse({ error: String(err) }, 500);
        }
      }

      if (request.method === 'POST') {
        try {
          const body = await request.json();
          const server = String(body.server || 'vn2').toLowerCase();
          const patch = String(body.patch || '19.1c');
          const matchesAnalyzed = Number(body.matchesAnalyzed || 0);
          const playersScanned = Number(body.playersScanned || 0);
          const compsJson = JSON.stringify(body.comps || []);
          const updatedAt = String(body.updatedAt || new Date().toISOString());

          await env.DB.prepare(
            `INSERT INTO challenger_snapshots (server, patch, matches_analyzed, players_scanned, comps_json, updated_at)
             VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT(server) DO UPDATE SET
               patch = excluded.patch,
               matches_analyzed = excluded.matches_analyzed,
               players_scanned = excluded.players_scanned,
               comps_json = excluded.comps_json,
               updated_at = excluded.updated_at`
          )
            .bind(server, patch, matchesAnalyzed, playersScanned, compsJson, updatedAt)
            .run();

          return jsonResponse({ ok: true, server, updatedAt });
        } catch (err) {
          return jsonResponse({ error: String(err) }, 500);
        }
      }
    }

    // 3. Health check endpoint
    if (url.pathname === '/api/health') {
      return jsonResponse({
        ok: true,
        service: 'tft-trainer',
        dbConnected: Boolean(env && env.DB),
      });
    }

    return new Response('Not Found', { status: 404 });
  },
};
