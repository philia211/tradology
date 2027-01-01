<script>(function(){
  var NAME = 'PHILIA', USER = '@PHILIA', INIT = 'P';
  var CHEV = '<svg class="tz-chev" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var EYE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M1.6 12S5.6 5.4 12 5.4 22.4 12 22.4 12 18.4 18.6 12 18.6 1.6 12 1.6 12z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M1.6 12S5.6 5.4 12 5.4 22.4 12 22.4 12 18.4 18.6 12 18.6 1.6 12 1.6 12z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M4 20L20 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  var PEN = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 20h4l10-10-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 6l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  /* ---------- the avatars he can pick from: the app's own blues, nothing imported ---------- */
  function SVG(b){ return '<svg viewBox="0 0 64 64" aria-hidden="true">'
    + '<g transform="translate(-6.88,-6.88) scale(1.215)">' + b + '</g></svg>'; }
  /* ten trader characters: one face, one outfit, one accent each, drawn only in his seven blues */
  var AVATARS = [
  {id: 'value', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#4D79A8"/>' +
    '<path d="M25 47.4L32 41l7 6.4-7 10.6z" fill="#F3F8FD"/>' +
    '<path d="M32 44.6l2.2 2.4-2.2 9.6-2.2-9.6z" fill="#9FC0E3"/>' +
    '<rect x="27.8" y="36.4" width="8.4" height="11" rx="4" fill="#F3F8FD"/>' +
    '<ellipse cx="32" cy="29" rx="11" ry="12" fill="#F3F8FD"/>' +
    '<path d="M20.6 27.2c0-7.6 5-12 11.4-12 4.2 0 7.6 2 9.6 5.4-2.4-1.4-5.2-2-8.6-1.6-3 .4-5.4 1.6-7 3.4-1 1.2-1.8 2.6-2.4 4.8z" fill="#4D79A8"/><path d="M20.6 27.2c1.2-4.6 4-7.6 8-8.8-3.4 2-5.6 4.8-6.6 8.8z" fill="#6E9ECC"/>' +
    '<g fill="#223A5E"><circle cx="27.4" cy="29.4" r="1.5"/><circle cx="36.6" cy="29.4" r="1.5"/></g>' +
    '<g fill="none" stroke="#223A5E" stroke-width="1.3"><circle cx="27.4" cy="29.4" r="2.6"/><circle cx="36.6" cy="29.4" r="2.6"/><path d="M30.3 29.4h3.4"/></g>' +
    '<path d="M24.4 25.4h4.4M35.2 25.4h4.4" stroke="#223A5E" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M29.4 35.8q2.6 1.9 5.2 0" fill="none" stroke="#223A5E" stroke-width="1.5" stroke-linecap="round"/>' +
    '<rect x="38.6" y="52.4" width="5.8" height="5" rx="1.1" fill="#F3F8FD"/>'
  )},
  {id: 'scalp', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#9FC0E3"/>' +
    '<path d="M22.6 50.6c2.4-4.6 5.6-6.8 9.4-6.8s7 2.2 9.4 6.8c-2.8 2.4-5.8 3.6-9.4 3.6s-6.6-1.2-9.4-3.6z" fill="#6E9ECC"/>' +
    '<path d="M19.4 46.6a12.6 10.4 0 0 1 25.2 0" fill="none" stroke="#F3F8FD" stroke-width="3.2" stroke-linecap="round"/>' +
    '<circle cx="19.2" cy="47.4" r="3.8" fill="#D0E1F2"/><circle cx="44.8" cy="47.4" r="3.8" fill="#D0E1F2"/>' +
    '<rect x="27.8" y="36.4" width="8.4" height="10.6" rx="4" fill="#D0E1F2"/>' +
    '<ellipse cx="32" cy="29.4" rx="10.8" ry="11.8" fill="#D0E1F2"/>' +
    '<path d="M21 25c0-6.6 5-10.8 11-10.8s11 4.2 11 10.8z" fill="#6E9ECC"/>' +
    '<path d="M21 25c-3.6.6-5.4 2.2-5.4 4.2h8.2z" fill="#4D79A8"/>' +
    '<g fill="#223A5E"><circle cx="27.6" cy="29.8" r="1.5"/><circle cx="36.4" cy="29.8" r="1.5"/></g>' +
    '<path d="M24.4 26.2h4.4M35.2 26.2h4.4" stroke="#223A5E" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M29.6 36q2.4 2.2 4.8 0" fill="none" stroke="#223A5E" stroke-width="1.5" stroke-linecap="round"/>'
  )},
  {id: 'day', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#4D79A8"/>' +
    '<path d="M21.6 50c2.8-4.8 6.2-7.2 10.4-7.2s7.6 2.4 10.4 7.2c-3 2.6-6.4 4-10.4 4s-7.4-1.4-10.4-4z" fill="#6E9ECC"/>' +
    '<path d="M28.4 53.6v9M35.6 53.6v9" stroke="#F3F8FD" stroke-width="1.6" stroke-linecap="round"/>' +
    '<rect x="27.8" y="36.4" width="8.4" height="10.6" rx="4" fill="#F3F8FD"/>' +
    '<ellipse cx="32" cy="29.4" rx="10.8" ry="11.8" fill="#F3F8FD"/>' +
    '<path d="M21.2 28.4c0-7 4.6-11.8 10.8-11.8s10.8 4.8 10.8 11.8c-1.6-4.8-5.4-7-10.8-7s-9.2 2.2-10.8 7z" fill="#223A5E"/>' +
    '<path d="M20 30.4a12 12 0 0 1 24 0" fill="none" stroke="#F3F8FD" stroke-width="2.8" stroke-linecap="round"/>' +
    '<circle cx="19.4" cy="32.4" r="3.4" fill="#F3F8FD"/><circle cx="44.6" cy="32.4" r="3.4" fill="#F3F8FD"/>' +
    '<path d="M19.4 35.6c0 4.8 2.8 7 6.4 7" fill="none" stroke="#F3F8FD" stroke-width="1.9" stroke-linecap="round"/>' +
    '<circle cx="26.2" cy="42.6" r="1.9" fill="#9FC0E3"/>' +
    '<g fill="#223A5E"><circle cx="27.6" cy="29.8" r="1.5"/><circle cx="36.4" cy="29.8" r="1.5"/></g>' +
    '<path d="M24.4 26.2h4.4M35.2 26.2h4.4" stroke="#223A5E" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M29.8 36q2.2 2 4.4 0" fill="none" stroke="#223A5E" stroke-width="1.5" stroke-linecap="round"/>'
  )},
  {id: 'swing', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#4D79A8"/>' +
    '<path d="M24.6 47.4L32 41.4l7.4 6-7.4 10.6z" fill="#F3F8FD"/>' +
    '<path d="M19.6 33.6c0-9.4 5.4-15.4 12.4-15.4s12.4 6 12.4 15.4v10.6h-5.6V29.6H25.2v14.6h-5.6z" fill="#223A5E"/>' +
    '<path d="M43.4 25.6c4.2 1.4 6.2 4.8 6.2 9.6 0 3.6-1.2 6.4-3 8.4-1.8-2.8-2.8-6.4-2.8-10.4z" fill="#223A5E"/>' +
    '<rect x="28" y="36.4" width="8" height="10.6" rx="3.8" fill="#F3F8FD"/>' +
    '<ellipse cx="32" cy="29" rx="10.6" ry="11.8" fill="#F3F8FD"/>' +
    '<path d="M21.2 27.4c0-7.2 4.6-11.8 10.8-11.8s10.8 4.6 10.8 11.8c-2.2-4.6-5.8-6.8-10.8-6.8s-8.6 2.2-10.8 6.8z" fill="#223A5E"/>' +
    '<g fill="#223A5E"><circle cx="27.8" cy="29.4" r="1.5"/><circle cx="36.2" cy="29.4" r="1.5"/></g>' +
    '<path d="M24.6 26h4.2M35.4 26h4.2" stroke="#223A5E" stroke-width="1.3" stroke-linecap="round"/>' +
    '<path d="M29.4 35.6q2.6 2.4 5.2 0" fill="none" stroke="#223A5E" stroke-width="1.7" stroke-linecap="round"/>' +
    '<circle cx="20.4" cy="34.6" r="2" fill="#9FC0E3"/><circle cx="43.6" cy="34.6" r="2" fill="#9FC0E3"/>'
  )},
  {id: 'risk', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#6E9ECC"/>' +
    '<path d="M24.8 47.4L32 41.4l7.2 6-7.2 10.6z" fill="#F3F8FD"/>' +
    '<circle cx="32" cy="13.8" r="5" fill="#223A5E"/>' +
    '<rect x="27.8" y="36.4" width="8.4" height="10.6" rx="4" fill="#F3F8FD"/>' +
    '<ellipse cx="32" cy="29" rx="10.8" ry="11.8" fill="#F3F8FD"/>' +
    '<path d="M20.8 26.8c0-7 4.8-11.4 11.2-11.4s11.2 4.4 11.2 11.4c-2.4-4.2-6-6.2-11.2-6.2s-8.8 2-11.2 6.2z" fill="#223A5E"/>' +
    '<g fill="#223A5E"><circle cx="27.6" cy="29.4" r="1.4"/><circle cx="36.4" cy="29.4" r="1.4"/></g>' +
    '<g fill="none" stroke="#223A5E" stroke-width="1.3"><circle cx="27.6" cy="29.4" r="2.8"/><circle cx="36.4" cy="29.4" r="2.8"/><path d="M30.4 29.4h3.2"/></g>' +
    '<path d="M24.4 25.6h4.2M35.4 25.6h4.2" stroke="#223A5E" stroke-width="1.3" stroke-linecap="round"/>' +
    '<path d="M29.4 35.8q2.6 2.2 5.2 0" fill="none" stroke="#223A5E" stroke-width="1.7" stroke-linecap="round"/>' +
    '<path d="M42.8 51.6l3.6 1.5v3.6c0 2.3-1.5 3.8-3.6 4.6-2.1-.8-3.6-2.3-3.6-4.6v-3.6z" fill="#F3F8FD"/>'
  )},
  {id: 'chart', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#6E9ECC"/>' +
    '<path d="M22.4 50.4c2.6-3.6 5.6-5.4 9.6-5.4s7 1.8 9.6 5.4" fill="none" stroke="#9FC0E3" stroke-width="2.2"/>' +
    '<rect x="27.8" y="36.4" width="8.4" height="10.6" rx="4" fill="#D0E1F2"/>' +
    '<ellipse cx="32" cy="28.8" rx="10.8" ry="11.8" fill="#D0E1F2"/>' +
    '<path d="M21 27c0-6.8 4.6-11.2 11-11.2s11 4.4 11 11.2c-2-4.4-5.6-6.4-11-6.4s-9 2-11 6.4z" fill="#223A5E"/>' +
    '<path d="M22.4 30.2c0 9.4 4.2 14.6 9.6 14.6s9.6-5.2 9.6-14.6c-1.8 5.8-5.4 8.6-9.6 8.6s-7.8-2.8-9.6-8.6z" fill="#4D79A8"/>' +
    '<path d="M27.4 33.4c1.4 1.4 3.2 1.4 4.6 0s3.2-1.4 4.6 0" fill="none" stroke="#223A5E" stroke-width="1.6" stroke-linecap="round"/>' +
    '<g fill="#223A5E"><circle cx="27.6" cy="29" r="1.5"/><circle cx="36.4" cy="29" r="1.5"/></g>' +
    '<path d="M24.4 25.4h4.2M35.4 25.4h4.2" stroke="#223A5E" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M14.6 57.6l4.6-4.4 3.2 2.6 5-6.4" fill="none" stroke="#F3F8FD" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
  )},
  {id: 'news', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#9FC0E3"/>' +
    '<path d="M24.6 47.4L32 41.4l7.4 6-7.4 10.6z" fill="#F3F8FD"/>' +
    '<g fill="#223A5E"><circle cx="32" cy="16.6" r="7"/><circle cx="21.4" cy="23.6" r="5.8"/><circle cx="42.6" cy="23.6" r="5.8"/><circle cx="24.4" cy="17.6" r="5.2"/><circle cx="39.6" cy="17.6" r="5.2"/><circle cx="21.8" cy="30.6" r="4.2"/><circle cx="42.2" cy="30.6" r="4.2"/></g>' +
    '<rect x="27.8" y="36.4" width="8.4" height="10.6" rx="4" fill="#F3F8FD"/>' +
    '<ellipse cx="32" cy="29.6" rx="10.2" ry="11.4" fill="#F3F8FD"/>' +
    '<g fill="#223A5E"><circle cx="27.8" cy="30" r="1.5"/><circle cx="36.2" cy="30" r="1.5"/></g>' +
    '<path d="M24.6 26.6h4.2M35.2 26.6h4.2" stroke="#223A5E" stroke-width="1.3" stroke-linecap="round"/>' +
    '<path d="M29.6 36.2q2.4 2.4 4.8 0" fill="none" stroke="#223A5E" stroke-width="1.7" stroke-linecap="round"/>' +
    '<circle cx="21.2" cy="36" r="2.6" fill="none" stroke="#F3F8FD" stroke-width="1.4"/><circle cx="42.8" cy="36" r="2.6" fill="none" stroke="#F3F8FD" stroke-width="1.4"/>'
  )},
  {id: 'quant', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#9FC0E3"/>' +
    '<path d="M26.6 44.6c0-2.6 2.4-4.4 5.4-4.4s5.4 1.8 5.4 4.4v9.4H26.6z" fill="#6E9ECC"/>' +
    '<path d="M21 37V30c0-8.6 4.8-13.8 11-13.8S43 21.4 43 30v7c0 2.6-1.8 4.4-3.6 4.4H24.6c-1.8 0-3.6-1.8-3.6-4.4z" fill="#355982"/>' +
    '<rect x="27.8" y="36.4" width="8.4" height="10.4" rx="4" fill="#F3F8FD"/>' +
    '<ellipse cx="32" cy="29.4" rx="10" ry="11.2" fill="#F3F8FD"/>' +
    '<path d="M22 29.4c0-7 4.4-11.4 10-11.4s10 4.4 10 11.4c-2-4.4-5.4-6.6-10-6.6s-8 2.2-10 6.6z" fill="#355982"/>' +
    '<g fill="#223A5E"><circle cx="27.6" cy="29.8" r="1.4"/><circle cx="36.4" cy="29.8" r="1.4"/></g>' +
    '<g fill="none" stroke="#223A5E" stroke-width="1.3"><rect x="24.4" y="27.2" width="6" height="5.2" rx="1.4"/><rect x="33.6" y="27.2" width="6" height="5.2" rx="1.4"/><path d="M30.4 29.8h3.2"/></g>' +
    '<path d="M29.8 36q2.2 2 4.4 0" fill="none" stroke="#223A5E" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M37.6 53.4l1.4 1.4 2.6-2.8" fill="none" stroke="#223A5E" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'
  )},
  {id: 'position', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#355982"/>' +
    '<path d="M23.4 47.4L32 41l8.6 6.4L32 58.6z" fill="#F3F8FD"/>' +
    '<path d="M25.4 48.4L32 44.6l6.6 3.8-6.6 8z" fill="#4D79A8"/>' +
    '<path d="M32 45l2 2.2-2 8.6-2-8.6z" fill="#9FC0E3"/>' +
    '<circle cx="32" cy="52.6" r="1.1" fill="#F3F8FD"/><circle cx="32" cy="56.4" r="1.1" fill="#F3F8FD"/>' +
    '<rect x="27.8" y="36.4" width="8.4" height="10.6" rx="4" fill="#F3F8FD"/>' +
    '<ellipse cx="32" cy="29" rx="10.6" ry="11.8" fill="#F3F8FD"/>' +
    '<path d="M21 27.6c0-7.4 4.8-12 11-12 3.6 0 6.6 1.4 8.6 4-1.4.6-3.4 1-5.6 1-5.4 0-9.6 2.4-11.6 7z" fill="#223A5E"/>' +
    '<path d="M40.4 19.8c1.4 1.6 2.2 4 2.4 7.8-1.6-3-3.4-5-5.4-6.2 1-.6 2-1.2 3-1.6z" fill="#223A5E"/>' +
    '<g fill="#223A5E"><circle cx="27.6" cy="29.6" r="1.5"/><circle cx="36.4" cy="29.6" r="1.5"/></g>' +
    '<path d="M24.4 26h4.2M35.4 26h4.2" stroke="#223A5E" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M29.6 35.8q2.4 2.2 4.8 0" fill="none" stroke="#223A5E" stroke-width="1.6" stroke-linecap="round"/>'
  )},
  {id: 'holder', svg: SVG(
    '<circle cx="32" cy="32" r="32" fill="#355982"/>' +
    '<path d="M6 64c0-10.4 11.4-17 26-17s26 6.6 26 17z" fill="#D0E1F2"/>' +
    '<path d="M24 47.4L32 42.6l8 4.8-8 9.4z" fill="#6E9ECC"/>' +
    '<path d="M32 46.6v10.2" stroke="#F3F8FD" stroke-width="1.6"/>' +
    '<rect x="27.8" y="36.4" width="8.4" height="10.4" rx="4" fill="#F3F8FD"/>' +
    '<ellipse cx="32" cy="29" rx="10.8" ry="11.8" fill="#F3F8FD"/>' +
    '<path d="M21.2 27.4c0-6.6 4.8-11 10.8-11s10.8 4.4 10.8 11c-2.4-3.6-5.8-5.4-10.8-5.4s-8.4 1.8-10.8 5.4z" fill="#F3F8FD" opacity=".55"/>' +
    '<path d="M23 33.4c.6 8.4 4.4 13 9 13s8.4-4.6 9-13c-1.6 4.4-4.6 6.6-9 6.6s-7.4-2.2-9-6.6z" fill="#6E9ECC"/><path d="M27.2 32.4c1.4 1.4 3.4 1.4 4.8 0s3.4-1.4 4.8 0" fill="none" stroke="#6E9ECC" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M27.4 34c1.4 1.6 3.2 1.6 4.6 0s3.2-1.6 4.6 0" fill="none" stroke="#223A5E" stroke-width="1.7" stroke-linecap="round"/>' +
    '<g fill="#223A5E"><circle cx="27.6" cy="28.8" r="1.5"/><circle cx="36.4" cy="28.8" r="1.5"/></g>' +
    '<path d="M24.6 25.4h4M35.4 25.4h4" stroke="#223A5E" stroke-width="1.3" stroke-linecap="round"/>' +
    '<path d="M12.6 59c1.8-2.8 4.4-4.2 7-3.6M51.4 59c-1.8-2.8-4.4-4.2-7-3.6" fill="none" stroke="#9FC0E3" stroke-width="1.6" stroke-linecap="round"/>'
  )},
  ];
  var AV = {};
  for (var ai = 0; ai < AVATARS.length; ai++) AV[AVATARS[ai].id] = AVATARS[ai];
  var AV_FIRST = 'value';
  function avId(a){ var id = a && a.av; return (id && AV[id]) ? id : AV_FIRST; }
  function avSVG(id){ return (AV[id] || AV[AV_FIRST]).svg; }

  var screen = null, open = false, opening = false, state = 'closed', capturing = false;
  /* The card shows the password back to its owner with the eye, and it has to survive the app
     being closed and reopened (owner, 23 Dec). Login still checks the PBKDF2 hash; the readable
     copy is a separate AES-GCM record under a random key made once on this device, and the eye
     is the only thing that decrypts it. Signing out removes it. */
  var PASSKEY = 'tz.pw.v1', ENCKEY = 'tz.pwenc.v1', DEVKEY = 'tz.dev.v1';
  function keepPass(v){
    try {
      if (v) sessionStorage.setItem(PASSKEY, v); else sessionStorage.removeItem(PASSKEY);
    } catch(e){}
    if (v) saveEnc(v); else { try { localStorage.removeItem(ENCKEY); } catch(e){} }
  }
  function readPass(){ try { return sessionStorage.getItem(PASSKEY) || ''; } catch(e){ return ''; } }
  function devKey(){
    return new Promise(function(res, rej){
      var c = window.crypto && window.crypto.subtle;
      if (!c) return rej(new Error('no subtle'));
      var raw = null;
      try { raw = localStorage.getItem(DEVKEY); } catch(e){}
      if (raw) { c.importKey('raw', unb64(raw), {name: 'AES-GCM'}, false, ['encrypt', 'decrypt']).then(res, rej); return; }
      c.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt', 'decrypt']).then(function(k){
        return c.exportKey('raw', k).then(function(buf){
          try { localStorage.setItem(DEVKEY, b64(buf)); } catch(e){}
          return k;
        });
      }).then(res, rej);
    });
  }
  function saveEnc(pw){
    if (!pw) { try { localStorage.removeItem(ENCKEY); } catch(e){} return; }
    if (window.__tzCred) { window.__tzCred.save(pw, (load() || {}).user || ''); return; }
    var who = (load() || {}).user || '';
    devKey().then(function(k){
      var iv = new Uint8Array(12); (window.crypto || {}).getRandomValues(iv);
      return window.crypto.subtle.encrypt({name: 'AES-GCM', iv: iv}, k, new TextEncoder().encode(pw)).then(function(ct){
        try { localStorage.setItem(ENCKEY, JSON.stringify({u: who, iv: b64(iv.buffer), ct: b64(ct)})); } catch(e){}
      });
    }).catch(function(){});
  }
  /* the record belongs to the account that wrote it: another account on this device never reads it */
  function loadEnc(){
    if (window.__tzCred) return window.__tzCred.load((load() || {}).user || '');
    return devKey().then(function(k){
      var rec = null, who = (load() || {}).user || '';
      try { rec = JSON.parse(localStorage.getItem(ENCKEY) || 'null'); } catch(e){}
      if (!rec || !rec.iv || !rec.ct || !who || rec.u !== who) return '';
      return window.crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(rec.iv)}, k, unb64(rec.ct))
        .then(function(buf){ return new TextDecoder().decode(buf); })
        .catch(function(){ return ''; });
    }).catch(function(){ return ''; });
  }
  var sessionPass = readPass();
  /* an account made before this change has no readable copy: the row keeps its dash and note */
  if (!sessionPass) loadEnc().then(function(v){
    if (!v) return;
    sessionPass = v;
    if (screen && screen.querySelector('.tz-pc')) repaint();
  });

  /* ---------- the account on this device: name, username, photo, password ---------- */
  var KEY = 'tz.acct.v1', SESS = 'tz.session.v1';
  function load(){ try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(e){ return null; } }
  function save(a){ try { localStorage.setItem(KEY, JSON.stringify(a)); } catch(e){} }
  /* the session lasts until he signs out himself. What counts is the token saved on this
     device, not the life of this page, so closing the app and opening it again keeps him in */
  var AUTH = 'tz.auth.v1';
  function authed(){
    try {
      var a = load(), t = JSON.parse(localStorage.getItem(AUTH) || 'null');
      return !!(a && a.hash && t && t.t && a.dev === t.t && a.user === t.u);
    } catch(e){ return false; }
  }
  function signed(){ return authed(); }
  function setSigned(v){ try { if (v) sessionStorage.setItem(SESS, '1'); else sessionStorage.removeItem(SESS); } catch(e){} }
  function b64(buf){ var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64(s){ var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; }
  function salt(){ var a = new Uint8Array(16); (window.crypto || {}).getRandomValues(a); return b64(a.buffer); }
  /* the password is never stored: only a PBKDF2 hash with a random salt */
  function hash(pw, saltB64, iter){
    var c = window.crypto && window.crypto.subtle;
    if (!c) return Promise.resolve('plain:' + btoa(unescape(encodeURIComponent(pw))));
    return c.importKey('raw', new TextEncoder().encode(pw), {name: 'PBKDF2'}, false, ['deriveBits'])
      .then(function(k){ return c.deriveBits({name: 'PBKDF2', salt: unb64(saltB64), iterations: iter, hash: 'SHA-256'}, k, 256); })
      .then(function(bits){ return b64(bits); });
  }
  function check(pw, a){
    return hash(pw, a.salt, a.iter || 120000).then(function(h){ return h === a.hash; });
  }
  function initials(n){
    n = (n || '').trim();
    return n ? n.replace(/^@/, '').slice(0, 1).toUpperCase() : INIT;
  }
  function dispName(){ var a = load(); return (a && a.name) || NAME; }
  function dispUser(){ var a = load(); return (a && a.user) ? '@' + a.user.replace(/^@/, '') : USER; }

  /* ---------- the drawer's account card, carrying whatever the account holds ---------- */
  var lastChip = '';
  function paintDrawer(){
    var brand = document.querySelector('.side .side-brand');
    var locked = (typeof window.__tzLocked === 'function') && window.__tzLocked();
    if (brand && locked) {
      /* signed out the chip is the app itself: no name, no photo, nothing of the account */
      if (!brand.querySelector('.tz-av')) {
        brand.innerHTML = '<span class="tz-av tz-av-logo"></span>' +
          '<span class="tz-meta"><b>الحساب</b><span class="tz-tag" dir="rtl">تسجيل الدخول</span></span>' + CHEV;
        lastChip = '';
      }
      if (lastChip !== 'locked') {
        lastChip = 'locked';
        var b0 = brand.querySelector('.tz-meta b'); if (b0) b0.textContent = 'الحساب';
        var t0 = brand.querySelector('.tz-tag');
        if (t0) { t0.textContent = 'تسجيل الدخول'; t0.setAttribute('dir', 'rtl'); }
        var av0 = brand.querySelector('.tz-av');
        if (av0) { av0.textContent = ''; av0.style.backgroundImage = ''; }
      }
    } else if (brand) {
      var a = load();
      var nm = dispName(), us = dispUser(), av = avId(a);
      var sig = nm + '|' + us + '|' + av;
      if (!brand.querySelector('.tz-av')) {
        brand.innerHTML = '<span class="tz-av"></span>' +
          '<span class="tz-meta"><b></b><span class="tz-tag" dir="ltr"></span></span>' + CHEV;
        lastChip = '';
      }
      if (sig !== lastChip) {
        lastChip = sig;
        var avEl = brand.querySelector('.tz-av');
        avEl.innerHTML = avInner(a);
        avEl.style.backgroundImage = '';
        brand.querySelector('.tz-meta b').textContent = nm;
        var tg = brand.querySelector('.tz-tag');
        tg.textContent = us;
        tg.setAttribute('dir', 'ltr');
      }
    }
    var dash = document.querySelector('.side .s-row[href="#/dashboard"]');
    if (dash && dash.style.display !== 'none') dash.style.display = 'none';
  }
  paintDrawer();
  new MutationObserver(paintDrawer).observe(document.documentElement, {childList: true, subtree: true, characterData: true});

  function build(){
    var el = document.createElement('div');
    el.className = 'tz-acc';
    el.setAttribute('dir', 'rtl');
    el.innerHTML =
      '<div class="tz-acc-dim"></div>' +
      '<div class="tz-acc-frame"></div>' +
      '<div class="tz-acc-clones">' +
        '<div class="tz-cl-card"><i class="tz-cl-grad"></i></div>' +
        '<span class="tz-cl-av"></span>' +
        '<span class="tz-cl-name"></span>' +
        '<span class="tz-cl-tag" dir="ltr"></span>' +
      '</div>' +
      '<div class="tz-acc-in">' +
        '<div class="tz-acc-head">' +
        '<div class="tz-acc-bar">' +
          '<button class="tz-acc-back" type="button" aria-label="رجوع">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
          '<b class="tz-acc-title">الحساب</b>' +
        '</div>' +
        '<div class="tz-acc-id"></div>' +
        '</div>' +
        '<div class="tz-acc-embed"><div class="tz-acc-hold"><span></span></div></div>' +

      '</div>';
    el.querySelector('.tz-acc-back').addEventListener('click', closeScreen);
    (document.querySelector('.root') || document.body).appendChild(el);
    return el;
  }

  /* ---------- the profile card: photo with its edit control, editable details, the password ---------- */
  function avInner(a){
    return '<span class="tz-av-img">' + avSVG(avId(a)) + '</span>';
  }
  function cardHTML(){
    var a = load() || {};
    return '<div class="tz-pc">' +
      '<button class="tz-pc-photo tz-pc-av" type="button" aria-label="تغيير الأفاتار">' +
        '<i class="tz-pc-ring">' + avInner(a) + '</i>' +
      '</button>' +
      '<div class="tz-c-sheet">' +
        '<div class="tz-c-top">' +
          '<div class="tz-pc-row tz-c-name" data-f="name"><b>' + (a.name || '—') + '</b></div>' +
          '<button class="tz-pc-penbtn" type="button" aria-label="تعديل بيانات الحساب">' + PEN + '</button>' +
        '</div>' +
        '<div class="tz-pc-row" data-f="user"><span>اسم المستخدم</span><b dir="ltr">' + (a.user ? '@' + a.user.replace(/^@/, '') : '—') + '</b></div>' +
        '<div class="tz-pc-pass"' + (sessionPass ? '' : ' data-note="1"') + ' data-shown="0"><span>كلمة المرور</span>' +
          '<span class="tz-c-pwbox">' +
            '<b class="tz-pc-pw" dir="ltr">' + (sessionPass ? '••••••••' : '—') + '</b>' +
            (sessionPass ? '<button class="tz-pc-eye" type="button" aria-label="إظهار كلمة المرور" aria-pressed="false">' + EYE + '</button>' : '') +
          '</span>' +
          (sessionPass ? '' : '<i class="tz-pc-note">كلمة المرور مشفرة على هذا الجهاز ولا يمكن عرضها. يمكنك تغييرها من زر التعديل.</i>') +
        '</div>' +
      '</div>' +
      '<div class="tz-acc-out"></div>' +
      '</div>';
  }

  /* the way out: its own pill, standing on the page under the card, not inside the navy */
  function outHTML(){
    return '<button class="tz-pc-out" type="button"><span>تسجيل الخروج</span></button>';
  }

  /* ---------- the pill's entrance and exit: it comes up from under the card ---------- */
  function outPill(){ return screen && screen.querySelector('.tz-pc-out'); }
  function pillIn(delay){
    var el = outPill();
    if (!el || !el.animate) return;
    try {
      var a = el.animate(
        [{opacity: 0, transform: 'translateY(-64px)'}, {opacity: 1, transform: 'translateY(0px)'}],
        {duration: 300, delay: delay || 0, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both'});
      parts.push(a);
    } catch(e){}
  }
  function pillOut(dur){
    var el = outPill();
    if (!el || !el.animate) return;
    try {
      var a = el.animate(
        [{opacity: 1, transform: 'translateY(0px)'}, {opacity: 0, transform: 'translateY(-64px)'}],
        {duration: dur, easing: 'cubic-bezier(.4,0,.7,.35)', fill: 'both'});
      parts.push(a);
    } catch(e){}
  }

  /* ---------- signing out: the one thing that ends the session ---------- */
  var outArm = 0;
  function armLogout(btn){
    var on = btn.classList.toggle('is-armed');
    var s = btn.querySelector('span');
    if (s) s.textContent = on ? 'تأكيد تسجيل الخروج' : 'تسجيل الخروج';
    clearTimeout(outArm);
    if (on) outArm = setTimeout(function(){
      btn.classList.remove('is-armed');
      if (s) s.textContent = 'تسجيل الخروج';
    }, 4000);
  }
  function doLogout(){
    var a = load() || {};
    delete a.dev;
    save(a);
    try { localStorage.removeItem(AUTH); } catch(e){}
    /* signing out keeps the account's encrypted copy so the same password signs back in */
    sessionPass = '';
    try { sessionStorage.removeItem('tz.pw.v1'); } catch(e){}
    setSigned(false);
    /* the app restarts with the account gone from this device: the path comes back empty */
    location.reload();
  }

  function authHTML(mode){
    var a = load() || {};
    if (mode === 'signin') {
      return '<div class="tz-au">' +
        '<div class="tz-au-card">' +
          '<div class="tz-au-top">' +
            '<i class="tz-au-av">' + avInner(a) + '</i>' +
            '<div class="tz-au-who"><b>' + (a.name || NAME) + '</b><span dir="ltr">' + dispUser() + '</span></div>' +
          '</div>' +
          '<div class="tz-au-t">تسجيل الدخول</div>' +
          '<label class="tz-au-f"><span>كلمة المرور</span><span class="tz-au-box"><input class="tz-au-pw" type="password" autocomplete="current-password" placeholder="••••••••"><button class="tz-au-eye" type="button" aria-label="إظهار كلمة المرور">' + EYE + '</button></span></label>' +
          '<div class="tz-au-err"></div>' +
          '<button class="tz-au-btn" type="button" data-do="signin">دخول</button>' +
        '</div>' +
        '<div class="tz-au-foot">هذا الحساب محفوظ على هذا الجهاز فقط.</div>' +
      '</div>';
    }
    return '<div class="tz-au">' +
      '<div class="tz-au-card">' +
        '<button class="tz-au-photo" type="button" aria-label="تغيير الصورة">' +
          '<i class="tz-au-av">' + avInner(a) + '</i>' +
        '</button>' +
        '<div class="tz-au-t">إنشاء حساب</div>' +
        '<label class="tz-au-f"><span>الاسم</span><input class="tz-au-name" type="text" autocomplete="name" value="' + (a.name || '') + '" placeholder="اسمك"></label>' +
        '<label class="tz-au-f"><span>اسم المستخدم</span><input class="tz-au-user" type="text" dir="ltr" autocomplete="username" value="' + (a.user ? '@' + a.user.replace(/^@/, '') : '') + '" placeholder="@username"></label>' +
        '<label class="tz-au-f"><span>كلمة المرور</span><span class="tz-au-box"><input class="tz-au-pw" type="password" autocomplete="new-password" placeholder="••••••••"><button class="tz-au-eye" type="button" aria-label="إظهار كلمة المرور">' + EYE + '</button></span></label>' +
        '<label class="tz-au-f"><span>تأكيد كلمة المرور</span><span class="tz-au-box"><input class="tz-au-pw2" type="password" autocomplete="new-password" placeholder="••••••••"><button class="tz-au-eye" type="button" aria-label="إظهار كلمة المرور">' + EYE + '</button></span></label>' +
        '<div class="tz-au-err"></div>' +
        '<button class="tz-au-btn" type="button" data-do="signup">إنشاء الحساب</button>' +
        '<div class="tz-au-note">الصورة اختيارية، ويمكنك إضافتها لاحقًا.</div>' +
      '</div>' +
      '<div class="tz-au-foot">يُسجَّل الحساب على هذا الجهاز فقط، وتُخزَّن كلمة المرور مشفرة.</div>' +
    '</div>';
  }

  /* ---------- the dashboard copy, unchanged, sitting under the card ---------- */
  var parts = [];
  function clearParts(){ for (var i=0;i<parts.length;i++){ try{parts[i].cancel();}catch(e){} } parts=[]; }

  function blocks(){
    if (!screen) return [];
    var list = [], q = function(sel){ return [].slice.call(screen.querySelectorAll('.tz-acc-embed ' + sel)); };
    var id = screen.querySelector('.tz-acc-id');
    if (id && id.offsetParent !== null) list.push(id);
    var au = screen.querySelector('.tz-au-card'); if (au) list.push(au);
    var head = q('.DB-head'); if (head[0]) list.push(head[0]);
    var hero = q('.DB-hero'); if (hero[0]) list.push(hero[0]);
    list = list.concat(q('.DB-stat.DB-open'));
    var start = q('.DB-start'); if (start[0]) list.push(start[0]);
    var act = q('.DB-row.DB-row3'); if (act[0]) list.push(act[0]);
    return list;
  }

  function reveal(dur, step){
    if (!screen || !screen.animate) return null;
    clearParts();
    var inn = screen.querySelector('.tz-acc-in');
    var dim = screen.querySelector('.tz-acc-dim');
    if (!inn) return null;
    var a = inn.animate([{opacity: 0}, {opacity: 1}], {duration: 90, easing: 'linear', fill: 'both'});
    parts.push(a);
    if (dim) parts.push(dim.animate([{opacity: 0}, {opacity: 1}], {duration: 170, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both'}));
    var bs = blocks();
    for (var i = 0; i < bs.length; i++) {
      parts.push(bs[i].animate(
        [{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'translateY(0px)'}],
        {duration: dur, delay: 80 + i * step, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both'}));
    }
    return a;
  }

  function hide(dur){
    if (!screen || !screen.animate) return null;
    clearParts();
    var inn = screen.querySelector('.tz-acc-in');
    var dim = screen.querySelector('.tz-acc-dim');
    if (!inn) return null;
    var a = inn.animate([{opacity: 1}, {opacity: 0}], {duration: dur, easing: 'linear', fill: 'both'});
    parts.push(a);
    pillOut(dur);
    if (dim) parts.push(dim.animate([{opacity: 1}, {opacity: 0}], {duration: dur, easing: 'linear', fill: 'both'}));
    return a;
  }

  function mode(){
    var a = load();
    if (!a || !a.hash) return 'signup';
    return signed() ? 'profile' : 'signin';
  }

  function fillEmbed(html){
    var slot = screen.querySelector('.tz-acc-embed');
    if (!slot) return;
    slot.innerHTML = html ? '<div class="main">' + html + '</div>' : '<div class="tz-acc-hold"><span></span></div>';
  }

  /* put the screen together for the current mode, then play the arrival */
  function present(dashHTML){
    var m = mode();
    var idEl = screen.querySelector('.tz-acc-id');
    var title = screen.querySelector('.tz-acc-title');
    var outEl = null;
    if (m === 'profile') {
      idEl.style.display = '';
      idEl.innerHTML = cardHTML();
      outEl = screen.querySelector('.tz-acc-out');
      if (outEl) outEl.innerHTML = outHTML();
      title.textContent = 'الحساب';
      fillEmbed(dashHTML);
    } else {
      outEl = screen.querySelector('.tz-acc-out');
      if (outEl) outEl.innerHTML = '';
      idEl.style.display = 'none';
      idEl.innerHTML = '';
      title.textContent = 'الحساب';
      fillEmbed(authHTML(m));
    }
    var inn = screen.querySelector('.tz-acc-in'); if (inn) inn.scrollTop = 0;
    var a = reveal(220, 80);
    if (m === 'profile') pillIn(200);
    if (!a) { state = 'open'; return; }
    state = 'opening';
    a.finished.then(function(){ if (state === 'opening') state = 'open'; }).catch(function(){});
  }

  /* redraw one part without replaying the arrival (after an edit) */
  function repaint(){
    var m = mode();
    var idEl = screen.querySelector('.tz-acc-id');
    if (m === 'profile') {
      idEl.innerHTML = cardHTML();
      var o = screen.querySelector('.tz-acc-out');
      if (o && !o.querySelector('.tz-pc-out')) o.innerHTML = outHTML();
    }
    paintDrawer();
  }

  var capBusy = false, capQ = null, last = null;

  function capture(cb){
    if (capBusy) { capQ = cb; return; }
    capBusy = true;
    var prev = location.hash || '#/academy';
    var done = false, tries = 0, timer = 0;
    capturing = true;
    function finish(html){
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (location.hash !== prev) location.hash = prev;
      setTimeout(function(){ capturing = false; }, 350);
      capBusy = false;
      cb(html);
      var q = capQ;
      capQ = null;
      if (q) q(html);
    }
    function ready(f){
      if (!f || f.textContent.trim().length <= 30) return false;
      var ring = f.querySelector('.DB-ring-val');
      if (!ring || !/[0-9]/.test(ring.textContent)) return false;
      return true;
    }
    function poll(){
      if (done) return;
      tries++;
      var f = document.querySelector('.root > .main .page-fade.pg-dashboard');
      if (ready(f)) return finish(f.outerHTML);
      if (tries > 150) return finish(f ? f.outerHTML : null);
      requestAnimationFrame(poll);
    }
    if (prev !== '#/progress') location.hash = '#/progress';
    requestAnimationFrame(poll);
    timer = setTimeout(function(){ finish(null); }, 2000);
  }

  function prime(){
    if (last || capBusy || open || opening) return;
    if (mode() !== 'profile') return;
    capture(function(html){ if (!open) last = html; });
  }

  function openScreen(){
    if (open || opening) return;
    opening = true;
    if (mode() !== 'profile') { opening = false; if (!screen) screen = build(); screen.style.display = 'block'; open = true; present(null); return; }
    if (last) { var h = last; opening = false; if (!screen) screen = build(); screen.style.display = 'block'; open = true; present(h); return; }
    capture(function(html){ opening = false; if (open) return; if (html) last = html; if (!screen) screen = build(); screen.style.display = 'block'; open = true; present(html); });
  }

  function closeScreen(){
    if (!open || state === 'closing') return;
    state = 'closing';
    var a = hide(170);
    function done(){
      if (state !== 'closing') return;
      state = 'closed';
      open = false;
      screen.style.display = 'none';
      clearParts();
    }
    if (a) a.finished.then(done).catch(function(){}); else done();
  }

  /* ---------- the avatar picker: one tap picks, the choice stays with the account ---------- */
  function pickerEl(){ return screen && screen.querySelector('.tz-avp'); }
  function paintPicker(){
    var p = pickerEl();
    if (!p) return;
    var cur = avId(load());
    var cells = p.querySelectorAll('.tz-avp-av');
    for (var i = 0; i < cells.length; i++) {
      cells[i].classList.toggle('is-on', cells[i].getAttribute('data-av') === cur);
    }
  }
  function buildPicker(){
    var el = document.createElement('div');
    el.className = 'tz-avp';
    el.setAttribute('dir', 'rtl');
    var cells = '';
    for (var i = 0; i < AVATARS.length; i++) {
      cells += '<button class="tz-avp-av" type="button" data-av="' + AVATARS[i].id + '" aria-label="أفاتار">' +
        '<i class="tz-avp-ring">' + AVATARS[i].svg + '</i><b class="tz-avp-check">✓</b></button>';
    }
    el.innerHTML =
      '<div class="tz-avp-bd"></div>' +
      '<div class="tz-avp-card">' +
        '<div class="tz-avp-top"><b>اختار الأفاتار</b>' +
          '<button class="tz-avp-x" type="button" aria-label="سد">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="tz-avp-grid">' + cells + '</div>' +
        '<div class="tz-avp-note">يبقى محفوظًا مع الحساب على هذا الجهاز</div>' +
      '</div>';
    screen.appendChild(el);
    return el;
  }
  function accScroller(){ return screen && screen.querySelector('.tz-acc-in'); }
  function openPicker(){
    var p = pickerEl() || buildPicker();
    if (!p) return;
    paintPicker();
    /* the page under the sheet holds still: its scroll is parked and comes back on close */
    var sc = accScroller();
    if (sc && p.getAttribute('data-held') !== '1') {
      p.setAttribute('data-held', '1');
      p.setAttribute('data-scroll', String(Math.round(sc.scrollTop)));
      sc.style.overflow = 'hidden';
    }
    p.classList.add('is-on');
    p.setAttribute('data-open', '1');
    p.style.opacity = '';
    p.style.pointerEvents = '';
    if (p.animate) {
      try {
        p.querySelector('.tz-avp-bd').animate([{opacity: 0}, {opacity: 1}], {duration: 170, easing: 'linear', fill: 'both'});
        p.querySelector('.tz-avp-card').animate(
          [{opacity: 0, transform: 'translateY(26px)'}, {opacity: 1, transform: 'translateY(0px)'}],
          {duration: 240, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both'});
      } catch(e){}
    }
  }
  function closePicker(){
    var p = pickerEl();
    if (!p || p.getAttribute('data-open') !== '1') return;
    var sc = accScroller();
    /* The sheet is never torn out of the page: tearing it out makes the card under it
       repaint as a flat block for a few frames, which the owner sees as a blink.
       The page is restored first, then the overlay is left in place, invisible and
       out of the hit-test path, so the card's own layer is never re-rastered. */
    function done(){
      if (p.getAttribute('data-held') === '1') {
        p.removeAttribute('data-held');
        var y = parseInt(p.getAttribute('data-scroll') || '0', 10) || 0;
        p.removeAttribute('data-scroll');
        if (sc) { sc.style.overflow = ''; sc.scrollTop = y; }
      }
      p.removeAttribute('data-open');
      p.style.opacity = '0';
      p.style.pointerEvents = 'none';
    }
    if (p.animate) {
      try {
        var bd = p.querySelector('.tz-avp-bd'), card = p.querySelector('.tz-avp-card');
        if (bd) bd.animate([{opacity: 1}, {opacity: 0}], {duration: 170, easing: 'linear', fill: 'both'});
        var out = card ? card.animate(
          [{opacity: 1, transform: 'translateY(0px)'}, {opacity: 0, transform: 'translateY(26px)'}],
          {duration: 200, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both'}) : null;
        var t = setTimeout(done, 320);
        if (out) out.onfinish = function(){ clearTimeout(t); done(); };
        return;
      } catch(e){}
    }
    done();
  }
  function chooseAvatar(id){
    if (!AV[id]) return;
    var a = load() || {};
    a.av = id;
    save(a);
    paintDrawer();
    if (mode() === 'profile') repaint();
    paintPicker();
    setTimeout(closePicker, 170);
  }

  /* ---------- fields and password ---------- */
  function err(msg){
    var e = screen.querySelector('.tz-au-err');
    if (e) { e.textContent = msg || ''; e.style.display = msg ? 'block' : 'none'; }
  }
  function normUser(v){ return (v || '').trim().replace(/^@+/, '').toLowerCase(); }

  function doSignup(){
    var nm = (screen.querySelector('.tz-au-name') || {}).value || '';
    var un = normUser((screen.querySelector('.tz-au-user') || {}).value);
    var p1 = (screen.querySelector('.tz-au-pw') || {}).value || '';
    var p2 = (screen.querySelector('.tz-au-pw2') || {}).value || '';
    nm = nm.trim();
    if (nm.length < 2) return err('اكتب اسمك.');
    if (un.length < 3) return err('اسم المستخدم يجب أن يكون 3 أحرف على الأقل.');
    if (p1.length < 6) return err('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
    if (p1 !== p2) return err('كلمتا المرور غير متطابقتين.');
    err('');
    var s = salt(), iter = 120000;
    var prev = load() || {};
    hash(p1, s, iter).then(function(h){
      save({name: nm, user: un, salt: s, iter: iter, hash: h, photo: prev.photo || '', at: Date.now()});
      sessionPass = p1; keepPass(p1);
      setSigned(true);
      last = null;
      capture(function(html){
        if (html) last = html;
        present(html);
      });
    });
  }

  function doSignin(){
    var a = load() || {};
    var pw = (screen.querySelector('.tz-au-pw') || {}).value || '';
    if (!pw) return err('أدخل كلمة المرور.');
    err('');
    check(pw, a).then(function(ok){
      if (!ok) return err('كلمة المرور غير صحيحة.');
      sessionPass = pw; keepPass(pw);
      setSigned(true);
      last = null;
      capture(function(html){
        if (html) last = html;
        present(html);
      });
    });
  }

  function toggleEye(btn){
    var box = btn.parentNode;
    var inp = box ? box.querySelector('input') : null;
    if (!inp) return;
    var shown = inp.type === 'text';
    inp.type = shown ? 'password' : 'text';
    btn.innerHTML = shown ? EYE : EYE_OFF;
    btn.classList.toggle('is-on', !shown);
  }
  function toggleCardPass(btn){
    var row = btn.closest('.tz-pc-pass');
    if (!row) return;
    var b = row.querySelector('.tz-pc-pw');
    if (!b) return;
    var shown = row.getAttribute('data-shown') === '1';
    if (!sessionPass) {
      row.setAttribute('data-note', '1');
      row.setAttribute('data-shown', '0');
      b.textContent = '••••••••';
      return;
    }
    row.removeAttribute('data-note');
    row.setAttribute('data-shown', shown ? '0' : '1');
    b.textContent = shown ? '••••••••' : sessionPass;
    btn.innerHTML = shown ? EYE : EYE_OFF;
    btn.classList.toggle('is-on', !shown);
  }

  function editField(f){
    var a = load() || {};
    var row = screen.querySelector('.tz-pc-row[data-f="' + f + '"]');
    if (!row) return;
    var cur = f === 'name' ? (a.name || '') : (a.user ? '@' + a.user.replace(/^@/, '') : '');
    row.innerHTML = '<span>' + (f === 'name' ? 'الاسم' : 'اسم المستخدم') + '</span>' +
      '<input class="tz-pc-in" type="text" value="' + cur.replace(/"/g, '&quot;') + '"' + (f === 'user' ? ' dir="ltr"' : '') + '>';
    var inp = row.querySelector('input');
    inp.focus();
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch(e){}
    var done = false;
    function commit(){
      if (done) return;
      done = true;
      var v = inp.value.trim();
      if (f === 'name' && v.length >= 2) a.name = v;
      if (f === 'user') { var u = normUser(v); if (u.length >= 3) a.user = u; }
      save(a);
      repaint();
    }
    inp.addEventListener('blur', commit);
    inp.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
  }

  /* ---------- the save button keeps its shape while it works (26 Dec) ---------- */
  var TZRM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function tzReduced(){ return !!(TZRM && TZRM.matches); }
  function setSaveState(btn, st){
    if (!btn) return;
    btn.setAttribute('data-st', st);
    if (st === 'busy') btn.innerHTML = '<span class="tz-lbl">جارٍ الحفظ…<i class="tz-dot"></i></span>';
    else if (st === 'done') btn.innerHTML = '<span class="tz-lbl">تحفظ ✓</span>';
    else btn.innerHTML = '<span class="tz-lbl">حفظ</span>';
  }

  /* ---------- edit mode: the pencil opens the whole card at once ---------- */
  function attr(v){ return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
  function editCard(){
    var sheet = screen && screen.querySelector('.tz-c-sheet');
    if (!sheet) return;
    if (sheet.getAttribute('data-edit') === '1') return;
    var a = load() || {};
    sheet.setAttribute('data-edit', '1');
    sheet.innerHTML =
      '<div class="tz-e-f"><span>الاسم</span><input class="tz-e-in" data-k="name" type="text" value="' + attr(a.name || '') + '"></div>' +
      '<div class="tz-e-f"><span>اسم المستخدم</span><input class="tz-e-in" data-k="user" type="text" dir="ltr" value="' + attr(a.user ? '@' + a.user.replace(/^@/, '') : '') + '"></div>' +
      '<div class="tz-e-f"><span>كلمة المرور</span><input class="tz-e-in" data-k="pass" type="text" dir="ltr" value="' + attr(sessionPass || '') + '" placeholder="••••••••"></div>' +
      '<div class="tz-e-err"></div>' +
      '<div class="tz-e-btns">' +
        '<button class="tz-e-save" type="button">حفظ</button>' +
        '<button class="tz-e-cancel" type="button">إلغاء</button>' +
      '</div>';
    var first = sheet.querySelector('.tz-e-in');
    if (first) { first.focus(); try { first.setSelectionRange(first.value.length, first.value.length); } catch(e){} }
    sheet.querySelector('.tz-e-cancel').addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); repaint(); });
    sheet.querySelector('.tz-e-save').addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); saveCard(); });
    var ins = sheet.querySelectorAll('.tz-e-in');
    for (var i = 0; i < ins.length; i++) {
      ins[i].addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); saveCard(); } });
    }
  }
  function saveCard(){
    var sheet = screen && screen.querySelector('.tz-c-sheet');
    if (!sheet) return;
    function val(k){ var i = sheet.querySelector('.tz-e-in[data-k="' + k + '"]'); return i ? i.value.trim() : ''; }
    var nm = val('name'), un = normUser(val('user')), pw = val('pass');
    var err = sheet.querySelector('.tz-e-err');
    function bad(msg){ if (err) { err.textContent = msg; } setSaveState(sheet.querySelector('.tz-e-save'), 'idle'); }
    if (nm.length < 2) return bad('الاسم قصير جدًا.');
    if (un.length < 3) return bad('اسم المستخدم قصير جدًا.');
    if (pw.length < 6) return bad('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
    var a = load() || {};
    a.name = nm; a.user = un;
    var s = salt(), iter = 120000;
    if (err) err.textContent = '';
    var saveBtn = sheet.querySelector('.tz-e-save');
    setSaveState(saveBtn, 'busy');
    hash(pw, s, iter).then(function(h){
      a.salt = s; a.iter = iter; a.hash = h;
      save(a);
      sessionPass = pw; keepPass(pw);
      setSaveState(saveBtn, 'done');
      setTimeout(function(){ repaint(); }, tzReduced() ? 420 : 900);
      var p = screen.querySelector('.tz-pc');
      if (p) { p.classList.add('is-ok'); setTimeout(function(){ p.classList.remove('is-ok'); }, 900); }
    });
  }

  function editPass(){
    var row = screen.querySelector('.tz-pc-pass');
    if (!row) return;
    if (row.querySelector('input')) { var ex = row.querySelector('input'); ex.focus(); return; }
    row.innerHTML = '<span>كلمة المرور الجديدة</span>' +
      '<input class="tz-pc-in" type="text" autocomplete="new-password" placeholder="••••••••" dir="auto">' +
      '<button class="tz-pc-save" type="button">حفظ</button>';
    var inp = row.querySelector('input');
    inp.focus();
    /* 31 Dec (owner): the save button is there only when the field holds a real change to the saved
       password. It keeps its box in the row in both states, so the field never moves. */
    var saved = sessionPass || readPass() || '';
    function differs(){
      var v = inp.value;
      if (!v) return false;
      if (saved) return v !== saved;
      return true;                 /* no readable copy of the old password: any typed value counts */
    }
    function paintSave(){ row.classList.toggle('is-ready', differs()); }
    inp.addEventListener('input', paintSave);
    inp.addEventListener('keyup', paintSave);
    inp.addEventListener('change', paintSave);
    paintSave();
    if (!saved) {
      try {
        var u0 = (load() || {}).user || '';
        if (window.__tzCred && u0) window.__tzCred.load(u0).then(function(v){ if (v) { saved = v; paintSave(); } });
      } catch (e) {}
    }
    inp.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); if (differs()) row.querySelector('.tz-pc-save').click(); } });
    row.querySelector('.tz-pc-save').addEventListener('click', function(){
      var v = inp.value;
      /* nothing changed: the row closes quietly, never an error and never a dead button */
      if (!differs()) { repaint(); return; }
      if (v.length < 6) { row.classList.add('is-bad'); return; }
      var a = load() || {}, s = salt(), iter = 120000;
      hash(v, s, iter).then(function(h){
        a.salt = s; a.iter = iter; a.hash = h;
        save(a);
        sessionPass = v; keepPass(v);
        row.classList.remove('is-bad');
        repaint();
        var p = screen.querySelector('.tz-pc-pass');
        if (p) { p.classList.add('is-ok'); setTimeout(function(){ p.classList.remove('is-ok'); }, 900); }
      });
    });
  }

  /* ---------- wiring ---------- */
  document.addEventListener('pointerdown', function(e){
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('.side .side-brand')) return;
    prime();
  }, true);

  document.addEventListener('click', function(e){
    var t = e.target;
    if (!t || !t.closest) return;
    if (screen && open) {
      if (t.closest('.tz-au-btn')) {
        var b = t.closest('.tz-au-btn');
        e.preventDefault(); e.stopPropagation();
        if (b.getAttribute('data-do') === 'signin') doSignin(); else doSignup();
        return;
      }
      if (t.closest('.tz-avp')) {
        e.preventDefault(); e.stopPropagation();
        var cell = t.closest('.tz-avp-av');
        if (cell) { chooseAvatar(cell.getAttribute('data-av')); return; }
        if (t.closest('.tz-avp-bd') || t.closest('.tz-avp-x')) closePicker();
        return;
      }
      if (t.closest('.tz-au-photo') || t.closest('.tz-pc-photo')) { e.preventDefault(); e.stopPropagation(); openPicker(); return; }
      if (t.closest('.tz-pc-save')) return;
      if (t.closest('.tz-au-eye')) { e.preventDefault(); e.stopPropagation(); toggleEye(t.closest('.tz-au-eye')); return; }
      if (t.closest('.tz-pc-eye')) { e.preventDefault(); e.stopPropagation(); toggleCardPass(t.closest('.tz-pc-eye')); return; }
      if (t.closest('.tz-pc-penbtn')) { e.preventDefault(); e.stopPropagation(); editCard(); return; }
      if (t.closest('.tz-pc-out')) {
        e.preventDefault(); e.stopPropagation();
        var ob = t.closest('.tz-pc-out');
        if (ob.classList.contains('is-armed')) { doLogout(); return; }
        armLogout(ob);
        return;
      }
      if (t.closest('.tz-pc-pass')) { e.preventDefault(); e.stopPropagation(); editPass(); return; }
      var row = t.closest('.tz-pc-row');
      if (row) { e.preventDefault(); e.stopPropagation(); editField(row.getAttribute('data-f')); return; }
    }
    if (t.closest('.tz-acc-embed .DB-ref')) {
      e.preventDefault();
      e.stopPropagation();
      refresh();
      return;
    }
    var hit = t.closest('.tz-acc-embed .DB-hero, .tz-acc-embed .DB-stat.DB-open');
    if (hit) {
      e.preventDefault();
      e.stopPropagation();
      if (hit.classList.contains('DB-hero')) { openInApp('.DB-hero', 0); return; }
      var cards = [].slice.call(screen.querySelectorAll('.tz-acc-embed .DB-stat.DB-open'));
      openInApp('.DB-stat.DB-open', cards.indexOf(hit));
      return;
    }
    if (t.closest('.side .side-brand')) {
      e.preventDefault();
      e.stopPropagation();
      openScreen();
    }
  }, true);

  var busy = false;
  function refresh(){
    if (!screen || busy || !open || mode() !== 'profile') return;
    busy = true;
    var y = (screen.querySelector('.tz-acc-in') || screen).scrollTop;
    screen.classList.add('tz-busy');
    capture(function(html){
      if (open) {
        if (html) last = html;
        var slot = screen.querySelector('.tz-acc-embed');
        if (slot) slot.innerHTML = html ? '<div class="main">' + html + '</div>' : slot.innerHTML;
      }
      var inn2 = screen.querySelector('.tz-acc-in'); if (inn2) inn2.scrollTop = y;
      screen.classList.remove('tz-busy');
      busy = false;
    });
  }

  var handoff = false;
  /* a card in the progress panel opens the app's own window, which lives on the app page under this
     one. The page steps aside while the window is up, and comes back to exactly where it was, same
     scroll, the moment the window closes: his account is never left scrolled away or lost */
  /* the page comes back the way the drawer arrives: the same 12px rise and fade, 80ms apart,
     220ms each, its own blocks and not the rows inside them */
  function riseBack(){
    var tries = 0;
    (function wait(){
      var node = screen.querySelector('.tz-acc-embed .main');
      var blocks = node ? node.querySelectorAll('.page-fade > .D-wrap > *') : null;
      if (tries++ < 40 && (!blocks || blocks.length < 2)) { requestAnimationFrame(wait); return; }
      /* let the page finish painting itself before the entrance starts, or its own re-render would
         throw the blocks away mid-flight */
      requestAnimationFrame(function(){ requestAnimationFrame(fire); });
    })();
    function fire(){
      /* the header stays put: it is the surface the blocks arrive on, so the screen is never blank */
      var out = [];
      var node = screen.querySelector('.tz-acc-embed .main'), guard = 0;
      while (node && node.children.length === 1 && node.children[0].children &&
             node.children[0].children.length > 0 && guard++ < 6) {
        node = node.children[0];
      }
      if (node) out.push.apply(out, [].slice.call(node.children).slice(0, 8));
      out.forEach(function(el, i){
        if (!el || !el.animate) return;
        var r = el.getBoundingClientRect();
        if (r.width < 2 && r.height < 2) return;
        var a = el.animate(
          [{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'translateY(0px)'}],
          {duration: 220, delay: Math.min(i, 7) * 80, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both'});
        a.onfinish = function(){ try { a.cancel(); } catch (e) {} };
      });
    }
  }

  function openInApp(selector, index){
    if (handoff) return;
    handoff = true;
    var prevHash = location.hash || '#/academy';
    var inn = screen ? screen.querySelector('.tz-acc-in') : null;
    var keepTop = inn ? inn.scrollTop : 0;
    document.documentElement.classList.add('tz-handoff');
    var side = document.querySelector('.side.open');
    if (side) { var toggle = document.querySelector('.top-menu'); if (toggle) toggle.click(); }
    if (location.hash !== '#/progress') location.hash = '#/progress';
    var tries = 0, returned = false, onClose = null;
    function back(){
      if (returned) return;
      returned = true;
      if (onClose) { document.removeEventListener('click', onClose, true); onClose = null; }
      document.documentElement.classList.remove('tz-handoff');
      if (screen) {
        screen.style.display = 'block';
        state = 'open';
        open = true;
        riseBack();
      }
      if (inn) inn.scrollTop = keepTop;
      if (prevHash && prevHash !== '#/progress' && location.hash === '#/progress') {
        location.hash = prevHash;
      }
      setTimeout(function(){
        if (inn) inn.scrollTop = keepTop;
        handoff = false;
      }, 400);
    }
    /* the window closes the instant × is touched: the page has to be back on that same frame, or
       the app page under it is seen for the length of the window's own fade */
    setTimeout(function(){
      if (returned) return;
      onClose = function(e){
        var t = e.target;
        if (!t || !t.closest || !t.closest('.DB-modal')) return;
        back();
      };
      document.addEventListener('click', onClose, true);
    }, 0);
    function watch(){
      var seen = false, t0 = Date.now();
      var iv = setInterval(function(){
        var m = document.querySelector('.root > .main .DB-modal');
        if (m) seen = true;
        var waited = Date.now() - t0;
        if ((seen && !m) || waited > (seen ? 120000 : 3000)) {
          clearInterval(iv);
          back();
        }
      }, 50);
    }
    (function go(){
      var real = document.querySelectorAll('.root > .main ' + selector);
      if (real && real[index]) {
        real[index].click();
        /* the window is up over the app page: this page steps out of the way, and returns below */
        setTimeout(function(){ if (screen) screen.style.display = 'none'; }, 70);
        watch();
        return;
      }
      if (++tries > 120) { back(); return; }
      requestAnimationFrame(go);
    })();
  }

  window.addEventListener('hashchange', function(){
    if (capturing || handoff) return;
    last = null;
    if (!open) return;
    closeScreen();
    var side = document.querySelector('.side.open');
    if (side) { var toggle = document.querySelector('.top-menu'); if (toggle) toggle.click(); }
  });
  /* ---------- scroll progress line + drag-to-dismiss (26 Dec) ---------- */
  var tzBar = null;
  function tzBarEl(){
    if (tzBar && tzBar.parentNode) return tzBar;
    tzBar = document.createElement('div');
    tzBar.id = 'tz-sp';
    tzBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tzBar);
    return tzBar;
  }
  function tzHeaderBottom(){
    var h = document.querySelector('header.top') || document.querySelector('.top');
    if (!h) return 0;
    var r = h.getBoundingClientRect();
    if (!r.height) return 0;
    return Math.max(0, Math.round(r.bottom + 1));
  }
  function tzBarAllowed(){
    if (document.documentElement.classList.contains('tz-locked')) return false;
    if (!document.querySelector('.page-fade')) return false;
    if (document.querySelector('.DB-modal')) return false;
    if (open) return false;
    return true;
  }
  var tzQueued = false;
  function tzPaint(){
    tzQueued = false;
    var el = tzBarEl();
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (!tzBarAllowed() || max < 80) { el.classList.remove('is-on'); return; }
    el.style.top = '0px';
    var y = window.scrollY || doc.scrollTop || 0;
    var p = Math.min(1, Math.max(0, y / max));
    el.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    el.classList.add('is-on');
  }
  function tzQueue(){ if (!tzQueued) { tzQueued = true; requestAnimationFrame(tzPaint); } }

  function tzScroller(node, stop){
    var n = node;
    while (n && n !== document.body) {
      var cs = getComputedStyle(n);
      if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 2) return n;
      if (n === stop) break;
      n = n.parentNode;
    }
    return null;
  }

  function tzDrag(el, dismiss){
    if (!el || el.__tzDrag) return;
    el.__tzDrag = 1;
    var sy = 0, dy = 0, on = false, moved = false, allow = false, lastY = 0, lastT = 0, vy = 0;

    function begin(y, target){
      sy = y; dy = 0; moved = false; on = true; lastY = y; lastT = Date.now(); vy = 0;
      var sc = tzScroller(target, el);
      allow = !(sc && sc.scrollTop > 0);
      el.style.transition = 'none';
      try { el.getAnimations().forEach(function(a){ a.cancel(); }); } catch(_){}
    }
    function move(y){
      if (!on) return;
      var now = Date.now(), dt = now - lastT;
      if (dt > 0) { vy = (y - lastY) / dt; lastY = y; lastT = now; }
      dy = y - sy;
      if (dy <= 0) {
        if (moved) { el.style.transform = ''; moved = false; }
        return;
      }
      if (!allow) return;
      if (dy > 6) moved = true;
      if (moved) el.style.transform = 'translateY(' + dy + 'px)';
    }
    function end(){
      if (!on) return;
      on = false;
      var h = el.getBoundingClientRect().height || 280;
      var th = Math.min(110, h * 0.32);
      var fast = vy > 0.55 && dy > 36;
      if (moved && (dy > th || fast)) {
        el.style.transition = 'transform .16s linear, opacity .16s linear';
        el.style.transform = 'translateY(' + Math.round(h) + 'px)';
        el.style.opacity = '0';
        setTimeout(function(){ dismiss(el); }, 150);
      } else if (moved) {
        el.style.transition = tzReduced() ? 'none' : 'transform .3s cubic-bezier(.22,.61,.36,1)';
        el.style.transform = 'translateY(0px)';
        setTimeout(function(){ el.style.transition = ''; el.style.transform = ''; }, 320);
      }
      moved = false; dy = 0;
    }

    el.addEventListener('touchstart', function(e){
      if (e.touches.length !== 1) return;
      begin(e.touches[0].clientY, e.target);
    }, {passive:true});
    el.addEventListener('touchmove', function(e){
      if (!on || e.touches.length !== 1) return;
      var y = e.touches[0].clientY;
      if (allow && y - sy > 0) { try { e.preventDefault(); } catch(_){} }
      move(y);
    }, {passive:false});
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);

    el.addEventListener('pointerdown', function(e){
      if (e.pointerType !== 'mouse' || (e.button && e.button !== 0)) return;
      begin(e.clientY, e.target);
      try { el.setPointerCapture(e.pointerId); } catch(_){}
    });
    el.addEventListener('pointermove', function(e){
      if (e.pointerType !== 'mouse') return;
      move(e.clientY);
    });
    el.addEventListener('pointerup', function(e){ if (e.pointerType === 'mouse') end(); });
    el.addEventListener('pointercancel', function(e){ if (e.pointerType === 'mouse') end(); });
  }

  function tzPickerDismiss(el){
    var p = pickerEl();
    var animate = p ? p.animate : null;
    if (p) p.animate = null;
    closePicker();
    setTimeout(function(){ if (p) p.animate = animate; el.style.cssText = ''; }, 60);
  }

  /* any other overlay that opens over the page: close it the way it already knows how */
  function tzOverlayDismiss(el){
    var layer = el.closest('[role="dialog"]') || el.closest('.DB-modal') || el.parentNode;
    var x = layer ? layer.querySelector('.DB-x, [aria-label="سدّ"], [aria-label="سد"], [aria-label="إغلاق"], [aria-label="رجوع"]') : null;
    var closed = false;
    if (x) {
      x.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true, cancelable:true}));
      try { x.click(); } catch(_){}
      closed = true;
    }
    if (layer && layer.getAttribute) {
      layer.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true, cancelable:true}));
      closed = true;
    }
    if (!closed) document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
    setTimeout(function(){ el.style.cssText = ''; }, 420);
  }

  function tzWireSheets(){
    var avp = document.querySelector('.tz-avp-card');
    if (avp) tzDrag(avp, tzPickerDismiss);
    var nodes = document.querySelectorAll('[role="dialog"] > div, .DB-modal .DB-sheet, .DB-modal > div');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.classList && (n.classList.contains('DB-modal') || n.classList.contains('tz-avp-bd'))) continue;
      tzDrag(n, tzOverlayDismiss);
    }
  }

  var tzWireT = 0;
  function tzWireSoon(){ clearTimeout(tzWireT); tzWireT = setTimeout(tzWireSheets, 120); }

  function tzBoot(){
    tzBarEl();
    window.addEventListener('scroll', tzQueue, {passive:true});
    window.addEventListener('resize', tzQueue);
    window.addEventListener('orientationchange', tzQueue);
    document.addEventListener('visibilitychange', tzQueue);
    tzQueue();
    tzWireSheets();
    var mo = new MutationObserver(function(){ tzWireSoon(); tzQueue(); });
    mo.observe(document.body, {childList:true, subtree:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tzBoot);
  else tzBoot();

})();</script>
