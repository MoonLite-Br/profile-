// MoonLite bug-report Worker.
// POST /report  -> validates, emails the owner (Resend), increments a counter (KV)
// GET  /count   -> { count }
//
// Bindings and settings (see SETUP.md):
//   KV namespace  REPORTS
//   Secret        RESEND_API_KEY, OWNER_EMAIL
//   Variable      ALLOWED_ORIGIN   e.g. https://moonlite-br.github.io
//   Optional      TURNSTILE_SECRET, FROM_EMAIL

const PROJECTS = ['Cpy', 'llmf (llmfree)', 'llmfree-js', 'Cpy2', 'This website'];
const EXT = /\.(png|jpe?g|gif|webp|txt|log|json|zip|pdf)$/i;
const MAX = { title: 120, desc: 4000, steps: 2000, env: 300, files: 3, fileBytes: 3 * 1024 * 1024, perHour: 5 };

const clean = (v, max) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);
const bytesOf = b64 => Math.floor(b64.length * 3 / 4) - (b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = origin !== '' && origin === env.ALLOWED_ORIGIN;
    const cors = allowed ? {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    } : {};
    const json = (data, status = 200) => new Response(JSON.stringify(data), {
      status, headers: { 'Content-Type': 'application/json', ...cors }
    });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    if (url.pathname === '/count' && req.method === 'GET') {
      return json({ count: Number(await env.REPORTS.get('count')) || 0 });
    }

    if (url.pathname === '/report' && req.method === 'POST') {
      if (!allowed) return json({ error: 'Forbidden.' }, 403);

      let b;
      try { b = await req.json(); } catch { return json({ error: 'Invalid request.' }, 400); }

      // Honeypot: bots fill the hidden field. Pretend it worked.
      if (b.website) return json({ ok: true, count: Number(await env.REPORTS.get('count')) || 0 });

      const project = clean(b.project, 40);
      const title = clean(b.title, MAX.title).replace(/\s+/g, ' ');
      const desc = clean(b.desc, MAX.desc);
      if (!PROJECTS.includes(project) || !title || !desc) {
        return json({ error: 'Please choose a project and fill in the title and description.' }, 400);
      }

      const files = [];
      for (const f of (Array.isArray(b.files) ? b.files : []).slice(0, MAX.files)) {
        const name = String(f?.name ?? '').replace(/[^\w.\- ]/g, '_').slice(0, 80);
        const data = String(f?.data ?? '');
        if (!EXT.test(name) || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) {
          return json({ error: 'One of the files has an unsupported type.' }, 400);
        }
        if (bytesOf(data) > MAX.fileBytes) return json({ error: 'A file is larger than 3 MB.' }, 400);
        files.push({ filename: name, content: data });
      }

      const ip = req.headers.get('CF-Connecting-IP') || 'unknown';

      if (env.TURNSTILE_SECRET) {
        const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(b.token || ''), remoteip: ip })
        }).then(r => r.json()).catch(() => ({}));
        if (!v.success) return json({ error: 'Spam check failed. Please try again.' }, 400);
      }

      const rlKey = `rl:${ip}:${Math.floor(Date.now() / 3600000)}`;
      const used = Number(await env.REPORTS.get(rlKey)) || 0;
      if (used >= MAX.perHour) return json({ error: 'Too many reports from your network. Please try again later.' }, 429);

      const count = (Number(await env.REPORTS.get('count')) || 0) + 1;
      const text = [
        `Project: ${project}`,
        `Title: ${title}`,
        '',
        'What happened:',
        desc,
        '',
        'Steps to reproduce:',
        clean(b.steps, MAX.steps) || '(none)',
        '',
        'Environment:',
        clean(b.env, MAX.env) || '(none)',
        '',
        `Attachments: ${files.length}`,
        `Report number: ${count}`
      ].join('\n');

      const mail = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: env.FROM_EMAIL || 'MoonLite Reports <onboarding@resend.dev>',
          to: [env.OWNER_EMAIL],
          subject: `[Report #${count}] [${project}] ${title}`.slice(0, 200),
          text,
          attachments: files
        })
      });
      if (!mail.ok) return json({ error: 'Could not deliver the report. Please try again later.' }, 502);

      await env.REPORTS.put('count', String(count));
      await env.REPORTS.put(rlKey, String(used + 1), { expirationTtl: 3700 });
      return json({ ok: true, count });
    }

    return json({ error: 'Not found.' }, 404);
  }
};
