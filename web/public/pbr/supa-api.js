/* PBR-GIS Enterprise ↔ Supabase (Platform Inti) — pengganti google.script.run / Web App Apps Script.
 * Tampilan PBR-GIS TIDAK diubah: Core memanggil PbrSupa.call(aksi, data).
 *  - Login: email & kata sandi Platform Inti (Supabase Auth).
 *  - Data dibaca dari tabel pbr_* (RPC pbr_load) sesuai organisasi, peran & cakupan estate.
 *  - Perhitungan & aturan bisnis memakai KODE SERVER PBR-GIS YANG SAMA (.gs) di "mesin" (iframe engine.html),
 *    jadi hasil luas, QC, SPH, laporan identik dengan versi Google Sheets.
 *  - Semua perubahan satu aksi dikirim sekaligus ke pbr_apply → satu transaksi yang diperiksa ulang database
 *    (izin, cakupan, lisensi, alur approval, geometri & luas PostGIS). Bila ditolak, perubahan di mesin dibatalkan.
 */
'use strict';
var PbrSupa = (function () {
  var BUILD = '1.0.0-s1', TTL = 45000, MAXRUN = 5;
  var SHEETS = ['Companies', 'Regions', 'Estates', 'Afdelings', 'Blocks', 'BlockVersions', 'BlockIssues', 'Projects', 'DesignBlocks', 'DesignVersions', 'Roads', 'Drainage', 'Conservation', 'Features', 'Planting', 'SurveyProjects', 'SurveyPoints', 'Rasters', 'Approvals', 'Audit', 'Layouts', 'Settings'];
  var ROLE_LBL = { SUPER_ADMIN: 'Super Admin', COMPANY_ADMIN: 'Company Admin (Head Office)', GIS_MANAGER: 'GIS Manager', GIS_ANALYST: 'GIS Analyst', SURVEY_MANAGER: 'Survey Manager', SURVEYOR: 'Surveyor', AGRONOMY_MANAGER: 'Agronomy Manager', INFRA_MANAGER: 'Infrastructure Manager', ESTATE_MANAGER: 'Estate Manager', REGIONAL_MANAGER: 'Regional Manager', VIEWER: 'Viewer' };
  var sb = null, WHO = null, WHO_AT = 0, ENG = null, ENGP = null, LOADED = {}, SINCE = {}, LOCK = Promise.resolve(), NEEDS = {};
  try { NEEDS = JSON.parse(localStorage.getItem('pbr_needs') || '{}') || {}; } catch (e) { }
  function serial(fn) { var p = LOCK.then(fn, fn); LOCK = p.catch(function () { }); return p; }
  function cfg() { var c = window.PBR_SUPABASE || {}; return { url: String(c.url || '').trim().replace(/\/(rest|auth)\/v1.*$/i, '').replace(/\/+$/, ''), key: String(c.key || '').trim() }; }
  function E(code, msg) { var e = new Error(msg); e.code = code; return e; }
  function client() {
    if (sb) return sb; var c = cfg();
    if (!c.url || /GANTI/.test(c.url) || !c.key || /GANTI/.test(c.key)) throw E('SETUP', 'Alamat & kunci publik Supabase belum diisi di pbr/config.js');
    if (/^sb_secret_/.test(c.key) || /service_role/.test(atobSafe(c.key))) throw E('SETUP', 'pbr/config.js berisi SECRET key — DILARANG. Pakai publishable key (sb_publishable_…).');
    if (!window.supabase || !window.supabase.createClient) throw E('NET', 'Pustaka Supabase belum termuat (cek koneksi)');
    sb = window.supabase.createClient(c.url, c.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'pbr-gis-auth' } });
    return sb;
  }
  function atobSafe(k) { try { return atob(String(k).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')); } catch (e) { return ''; } }
  function dbErr(e, fn) {
    var m = String((e && (e.message || e.error_description || e.msg)) || e || 'Gagal');
    if (/Failed to fetch|NetworkError|network|Load failed|timeout/i.test(m)) return E('NET', 'Gagal terhubung ke Supabase — periksa koneksi');
    if (e && (e.code === 'PGRST202' || /Could not find the function/i.test(m))) return E('SETUP', 'Fungsi database ' + fn + ' belum dipasang. Jalankan berkas SQL PBR-GIS (Tahap 1–2c) di Supabase › SQL Editor.');
    if (e && (e.code === 'PGRST301' || /JWT expired|invalid JWT/i.test(m))) return E('AUTH', 'Sesi berakhir, silakan masuk kembali');
    if (/^LICENSE: /.test(m)) return E('LICENSE', m.replace(/^LICENSE: /, ''));
    if (/Sesi berakhir/.test(m)) return E('AUTH', m);
    return E('ERR', m);
  }
  async function rpc(fn, args) { var r = await client().rpc(fn, args || {}); if (r.error) throw dbErr(r.error, fn); return r.data; }
  /* ---------- mesin (kode server PBR-GIS) ---------- */
  function engine() {
    if (ENG) return Promise.resolve(ENG); if (ENGP) return ENGP;
    ENGP = new Promise(function (res, rej) {
      var f = document.createElement('iframe'); f.style.display = 'none'; f.setAttribute('aria-hidden', 'true'); f.src = 'engine.html?v=' + BUILD;
      var to = setTimeout(function () { ENGP = null; rej(E('NET', 'Mesin PBR-GIS gagal dimuat (engine.html)')); }, 30000);
      f.onload = function () { clearTimeout(to); var w = f.contentWindow; if (!w || !w.__engineReady) { ENGP = null; return rej(E('SETUP', 'Mesin PBR-GIS tidak lengkap — unggah ulang folder pbr/')); } w.__setKnown(JSON.stringify(SHEETS)); ENG = w; res(w); };
      document.body.appendChild(f);
    });
    return ENGP;
  }
  /* ---------- sesi & identitas ---------- */
  async function session() { var r = await client().auth.getSession(); if (r.error) throw dbErr(r.error, 'auth'); if (!r.data || !r.data.session) throw E('AUTH', 'Sesi berakhir, silakan masuk kembali'); return r.data.session; }
  function licObj(w) {
    var L = w.limits || {}, l = w.license || {}, days = l.valid_until ? Math.ceil((new Date(l.valid_until + 'T23:59:59+07:00') - new Date()) / 86400000) : 99999;
    var plan = { trial: 'TRIAL', basic: 'STARTER', pro: 'PROFESSIONAL', enterprise: 'ENTERPRISE' }[L.plan] || 'TRIAL';
    return { valid: !!w.licensed, plan: plan, label: 'Platform Inti · ' + (L.label || 'Trial'), customer: w.org_name, id: w.org_id, exp: l.valid_until || '', days_left: days,
      users: +L.users || 0, estates: +L.estates || 0, ha: +L.ha || 0, modules: L.modules || ['*'], install_id: w.org_id, platform: true,
      reason: w.licensed ? '' : 'Lisensi PBR-GIS untuk "' + w.org_name + '" belum aktif / sudah berakhir. Perpanjang di Platform Inti.' };
  }
  function users(w) { return (w.members || []).map(function (m) { return { id: m.id, username: m.username, name: m.name, email: m.email, phone: '', role: m.role || 'VIEWER', scope_type: m.scope_type, scope_ids: m.scope_ids, status: m.status, must_change: '', photo: m.has_photo ? '1' : '', last_login: '' }; }); }
  async function who(force) {
    if (WHO && !force && Date.now() - WHO_AT < 300000) return WHO;
    await session();
    var prefer = localStorage.getItem('pbr_org') || null;
    WHO = await rpc('pbr_whoami', { p_org: prefer }); WHO_AT = Date.now();
    if (WHO.org_id !== prefer) { localStorage.setItem('pbr_org', WHO.org_id); LOADED = {}; SINCE = {}; if (ENG) ENG.__clearAll(); }
    var eng = await engine();
    eng.__setSession(JSON.stringify({ uid: WHO.user.id, org: WHO.org_id, lic: licObj(WHO), users: users(WHO) }));
    return WHO;
  }
  /* ---------- muat tabel (penuh lalu bertahap) ---------- */
  async function load(sheets, force) {
    var eng = await engine(), now = Date.now(), need = sheets.filter(function (s) { return force || !LOADED[s] || now - LOADED[s] > TTL; });
    if (!need.length) return;
    var since = {}; need.forEach(function (s) { if (SINCE[s] && s !== 'Settings') since[s] = SINCE[s]; });
    var d = await rpc('pbr_load', { p_org: WHO.org_id, p_sheets: need, p_since: since });
    need.forEach(function (s) {
      var t = d.tables[s]; if (!t) return;
      var rows = t.rows.map(row);
      if (t.full) eng.__setTable(s, JSON.stringify(rows)); else eng.__merge(s, JSON.stringify({ rows: rows, deleted: t.deleted }));
      LOADED[s] = Date.now(); SINCE[s] = d.now;
    });
  }
  function row(r) { var o = {}; Object.keys(r).forEach(function (k) { var v = r[k]; o[k] = v === null || v === undefined ? '' : (typeof v === 'object' ? JSON.stringify(v) : v); }); return o; }
  /* ---------- jalankan aksi lewat mesin ---------- */
  async function runEngine(action, payload) {
    await who(); var eng = await engine(), key = action, tries = 0;
    var need = (NEEDS[key] || []).concat(['Settings']);
    await load(need);
    while (true) {
      var out = JSON.parse(eng.__run(action, JSON.stringify(payload || {})));
      if (out.missed.length && tries < MAXRUN) {
        eng.__undo(); tries++;
        NEEDS[key] = (NEEDS[key] || []).concat(out.missed.filter(function (m) { return (NEEDS[key] || []).indexOf(m) < 0; }));
        try { localStorage.setItem('pbr_needs', JSON.stringify(NEEDS)); } catch (e) { }
        await load(out.missed, true); continue;
      }
      var s = out.s;
      if (!s.ok) { eng.__undo(); return s; }
      if (out.ops.length) {
        try { var ap = await rpc('pbr_apply', { p_org: WHO.org_id, p_ops: out.ops }); eng.__commit(); if (ap && ap.stamps) eng.__stamp(JSON.stringify(ap.stamps)); }
        catch (e) { eng.__undo(); out.ops.forEach(function (o) { LOADED[o.sheet] = 0; }); if (e.code === 'NET') throw e; return { ok: false, error: e.message, code: e.code === 'LICENSE' ? 'LICENSE' : '' }; }
      }
      return s;
    }
  }
  function ok(d) { return { ok: true, data: d }; }
  function fail(e) { return { ok: false, error: e.message || String(e), code: e.code === 'AUTH' ? 'AUTH' : e.code === 'LICENSE' ? 'LICENSE' : '' }; }
  function can(p) { var ps = (WHO && WHO.perms) || []; return ps.indexOf('*') >= 0 || ps.indexOf(p) >= 0; }
  function pwPolicy(pw) { if (!pw || pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) throw E('ERR', 'Kata sandi minimal 8 karakter berisi huruf dan angka'); }
  var DIRECT = {
    ping: async function () { return { pong: new Date().toISOString(), supabase: true }; },
    branding: async function () { try { return JSON.parse(localStorage.getItem('pbr_branding') || 'null') || null; } catch (e) { return null; } },
    login: async function (p) {
      var r = await client().auth.signInWithPassword({ email: String(p.username || '').trim(), password: String(p.password || '') });
      if (r.error) throw E('ERR', /Invalid login/i.test(r.error.message) ? 'Email atau kata sandi salah' : /not confirmed/i.test(r.error.message) ? 'Email belum dikonfirmasi — buka tautan di email pendaftaran' : r.error.message);
      LOADED = {}; SINCE = {}; WHO = null; if (ENG) ENG.__clearAll(); await who(true);
      var b = await runEngine('boot', {}); if (!b.ok) throw E(b.code || 'ERR', b.error);
      try { localStorage.setItem('pbr_branding', JSON.stringify(b.data.branding)); } catch (e) { }
      return { token: 'supabase', boot: b.data };
    },
    boot: async function () { var b = await runEngine('boot', {}); if (!b.ok) throw E(b.code || 'ERR', b.error); try { localStorage.setItem('pbr_branding', JSON.stringify(b.data.branding)); } catch (e) { } return b.data; },
    logout: async function () { try { await client().auth.signOut(); } catch (e) { } WHO = null; LOADED = {}; SINCE = {}; if (ENG) ENG.__clearAll(); return { ok: true }; },
    changePassword: async function (p) {
      var w = await who(); pwPolicy(p.next);
      var c = await client().auth.signInWithPassword({ email: w.user.email, password: String(p.old || '') }); if (c.error) throw E('ERR', 'Kata sandi lama salah');
      var u = await client().auth.updateUser({ password: p.next }); if (u.error) throw E('ERR', u.error.message); return { ok: true };
    },
    setPhoto: async function (p) { var w = await who(); await rpc('pbr_set_photo', { p_org: w.org_id, p_photo: p.photo || '' }); await who(true); return { ok: true }; },
    photo: async function (p) { var w = await who(); return { photo: (await rpc('pbr_photo', { p_org: w.org_id, p_user: p.id || null })) || '' }; },
    usersList: async function () { var w = await who(true); if (!can('user.admin')) throw E('ERR', 'Akses ditolak: user.admin'); return (w.members || []).map(function (m) { return { id: m.id, username: m.username, name: m.name, email: m.email, role: m.role, role_label: ROLE_LBL[m.role] || m.role || '—', pi_role: m.pi_role, scope_type: m.scope_type, scope_ids: m.scope_ids, status: m.status, has_photo: m.has_photo }; }); },
    userSave: async function (p) {
      var w = await who(); await rpc('pbr_member_save', { p_org: w.org_id, p_email: p.email || p.username, p_role: p.role, p_scope_type: p.scope_type || 'ALL', p_scope_ids: p.scope_ids || '', p_active: p.status !== 'INACTIVE', p_username: p.username && p.username.indexOf('@') < 0 ? p.username : null, p_name: p.name || null });
      await who(true); return { ok: true };
    },
    userReset: async function (p) { var w = await who(); var m = (w.members || []).filter(function (x) { return x.id === p.id; })[0]; if (!m) throw E('ERR', 'Pengguna tidak ditemukan'); var r = await client().auth.resetPasswordForEmail(m.email, { redirectTo: location.href.split('#')[0] }); if (r.error) throw E('ERR', r.error.message); return { ok: true, email: m.email }; },
    licenseStatus: async function () { var w = await who(true); return licObj(w); },
    licenseSet: async function () { throw E('ERR', 'Lisensi PBR-GIS edisi Supabase dikelola di Platform Inti (paket trial/basic/pro/enterprise).'); },
    importSheet: async function (p) { var w = await who(); return rpc('pbr_import', { p_org: w.org_id, p_sheet: p.sheet, p_rows: p.rows }); }
  };
  async function call(action, payload) {
    return serial(async function () {
      try {
        if (DIRECT[action]) return ok(await DIRECT[action](payload || {}));
        var s = await runEngine(action, payload); return s;
      } catch (e) {
        if (e.code === 'NET') throw new Error('NET:' + e.message);
        if (e.code === 'AUTH') { WHO = null; }
        return fail(e);
      }
    });
  }
  async function resetPassword(email) { var r = await client().auth.resetPasswordForEmail(String(email || '').trim(), { redirectTo: location.href.split('#')[0] }); if (r.error) throw new Error(r.error.message); }
  async function hasSession() { try { var r = await client().auth.getSession(); return !!(r.data && r.data.session); } catch (e) { return false; } }
  async function setNewPassword(pw) { pwPolicy(pw); var u = await client().auth.updateUser({ password: pw }); if (u.error) throw new Error(u.error.message); }
  return { call: call, resetPassword: resetPassword, hasSession: hasSession, setNewPassword: setNewPassword, signupUrl: '../', build: BUILD, who: function () { return WHO; } };
})();
