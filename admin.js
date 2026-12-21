const SUPA_URL = 'https://gpazetxhwmmkrxhyuoij.supabase.co';
const SUPA_KEY = 'sb_publishable_LVHdcQJCTkGnDZwJ0ivozg_Hgt_fp2O';
const SESSION_KEY = 'career-google-22dec';

const gate = document.getElementById('gate');
const app = document.getElementById('app');
const gateErr = document.getElementById('gateErr');
const keyInput = document.getElementById('key');
const list = document.getElementById('list');
const nEl = document.getElementById('n');

let adminKey = '';
let rows = [];
let timer = null;

function hashKey() {
  const h = location.hash.replace(/^#/, '');
  const p = new URLSearchParams(h);
  return p.get('k') || '';
}

async function keyOk(k) {
  const r = await fetch(SUPA_URL + '/rest/v1/rpc/signup_admin_ok', {
    method: 'POST',
    headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ k })
  });
  if (!r.ok) return false;
  return (await r.json()) === true;
}

async function load() {
  const r = await fetch(
    SUPA_URL + '/rest/v1/session_signups?select=id,name,email,whatsapp,student_status,university,created_at&session_key=eq.' + encodeURIComponent(SESSION_KEY) + '&order=created_at.desc',
    { headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'x-admin-key': adminKey } }
  );
  if (!r.ok) throw new Error('read failed');
  rows = await r.json();
  render();
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function when(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch (e) { return ''; }
}

function render() {
  nEl.textContent = rows.length;
  if (!rows.length) {
    list.innerHTML = '<p class="empty">مفيش تسجيلات لسه. أول ما حد يسجّل هيظهر هنا.</p>';
    return;
  }
  list.innerHTML = rows.map(r => `
    <div class="row">
      <div class="n">${esc(r.name)}</div>
      <div class="e">${esc(r.email)}</div>
      <div class="m">
        <span>${esc(r.student_status || '')}</span>
        ${r.university ? '<span>· ' + esc(r.university) + '</span>' : ''}
        ${r.whatsapp ? '<span>· ' + esc(r.whatsapp) + '</span>' : ''}
        <span>· ${when(r.created_at)}</span>
      </div>
    </div>`).join('');
}

async function open(k) {
  gateErr.hidden = true;
  const ok = await keyOk(k);
  if (!ok) {
    gateErr.textContent = 'المفتاح مش صح.';
    gateErr.hidden = false;
    return;
  }
  adminKey = k;
  gate.hidden = true;
  app.hidden = false;
  await load();
  clearInterval(timer);
  timer = setInterval(() => { load().catch(() => {}); }, 60000);
}

document.getElementById('open').addEventListener('click', () => {
  const k = keyInput.value.trim();
  if (k) open(k);
});
keyInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') document.getElementById('open').click(); });

document.getElementById('refresh').addEventListener('click', () => { load().catch(() => {}); });

document.getElementById('copy').addEventListener('click', async () => {
  const emails = rows.map(r => r.email).join(', ');
  try {
    await navigator.clipboard.writeText(emails);
    document.getElementById('copy').textContent = 'اتنسخ ✓';
    setTimeout(() => { document.getElementById('copy').textContent = 'نسخ الإيميلات'; }, 1800);
  } catch (e) {
    prompt('انسخي الإيميلات:', emails);
  }
});

const k0 = hashKey();
if (k0) open(k0);
