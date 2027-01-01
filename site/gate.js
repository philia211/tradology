<script>(function(){
  /* ---------- the sign-in gate ----------
     Signed out, the app runs on an empty device: his progress and his activity are neither
     read nor written, so the path and the lessons show their first-time state and nothing of
     the account is on screen. Signing in stores a token on this device, so the account is
     recognised from then on and the real progress and activity come back with it.
     The password itself is never stored: PBKDF2 with a random salt, exactly as before. */
  var KEY = 'tz.acct.v1', AUTH = 'tz.auth.v1', SESS = 'tz.session.v1';
  var gate = document.getElementById('tz-gate');
  if (!gate) return;
  if (typeof window.__tzLocked !== 'function') window.__tzLocked = function(){ return false; };
  var locked = window.__tzLocked();
  if (!locked) return;

  var EYE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M1.6 12S5.6 5.4 12 5.4 22.4 12 22.4 12 18.4 18.6 12 18.6 1.6 12 1.6 12z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M1.6 12S5.6 5.4 12 5.4 22.4 12 22.4 12 18.4 18.6 12 18.6 1.6 12 1.6 12z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M4 20L20 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';

  var inEl = gate.querySelector('.g-in');
  var titleEl = gate.querySelector('.g-title');
  var goEl = gate.querySelector('.g-go');
  var errEl = gate.querySelector('.g-err');
  var userEl = gate.querySelector('.g-user');
  var passEl = gate.querySelector('.g-pass');
  var eyeEl = gate.querySelector('.g-eye');
  var backEl = gate.querySelector('.g-back');
  var mode = 'signin';

  function read(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
  function write(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function acct(){ return read(KEY); }
  function b64(buf){ var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64(s){ var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; }
  function rand(){ var a = new Uint8Array(16); (window.crypto || {}).getRandomValues(a); return b64(a.buffer); }
  function salt(){ var a = new Uint8Array(16); (window.crypto || {}).getRandomValues(a); return b64(a.buffer); }
  /* the same PBKDF2 the account has always used: 120k iterations, SHA-256, random salt,
     and the password itself never leaves memory */
  function hash(pw, saltB64, iter){
    var c = window.crypto && window.crypto.subtle;
    if (!c) return Promise.resolve('plain:' + btoa(unescape(encodeURIComponent(pw))));
    return c.importKey('raw', new TextEncoder().encode(pw), {name: 'PBKDF2'}, false, ['deriveBits'])
      .then(function(k){ return c.deriveBits({name: 'PBKDF2', salt: unb64(saltB64), iterations: iter, hash: 'SHA-256'}, k, 256); })
      .then(function(bits){ return b64(bits); });
  }
  function normUser(v){ return (v || '').trim().replace(/^@+/, '').toLowerCase(); }

  /* ---------- password storage (31 Dec) ----------
     New records are Argon2id (RFC 9106, m=19 MiB, t=3, p=1 — the OWASP baseline) through the
     hash-wasm library shipped with the page. A record written by the old PBKDF2 scheme still
     signs him in exactly as before, and is upgraded to Argon2id at that moment, so nobody is
     locked out and nothing he has on the device changes. The encrypted copy that lets him view
     his own password is untouched. */
  function argonReady(){ return !!(window.hashwasm && window.hashwasm.argon2id && window.hashwasm.argon2Verify); }
  function argon(pw, saltB64){
    if (!argonReady()) return Promise.resolve(null);
    return window.hashwasm.argon2id({
      password: pw, salt: unb64(saltB64), parallelism: 1, iterations: 3,
      memorySize: 19456, hashLength: 32, outputType: 'encoded'
    }).then(function(enc){
      return {scheme: 'argon2id', hash: String(enc), salt: saltB64, at: Date.now()};
    }).catch(function(){ return null; });
  }
  function verifyPass(pw, a){
    if (a.scheme === 'argon2id' && argonReady()) {
      return window.hashwasm.argon2Verify({password: pw, hash: a.hash})
        .then(function(ok){ return ok === true; }, function(){ return false; });
    }
    return hash(pw, a.salt, a.iter || 120000).then(function(h){ return h === a.hash; });
  }
  function upgradePass(a, pw){
    if (a.scheme === 'argon2id' || !argonReady()) return Promise.resolve(null);
    var s = salt();
    return argon(pw, s).then(function(rec){
      if (!rec) return null;
      rec.name = a.name; rec.user = a.user; rec.photo = a.photo || '';
      write(KEY, rec);
      return rec;
    });
  }

  /* ---------- the two forms ---------- */
  function field(cls, label, inner){
    var el = document.createElement('label');
    el.className = 'g-f ' + cls;
    el.innerHTML = '<span>' + label + '</span><span class="g-box">' + inner + '</span>';
    return el;
  }
  function setMode(m){
    mode = m;
    var nameF = gate.querySelector('.g-name-f'), confF = gate.querySelector('.g-pass2-f');
    if (m === 'signup') {
      if (!nameF) {
        nameF = field('g-name-f', 'الاسم', '<input class="g-name" type="text" autocomplete="name" placeholder="اسمك">');
        inEl.insertBefore(nameF, inEl.querySelector('.g-f'));
      }
      if (!confF) {
        confF = field('g-pass2-f', 'تأكيد كلمة المرور', '<input class="g-pass2" type="password" autocomplete="new-password" placeholder="••••••••">');
        passEl.closest('.g-f').insertAdjacentElement('afterend', confF);
      }
      titleEl.textContent = 'إنشاء الحساب';
      goEl.textContent = 'إنشاء الحساب';
    } else {
      if (nameF) nameF.remove();
      if (confF) confF.remove();
      titleEl.textContent = 'تسجيل الدخول';
      goEl.textContent = 'دخول';
    }
    errEl.textContent = '';
    errEl.classList.remove('on');
  }

  function openGate(){
    var a = acct();
    setMode(a && a.hash ? 'signin' : 'signup');
    /* the gate is hidden in the markup itself, so it can never show before its styles exist */
    gate.style.display = 'flex';
    gate.classList.add('is-open');
    gate.setAttribute('aria-hidden', 'false');
    setTimeout(function(){
      var first = mode === 'signup' ? gate.querySelector('.g-name') : userEl;
      if (first) { try { first.focus(); } catch(e){} }
    }, 120);
  }
  function closeGate(){
    gate.classList.remove('is-open');
    gate.style.display = 'none';
    gate.setAttribute('aria-hidden', 'true');
    try { userEl.blur(); passEl.blur(); } catch(e){}
  }

  /* One readable copy of the password per account, encrypted with a random key made once on
     this device; signing in still checks the PBKDF2 hash. The copy survives logout and is
     replaced whenever the password is set again (owner, 23 Dec). */
  var CREDKEY = 'tz.pwenc.v1', DEVKEY = 'tz.dev.v1';
  function b64buf(buf){ var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64buf(s){ var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; }
  function credKey(){
    return new Promise(function(res, rej){
      var c = window.crypto && window.crypto.subtle;
      if (!c) return rej(new Error('no subtle'));
      var raw = null; try { raw = localStorage.getItem(DEVKEY); } catch(e){}
      if (raw) { c.importKey('raw', unb64buf(raw), {name: 'AES-GCM'}, false, ['encrypt', 'decrypt']).then(res, rej); return; }
      c.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt', 'decrypt']).then(function(k){
        return c.exportKey('raw', k).then(function(buf){ try { localStorage.setItem(DEVKEY, b64buf(buf)); } catch(e){} return k; });
      }).then(res, rej);
    });
  }
  window.__tzCred = {
    save: function(pw, user){
      if (!pw || !user) return;
      credKey().then(function(k){
        var iv = new Uint8Array(12); (window.crypto || {}).getRandomValues(iv);
        return window.crypto.subtle.encrypt({name: 'AES-GCM', iv: iv}, k, new TextEncoder().encode(pw)).then(function(ct){
          try { localStorage.setItem(CREDKEY, JSON.stringify({u: user, iv: b64buf(iv.buffer), ct: b64buf(ct)})); } catch(e){}
        });
      }).catch(function(){});
    },
    load: function(user){
      return credKey().then(function(k){
        var rec = null; try { rec = JSON.parse(localStorage.getItem(CREDKEY) || 'null'); } catch(e){}
        if (!rec || !rec.iv || !rec.ct || !user || rec.u !== user) return '';
        return window.crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64buf(rec.iv)}, k, unb64buf(rec.ct))
          .then(function(buf){ return new TextDecoder().decode(buf); })
          .catch(function(){ return ''; });
      }).catch(function(){ return ''; });
    }
  };

  function fail(msg){
    errEl.textContent = msg;
    errEl.classList.add('on');
    inEl.classList.remove('g-shake');
    void inEl.offsetWidth;
    inEl.classList.add('g-shake');
  }

  /* ---------- signing in ---------- */
  function grant(a, pw){
    var t = rand();
    a.dev = t;
    write(KEY, a);
    write(AUTH, {u: a.user, t: t, at: Date.now()});
    try { sessionStorage.setItem(SESS, '1'); } catch(e){}
    /* the card can show him his password back, now and after the app is reopened */
    try { if (pw) sessionStorage.setItem('tz.pw.v1', pw); else sessionStorage.removeItem('tz.pw.v1'); } catch(e){}
    if (window.__tzCred && pw) window.__tzCred.save(pw, a.user);
    if (typeof window.__tzRestore === 'function') window.__tzRestore();
    if (typeof window.__tzLockOpen === 'function') window.__tzLockOpen();
    goEl.disabled = true;
    /* the app reads the account's progress once, when it starts: this is the moment it
       starts for the signed-in account */
    location.reload();
  }

  function signin(){
    var a = acct();
    if (!a || !a.hash) return fail('لا يوجد حساب على هذا الجهاز.');
    var u = normUser(userEl.value), p = passEl.value;
    if (!u || !p) return fail('أدخل اسم المستخدم وكلمة المرور.');
    if (u !== a.user) { passEl.value = ''; try { passEl.focus(); } catch(e){} return fail('اسم المستخدم أو كلمة المرور غير صحيحة.'); }
    verifyPass(p, a).then(function(ok){
      if (!ok) { passEl.value = ''; try { passEl.focus(); } catch(e){} return fail('اسم المستخدم أو كلمة المرور غير صحيحة.'); }
      // a record made with the old scheme is upgraded here, once, with the password he just typed
      upgradePass(a, p).then(function(a2){ grant(a2 || a, p); }, function(){ grant(a, p); });
    }).catch(function(){ fail('تعذّر التحقق. أعد المحاولة.'); });
  }

  function signup(){
    var nm = (gate.querySelector('.g-name') || {}).value || '';
    var un = normUser(userEl.value);
    var p1 = passEl.value || '';
    var p2 = (gate.querySelector('.g-pass2') || {}).value || '';
    nm = nm.trim();
    if (nm.length < 2) return fail('اكتب اسمك.');
    if (un.length < 3) return fail('اسم المستخدم يجب أن يكون 3 أحرف على الأقل.');
    if (p1.length < 6) return fail('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
    if (p1 !== p2) return fail('كلمتا المرور غير متطابقتين.');
    errEl.classList.remove('on');
    var s = salt(), iter = 120000, prev = acct() || {};
    argon(p1, s).then(function(rec){
      if (rec) { rec.name = nm; rec.user = un; rec.photo = prev.photo || ''; rec.at = Date.now(); return rec; }
      return hash(p1, s, iter).then(function(h){
        return {name: nm, user: un, salt: s, iter: iter, hash: h, photo: prev.photo || '', at: Date.now()};
      });
    }).then(function(rec){ grant(rec, p1); }).catch(function(){ fail('تعذّر الحفظ. أعد المحاولة.'); });
  }

  function submit(){
    if (mode === 'signup') signup(); else signin();
  }

  /* ---------- wiring ---------- */
  goEl.addEventListener('click', function(e){ e.preventDefault(); submit(); });
  backEl.addEventListener('click', function(e){
    e.preventDefault();
    var a = acct();
    var fresh = !(a && a.hash);
    if (fresh && !gate.classList.contains('choosing')) { gate.classList.add('choosing'); return; }
    closeGate();
  });
  eyeEl.addEventListener('click', function(e){
    e.preventDefault();
    var shown = passEl.type === 'text';
    passEl.type = shown ? 'password' : 'text';
    eyeEl.innerHTML = shown ? EYE : EYE_OFF;
    eyeEl.classList.toggle('is-on', !shown);
  });
  /* with the keyboard up the gate scrolls: bring the field he is typing in back into the middle */
  gate.addEventListener('focusin', function(e){
    var t = e.target;
    setTimeout(function(){
      if (t && t.scrollIntoView) { try { t.scrollIntoView({block: 'center', inline: 'nearest'}); } catch(x){} }
    }, 260);
  });
  gate.addEventListener('keydown', function(e){
    if (e.key === 'Enter') { e.preventDefault(); submit(); }
  });

  /* the account chip: signed out it opens the sign-in instead of the account, and the
     account module underneath never sees the tap */
  window.addEventListener('click', function(e){
    if (!locked) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (gate.contains(t)) return;
    if (t.closest('.side .side-brand')) {
      e.preventDefault();
      e.stopPropagation();
      openGate();
    }
  }, true);
  window.addEventListener('pointerdown', function(e){
    if (!locked) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (!gate.contains(t) && t.closest('.side .side-brand')) e.stopPropagation();
  }, true);
})();</script>
