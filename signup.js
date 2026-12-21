const SUPA_URL = 'https://gpazetxhwmmkrxhyuoij.supabase.co';
const SUPA_KEY = 'sb_publishable_LVHdcQJCTkGnDZwJ0ivozg_Hgt_fp2O';
const SESSION_KEY = 'career-google-22dec';

const f = document.getElementById('f');
const err = document.getElementById('err');
const go = document.getElementById('go');
const done = document.getElementById('done');

function showError(msg) {
  err.textContent = msg;
  err.hidden = false;
}

f.addEventListener('submit', async (e) => {
  e.preventDefault();
  err.hidden = true;

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const whatsapp = document.getElementById('whatsapp').value.trim();
  const university = document.getElementById('university').value.trim();
  const statusEl = f.querySelector('input[name="student_status"]:checked');
  const student_status = statusEl ? statusEl.value : 'طالب';

  if (name.length < 2) return showError('اكتب اسمك.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showError('الإيميل مش صحيح.');
  if (whatsapp && whatsapp.replace(/[^\d]/g, '').length < 8) return showError('رقم الواتساب مش كامل — أو سيب الخانة فاضية.');

  go.disabled = true;
  go.textContent = 'بنحفظ…';

  try {
    const r = await fetch(SUPA_URL + '/rest/v1/session_signups', {
      method: 'POST',
      headers: {
        apikey: SUPA_KEY,
        Authorization: 'Bearer ' + SUPA_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        name, email,
        whatsapp: whatsapp || null,
        student_status,
        university: university || null,
        session_key: SESSION_KEY
      })
    });

    if (r.status === 201 || r.status === 204) {
      f.hidden = true;
      document.getElementById('intro').hidden = true;
      done.hidden = false;
      document.getElementById('doneMsg').textContent =
        'هنبعتلك تذكير على ' + email + ' قبل السيشن. لو محتاج تعدّل حاجة، رد على نفس الإيميل.';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (r.status === 409) {
      f.hidden = true;
      document.getElementById('intro').hidden = true;
      done.hidden = false;
      document.getElementById('doneMsg').textContent =
        'الإيميل ده مسجل عندنا بالفعل (' + email + '). مفيش داعي تسجّل تاني — التذكيرات هتوصلك.';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    showError('مش عارفين نسجلك دلوقتي. جرّب تاني بعد شوية.');
  } catch (e) {
    showError('النت قطع في النص. جرّب تاني.');
  } finally {
    go.disabled = false;
    go.textContent = 'سجّل في السيشن';
  }
});

document.getElementById('again').addEventListener('click', (e) => {
  e.preventDefault();
  f.reset();
  f.hidden = false;
  document.getElementById('intro').hidden = false;
  done.hidden = true;
  err.hidden = true;
});
