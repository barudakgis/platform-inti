/* PBR-GIS 1.0.0 — kode server (.gs) dijalankan di browser. Dibangun otomatis oleh supa/build_web.js; jangan diedit. */

/* ===== 00_Config.gs ===== */
/**
 * PBR-GIS Enterprise — Plantation Block Redesign & GIS Management System
 * Versi untuk Google Apps Script + Google Sheets (+ PWA GitHub Pages)
 * Hak cipta (c) 2026 penyedia aplikasi. Penggunaan tunduk pada EULA & lisensi.
 */
var APP = {
  NAME: 'PBR-GIS Enterprise',
  FULL: 'Plantation Block Redesign & GIS Management System',
  VERSION: '1.0.0',
  BUILD: '2026-12-06',
  CELL_MAX: 45000,          // batas aman isi sel (batas Sheets 50.000 karakter)
  CELL_LIMIT_DEFAULT: 20000000, // batas sel per spreadsheet (Google Sheets, GA 10 Sep 2026)
  SESSION_HOURS: 12,
  PBKDF_ITER: 300,
  LOGIN_MAX_FAIL: 5,
  LOCK_MINUTES: 15,
  RATE_PER_MIN: 240
};

/** Skema lembar. Kolom pertama selalu kunci (id) kecuali Settings/Chunks. */
var STD = ['status', 'created_at', 'created_by', 'updated_at', 'updated_by'];
var SCHEMA = {
  Settings: ['key', 'value', 'updated_at', 'updated_by'],
  Users: ['id', 'username', 'name', 'email', 'phone', 'role', 'scope_type', 'scope_ids', 'pass_hash', 'salt', 'must_change', 'photo', 'failed', 'locked_until', 'last_login'].concat(STD),
  Sessions: ['token_hash', 'user_id', 'created_at', 'expires_at', 'ua', 'revoked'],
  Companies: ['id', 'code', 'name', 'geom', 'notes'].concat(STD),
  Regions: ['id', 'company_id', 'code', 'name', 'geom', 'notes'].concat(STD),
  Estates: ['id', 'region_id', 'code', 'name', 'epsg', 'crs_name', 'h_datum', 'v_datum', 'geoid', 'topo', 'area_legal_ha', 'geom', 'notes'].concat(STD),
  Afdelings: ['id', 'estate_id', 'code', 'name', 'geom', 'notes'].concat(STD),
  Blocks: ['id', 'estate_id', 'afdeling_id', 'code', 'name', 'parent_id', 'planting_year', 'variety', 'population', 'productive', 'dead', 'gross_ha', 'effective_ha', 'sph', 'soil', 'topo', 'slope_class', 'production_t', 'source', 'version_no', 'approval_status', 'geom', 'notes'].concat(STD),
  BlockVersions: ['id', 'block_id', 'version_no', 'code', 'gross_ha', 'effective_ha', 'attrs', 'geom', 'change_reason', 'design_id', 'project_id', 'created_at', 'created_by'],
  BlockIssues: ['id', 'estate_id', 'block_id', 'issue_type', 'description', 'priority', 'lat', 'lng', 'evidence', 'recommendation', 'pic', 'due_date'].concat(STD),
  Projects: ['id', 'estate_id', 'code', 'name', 'design_type', 'afdeling_ids', 'description', 'version_no', 'approval_level', 'locked'].concat(STD),
  DesignBlocks: ['id', 'project_id', 'estate_id', 'afdeling_id', 'code', 'change_type', 'source_ids', 'change_reason', 'planting_year', 'gross_ha', 'nonplant_ha', 'manual_nonplant_ha', 'effective_ha', 'sph', 'est_population', 'qc', 'geom', 'notes'].concat(STD),
  DesignVersions: ['id', 'project_id', 'version_no', 'snapshot', 'summary', 'note', 'created_at', 'created_by'],
  Roads: ['id', 'estate_id', 'project_id', 'scenario', 'name', 'road_class', 'action', 'condition', 'surface', 'width_m', 'length_m', 'elev_start', 'elev_end', 'slope_pct', 'geom', 'notes'].concat(STD),
  Drainage: ['id', 'estate_id', 'project_id', 'scenario', 'name', 'drain_class', 'action', 'condition', 'width_m', 'depth_m', 'length_m', 'elev_up', 'elev_down', 'long_slope_pct', 'outlet_elev', 'flow_dir', 'design_q', 'q_validated', 'soil', 'geom', 'notes'].concat(STD),
  Conservation: ['id', 'estate_id', 'ctype', 'name', 'legal_ref', 'area_ha', 'geom', 'notes'].concat(STD),
  Features: ['id', 'estate_id', 'project_id', 'scenario', 'layer', 'name', 'attrs', 'geom', 'notes'].concat(STD),
  Planting: ['id', 'project_id', 'design_block_id', 'estate_id', 'block_code', 'spacing_m', 'row_angle', 'setback_m', 'road_buffer_m', 'drain_buffer_m', 'sph_theory', 'effective_ha', 'point_count', 'sph_actual', 'points', 'notes'].concat(STD),
  SurveyProjects: ['id', 'estate_id', 'code', 'name', 'zone', 'team', 'start_date', 'end_date', 'equipment', 'notes'].concat(STD),
  SurveyPoints: ['id', 'survey_id', 'estate_id', 'point_id', 'ptype', 'object_type', 'block_code', 'x', 'y', 'z', 'lng', 'lat', 'crs', 'acc_h', 'acc_v', 'fix_status', 'method', 'pdop', 'sats', 'ant_h', 'ref_x', 'ref_y', 'ref_z', 'surveyor', 'survey_date', 'photo', 'remarks'].concat(STD),
  Rasters: ['id', 'estate_id', 'rtype', 'name', 'file_url', 'tile_url', 'bounds', 'resolution_cm', 'crs', 'acq_date', 'source', 'software', 'rmse_h', 'rmse_v', 'report_url', 'version', 'validated', 'notes'].concat(STD),
  Approvals: ['id', 'project_id', 'version_no', 'level', 'role', 'approver_id', 'approver_name', 'decision', 'notes', 'attachment', 'created_at'],
  Audit: ['id', 'ts', 'user_id', 'username', 'action', 'entity', 'entity_id', 'detail'],
  Layouts: ['id', 'name', 'config'].concat(STD),
  Chunks: ['ref', 'part', 'data']
};
/** kolom yang boleh panjang → otomatis dipecah ke lembar Chunks bila > CELL_MAX */
var BIG_COLS = { geom: 1, photo: 1, snapshot: 1, points: 1, attrs: 1, config: 1, detail: 1, summary: 1, value: 1, evidence: 1 };

var ROLES = {
  SUPER_ADMIN: 'Super Admin', COMPANY_ADMIN: 'Company Admin (Head Office)', GIS_MANAGER: 'GIS Manager', GIS_ANALYST: 'GIS Analyst',
  SURVEY_MANAGER: 'Survey Manager', SURVEYOR: 'Surveyor', AGRONOMY_MANAGER: 'Agronomy Manager', INFRA_MANAGER: 'Infrastructure Manager',
  ESTATE_MANAGER: 'Estate Manager', REGIONAL_MANAGER: 'Regional Manager', VIEWER: 'Viewer'
};
var PERMS = {
  SUPER_ADMIN: ['*'],
  COMPANY_ADMIN: ['org.edit', 'block.edit', 'block.import', 'design.edit', 'design.submit', 'design.publish', 'network.edit', 'planting.edit', 'survey.edit', 'raster.edit', 'issue.edit', 'approve.HEAD_OFFICE', 'user.admin', 'settings.edit', 'audit.view', 'report.view', 'layout.edit'],
  GIS_MANAGER: ['block.edit', 'block.import', 'design.edit', 'design.submit', 'design.publish', 'network.edit', 'planting.edit', 'survey.edit', 'raster.edit', 'issue.edit', 'approve.GIS', 'audit.view', 'report.view', 'layout.edit', 'org.geom'],
  GIS_ANALYST: ['design.edit', 'design.submit', 'network.edit', 'planting.edit', 'raster.edit', 'issue.edit', 'report.view', 'layout.edit', 'block.import'],
  SURVEY_MANAGER: ['survey.edit', 'issue.edit', 'approve.SURVEY', 'report.view', 'layout.edit'],
  SURVEYOR: ['survey.edit', 'issue.edit', 'report.view'],
  AGRONOMY_MANAGER: ['planting.edit', 'issue.edit', 'approve.AGRONOMY', 'report.view', 'layout.edit'],
  INFRA_MANAGER: ['network.edit', 'issue.edit', 'approve.INFRA', 'report.view', 'layout.edit'],
  ESTATE_MANAGER: ['issue.edit', 'approve.ESTATE', 'report.view', 'layout.edit'],
  REGIONAL_MANAGER: ['approve.REGIONAL', 'report.view', 'audit.view', 'layout.edit'],
  VIEWER: ['report.view']
};
/** Rantai persetujuan berjenjang (GIS Analyst mengajukan) */
var APPROVAL_CHAIN = [
  { level: 1, key: 'GIS', role: 'GIS_MANAGER', label: 'Pemeriksaan GIS' },
  { level: 2, key: 'SURVEY', role: 'SURVEY_MANAGER', label: 'Pemeriksaan survei' },
  { level: 3, key: 'AGRONOMY', role: 'AGRONOMY_MANAGER', label: 'Pemeriksaan pola tanam' },
  { level: 4, key: 'INFRA', role: 'INFRA_MANAGER', label: 'Pemeriksaan jalan/drainase' },
  { level: 5, key: 'ESTATE', role: 'ESTATE_MANAGER', label: 'Pemeriksaan operasional' },
  { level: 6, key: 'REGIONAL', role: 'REGIONAL_MANAGER', label: 'Persetujuan regional' },
  { level: 7, key: 'HEAD_OFFICE', role: 'COMPANY_ADMIN', label: 'Persetujuan final Head Office' }
];
var DESIGN_STATUS = ['DRAFT', 'ANALYSIS', 'PROPOSED', 'FIELD_VALIDATION', 'REVISED', 'SUBMITTED', 'APPROVED', 'PUBLISHED', 'ARCHIVED'];
var STATUS_FLOW = {
  DRAFT: ['ANALYSIS', 'ARCHIVED'], ANALYSIS: ['PROPOSED', 'DRAFT', 'ARCHIVED'], PROPOSED: ['FIELD_VALIDATION', 'REVISED', 'SUBMITTED', 'ARCHIVED'],
  FIELD_VALIDATION: ['REVISED', 'SUBMITTED', 'ARCHIVED'], REVISED: ['ANALYSIS', 'PROPOSED', 'FIELD_VALIDATION', 'SUBMITTED', 'ARCHIVED'],
  SUBMITTED: [], APPROVED: ['PUBLISHED'], PUBLISHED: ['ARCHIVED'], ARCHIVED: []
};
var EDITABLE_STATUS = { DRAFT: 1, ANALYSIS: 1, PROPOSED: 1, FIELD_VALIDATION: 1, REVISED: 1 };
var SLOPE_CLASSES = [
  { k: 'S1', min: 0, max: 8, t: 'Kandidat desain reguler' }, { k: 'S2', min: 8, max: 15, t: 'Evaluasi kontur dan drainase' },
  { k: 'S3', min: 15, max: 25, t: 'Kajian konservasi dan teras' }, { k: 'S4', min: 25, max: 40, t: 'Pembatasan dan kajian khusus' },
  { k: 'S5', min: 40, max: 999, t: 'Kandidat zona perlindungan/pembatasan' }
];
/** Paket lisensi (dipaksa di server) */
var PLANS = {
  TRIAL: { label: 'Trial 30 hari', users: 5, estates: 1, ha: 3000, modules: ['*'] },
  STARTER: { label: 'Starter', users: 10, estates: 2, ha: 6000, modules: ['org', 'block', 'gis', 'design', 'report', 'survey'] },
  PROFESSIONAL: { label: 'Professional', users: 40, estates: 10, ha: 30000, modules: ['*'] },
  ENTERPRISE: { label: 'Enterprise', users: 100000, estates: 100000, ha: 100000000, modules: ['*'] }
};


/* ===== 01_Db.gs ===== */
/** ====== Lapisan data Google Sheets (CRUD + pemecahan sel besar) ====== */
var __MEMO = {};
var CHUNK_TAG = '@@chunk:';

function ss_() {
  if (__MEMO.ss) return __MEMO.ss;
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { }
  if (!ss && id) ss = SpreadsheetApp.openById(id);
  if (!ss) throw new Error('Spreadsheet belum terhubung. Jalankan setup() dari editor Apps Script.');
  __MEMO.ss = ss; return ss;
}
function sh_(name) {
  var k = 'sh:' + name; if (__MEMO[k]) return __MEMO[k];
  var cols = SCHEMA[name]; if (!cols) throw new Error('Lembar tidak dikenal: ' + name);
  var s = ss_().getSheetByName(name);
  if (!s) {
    s = ss_().insertSheet(name);
    s.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#1f3b2d').setFontColor('#ffffff');
    s.setFrozenRows(1);
    var extra = s.getMaxColumns() - cols.length; if (extra > 0) s.deleteColumns(cols.length + 1, extra); // hemat kuota sel
    if (s.getMaxRows() > 50) s.deleteRows(51, s.getMaxRows() - 50);
  } else {
    var head = s.getRange(1, 1, 1, Math.max(1, s.getLastColumn())).getValues()[0];
    var miss = cols.filter(function (c) { return head.indexOf(c) < 0; });
    if (miss.length) { // migrasi aman: tambah kolom yang belum ada
      var start = head.filter(String).length + 1;
      if (s.getMaxColumns() < start + miss.length - 1) s.insertColumnsAfter(s.getMaxColumns(), start + miss.length - 1 - s.getMaxColumns());
      s.getRange(1, start, 1, miss.length).setValues([miss]);
    }
  }
  __MEMO[k] = s; return s;
}
function header_(name) {
  var k = 'hd:' + name; if (__MEMO[k]) return __MEMO[k];
  var s = sh_(name), h = s.getRange(1, 1, 1, Math.max(1, s.getLastColumn())).getValues()[0].map(String);
  __MEMO[k] = h; return h;
}
/** baca semua baris → array objek (nilai besar belum diurai) */
function rows_(name) {
  var k = 'rows:' + name; if (__MEMO[k]) return __MEMO[k];
  var s = sh_(name), h = header_(name), n = s.getLastRow() - 1, out = [];
  if (n > 0) {
    var vals = s.getRange(2, 1, n, h.length).getValues();
    for (var i = 0; i < vals.length; i++) {
      var o = { _row: i + 2 }, r = vals[i];
      for (var j = 0; j < h.length; j++) { var v = r[j]; o[h[j]] = v instanceof Date ? v.toISOString() : v; }
      out.push(o);
    }
  }
  __MEMO[k] = out; return out;
}
function invalidate_(name) { delete __MEMO['rows:' + name]; if (name === 'Chunks') delete __MEMO.chunkIdx; }
function byId_(name, id) { var r = rows_(name); for (var i = 0; i < r.length; i++) if (String(r[i].id) === String(id)) return r[i]; return null; }
function find_(name, fn) { return rows_(name).filter(fn); }
function uuid_() { return Utilities.getUuid(); }
function now_() { return new Date().toISOString(); }

/* ---------- nilai besar: dipecah ke lembar Chunks (≤45.000 karakter/sel) ---------- */
function chunkIdx_() {
  if (__MEMO.chunkIdx) return __MEMO.chunkIdx;
  var idx = {}; rows_('Chunks').forEach(function (r) { (idx[r.ref] = idx[r.ref] || []).push(r); });
  __MEMO.chunkIdx = idx; return idx;
}
function putBig_(val) {
  if (val === null || val === undefined) return '';
  var s = typeof val === 'string' ? val : JSON.stringify(val);
  if (s.length <= APP.CELL_MAX) return s;
  var ref = uuid_(), rows = [];
  for (var i = 0, p = 0; i < s.length; i += APP.CELL_MAX, p++) rows.push([ref, p, txt_(s.substr(i, APP.CELL_MAX))]);
  var c = sh_('Chunks'); c.getRange(c.getLastRow() + 1, 1, rows.length, 3).setValues(rows);
  invalidate_('Chunks');
  return CHUNK_TAG + ref;
}
function getBig_(val) {
  if (typeof val !== 'string' || val.indexOf(CHUNK_TAG) !== 0) return val;
  var parts = (chunkIdx_()[val.substr(CHUNK_TAG.length)] || []).slice().sort(function (a, b) { return a.part - b.part; });
  return parts.map(function (p) { return String(p.data); }).join('');
}
function dropBig_(val) {
  if (typeof val !== 'string' || val.indexOf(CHUNK_TAG) !== 0) return;
  var ref = val.substr(CHUNK_TAG.length), rows = (chunkIdx_()[ref] || []).map(function (r) { return r._row; }).sort(function (a, b) { return b - a; });
  var s = sh_('Chunks'); rows.forEach(function (r) { s.deleteRow(r); });
  invalidate_('Chunks');
}
function json_(v, dflt) { v = getBig_(v); if (v === '' || v === null || v === undefined) return dflt; try { return typeof v === 'string' ? JSON.parse(v) : v; } catch (e) { return dflt; } }
function geomOf_(r) { return json_(r.geom, null); }

function toRow_(name, obj) {
  return header_(name).map(function (c) {
    var v = obj[c]; if (v === undefined || v === null) return '';
    if (BIG_COLS[c]) return txt_(putBig_(v));
    if (typeof v === 'object') return JSON.stringify(v);
    return txt_(v);
  });
}
function insert_(name, obj, user) {
  obj = obj || {}; var t = now_();
  if (SCHEMA[name].indexOf('id') >= 0 && !obj.id) obj.id = uuid_();
  if (SCHEMA[name].indexOf('created_at') >= 0) { obj.created_at = obj.created_at || t; obj.updated_at = t; }
  if (user && SCHEMA[name].indexOf('created_by') >= 0) { obj.created_by = user.username; obj.updated_by = user.username; }
  if (SCHEMA[name].indexOf('status') >= 0 && !obj.status) obj.status = 'ACTIVE';
  var s = sh_(name); s.appendRow(toRow_(name, obj)); invalidate_(name);
  return obj;
}
function insertMany_(name, list, user) {
  if (!list.length) return [];
  var t = now_(), hasId = SCHEMA[name].indexOf('id') >= 0, rows = list.map(function (o) {
    if (hasId && !o.id) o.id = uuid_();
    if (SCHEMA[name].indexOf('created_at') >= 0) { o.created_at = o.created_at || t; o.updated_at = t; }
    if (user && SCHEMA[name].indexOf('created_by') >= 0) { o.created_by = user.username; o.updated_by = user.username; }
    if (SCHEMA[name].indexOf('status') >= 0 && !o.status) o.status = 'ACTIVE';
    return toRow_(name, o);
  });
  var s = sh_(name); s.getRange(s.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows); invalidate_(name);
  return list;
}
function update_(name, id, patch, user) {
  var cur = byId_(name, id); if (!cur) throw new Error('Data tidak ditemukan (' + name + ')');
  var h = header_(name), next = {};
  h.forEach(function (c) { next[c] = cur[c]; });
  Object.keys(patch).forEach(function (k) {
    if (h.indexOf(k) < 0 || k === 'id' || k === 'created_at' || k === 'created_by') return;
    if (BIG_COLS[k] && cur[k] !== patch[k]) dropBig_(cur[k]);
    next[k] = patch[k];
  });
  if (h.indexOf('updated_at') >= 0) next.updated_at = now_();
  if (user && h.indexOf('updated_by') >= 0) next.updated_by = user.username;
  var row = h.map(function (c) {
    var v = next[c]; if (v === undefined || v === null) return '';
    if (BIG_COLS[c]) return txt_((v === cur[c]) ? v : putBig_(v));
    if (typeof v === 'object') return JSON.stringify(v);
    return (v === cur[c] && typeof v !== 'string') ? v : txt_(v);
  });
  sh_(name).getRange(cur._row, 1, 1, h.length).setValues([row]); invalidate_(name);
  return next;
}
function hardDelete_(name, id) {
  var cur = byId_(name, id); if (!cur) return;
  Object.keys(BIG_COLS).forEach(function (c) { if (cur[c]) dropBig_(cur[c]); });
  sh_(name).deleteRow(cur._row); invalidate_(name);
}
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('Server sibuk, coba lagi beberapa detik.');
  try { return fn(); } finally { lock.releaseLock(); }
}
/** bersihkan objek untuk klien (hapus _row, urai nilai besar opsional) */
function pub_(r, withBig) {
  var o = {}; Object.keys(r).forEach(function (k) {
    if (k === '_row' || k === 'pass_hash' || k === 'salt') return;
    var v = r[k];
    if (BIG_COLS[k]) { if (!withBig && k !== 'geom' && k !== 'attrs') { o[k] = v ? '…' : ''; return; } v = getBig_(v); if (k === 'geom' || k === 'attrs' || k === 'config' || k === 'summary') { try { v = v ? JSON.parse(v) : null; } catch (e) { } } }
    o[k] = v;
  });
  return o;
}
function setting_(key, dflt) {
  var r = rows_('Settings'); for (var i = 0; i < r.length; i++) if (r[i].key === key) { var v = getBig_(r[i].value); return v === '' ? dflt : v; }
  return dflt;
}
function setSetting_(key, val, user) {
  var r = rows_('Settings'), s = sh_('Settings'), v = txt_(putBig_(val === null || val === undefined ? '' : String(val)));
  for (var i = 0; i < r.length; i++) if (r[i].key === key) {
    dropBig_(r[i].value);
    s.getRange(r[i]._row, 2, 1, 3).setValues([[v, now_(), user ? user.username : 'system']]); invalidate_('Settings'); return;
  }
  s.appendRow([key, v, now_(), user ? user.username : 'system']); invalidate_('Settings');
}
/** string yang diawali angka/tanda formula disimpan sebagai TEKS (cegah injeksi formula & konversi otomatis tanggal/angka) */
function txt_(v) { return (typeof v === 'string' && /^[=+\-@\d.']/.test(v)) ? "'" + v : v; }
function num_(v, d) { var x = parseFloat(v); return isFinite(x) ? x : (d === undefined ? 0 : d); }
function r2_(x, d) { var p = Math.pow(10, d === undefined ? 2 : d); return Math.round((+x || 0) * p) / p; }


/* ===== 02_Geo.gs ===== */
/**
 * PBR-GIS Enterprise — Pustaka geometri bersama (server + browser).
 * Fungsi PBRGEO_factory() dipakai di server (GEO_()) dan sumbernya
 * disuntikkan ke browser lewat template, sehingga rumus luas/panjang/SPH
 * di peta dan di database IDENTIK.
 * Koordinat penyimpanan: GeoJSON WGS84 [lng, lat]. Perhitungan metrik:
 * UTM (zona & hemisfer CRS estate). SRGI2013 ≈ ITRF2008, selisih terhadap
 * WGS84 (G1762) di bawah 1 m dan tidak memengaruhi luas.
 */
function PBRGEO_factory(PC) {
  var a = 6378137.0, f = 1 / 298.257223563, k0 = 0.9996;
  var e2 = f * (2 - f), ep2 = e2 / (1 - e2);
  var n = f / (2 - f), n2 = n * n, n3 = n2 * n, n4 = n3 * n;
  var A = a / (1 + n) * (1 + n2 / 4 + n4 / 64);
  var al = [0, n / 2 - 2 * n2 / 3 + 5 * n3 / 16 + 41 * n4 / 180, 13 * n2 / 48 - 3 * n3 / 5 + 557 * n4 / 1440, 61 * n3 / 240 - 103 * n4 / 140, 49561 * n4 / 161280];
  var be = [0, n / 2 - 2 * n2 / 3 + 37 * n3 / 96 - n4 / 360, n2 / 48 + n3 / 15 - 437 * n4 / 1440, 17 * n3 / 480 - 37 * n4 / 840, 4397 * n4 / 161280];
  var de = [0, 2 * n - 2 * n2 / 3 - 2 * n3 + 116 * n4 / 45, 7 * n2 / 3 - 8 * n3 / 5 - 227 * n4 / 45, 56 * n3 / 15 - 136 * n4 / 35, 4279 * n4 / 630];
  var D2R = Math.PI / 180;
  function atanh(x) { return 0.5 * Math.log((1 + x) / (1 - x)); }
  function zoneOf(lng) { return Math.max(1, Math.min(60, Math.floor((lng + 180) / 6) + 1)); }
  function toUTM(lng, lat, zone, south) {
    var lon0 = ((zone - 1) * 6 - 180 + 3) * D2R, phi = lat * D2R, lam = lng * D2R - lon0;
    var t = Math.sinh(atanh(Math.sin(phi)) - 2 * Math.sqrt(n) / (1 + n) * atanh(2 * Math.sqrt(n) / (1 + n) * Math.sin(phi)));
    var xi = Math.atan2(t, Math.cos(lam)), eta = atanh(Math.sin(lam) / Math.sqrt(1 + t * t));
    var E = eta, N = xi;
    for (var j = 1; j <= 4; j++) { E += al[j] * Math.cos(2 * j * xi) * Math.sinh(2 * j * eta); N += al[j] * Math.sin(2 * j * xi) * Math.cosh(2 * j * eta); }
    return [500000 + k0 * A * E, (south ? 10000000 : 0) + k0 * A * N];
  }
  function fromUTM(x, y, zone, south) {
    var xi = (y - (south ? 10000000 : 0)) / (k0 * A), eta = (x - 500000) / (k0 * A);
    var xp = xi, ep = eta;
    for (var j = 1; j <= 4; j++) { xp -= be[j] * Math.sin(2 * j * xi) * Math.cosh(2 * j * eta); ep -= be[j] * Math.cos(2 * j * xi) * Math.sinh(2 * j * eta); }
    var chi = Math.asin(Math.sin(xp) / Math.cosh(ep)), phi = chi;
    for (j = 1; j <= 4; j++) phi += de[j] * Math.sin(2 * j * chi);
    var lon0 = ((zone - 1) * 6 - 180 + 3);
    return [lon0 + Math.atan2(Math.sinh(ep), Math.cos(xp)) / D2R, phi / D2R];
  }
  /** proj = {zone, south} → fungsi [lng,lat] → [E,N] */
  function projector(crs) { return function (c) { return toUTM(c[0], c[1], crs.zone, crs.south); }; }
  function unprojector(crs) { return function (c) { return fromUTM(c[0], c[1], crs.zone, crs.south); }; }
  function crsFromEpsg(epsg) {
    epsg = parseInt(epsg, 10);
    if (epsg >= 32601 && epsg <= 32660) return { zone: epsg - 32600, south: false, epsg: epsg };
    if (epsg >= 32701 && epsg <= 32760) return { zone: epsg - 32700, south: true, epsg: epsg };
    return null;
  }
  function crsAuto(geom) { var b = bbox(geom); return { zone: zoneOf((b[0] + b[2]) / 2), south: (b[1] + b[3]) / 2 < 0, auto: true }; }
  function mapCoords(geom, fn) {
    if (!geom) return geom;
    function m(c, d) { return d === 0 ? fn(c) : c.map(function (x) { return m(x, d - 1); }); }
    var depth = { Point: 0, MultiPoint: 1, LineString: 1, MultiLineString: 2, Polygon: 2, MultiPolygon: 3 }[geom.type];
    if (depth === undefined) throw new Error('Tipe geometri tidak didukung: ' + geom.type);
    return { type: geom.type, coordinates: m(geom.coordinates, depth) };
  }
  function eachCoord(geom, cb) {
    function w(c) { if (typeof c[0] === 'number') cb(c); else for (var i = 0; i < c.length; i++) w(c[i]); }
    if (geom && geom.coordinates) w(geom.coordinates);
  }
  function bbox(geom) {
    var b = [Infinity, Infinity, -Infinity, -Infinity];
    eachCoord(geom, function (c) { if (c[0] < b[0]) b[0] = c[0]; if (c[1] < b[1]) b[1] = c[1]; if (c[0] > b[2]) b[2] = c[0]; if (c[1] > b[3]) b[3] = c[1]; });
    return b;
  }
  function bboxHit(p, q) { return !(p[2] < q[0] || q[2] < p[0] || p[3] < q[1] || q[3] < p[1]); }
  function ringArea(r) { var s = 0; for (var i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return s / 2; }
  function polysOf(geom) { return geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : []; }
  /** luas planar (geom sudah terproyeksi) m² */
  function areaPlanar(geom) {
    var s = 0; polysOf(geom).forEach(function (p) { p.forEach(function (r, i) { var v = Math.abs(ringArea(r)); s += i === 0 ? v : -v; }); });
    return s;
  }
  function areaHa(geom, crs) { if (!geom) return 0; crs = crs || crsAuto(geom); return areaPlanar(mapCoords(geom, projector(crs))) / 10000; }
  function lengthPlanar(geom) {
    var s = 0, lines = geom.type === 'LineString' ? [geom.coordinates] : geom.type === 'MultiLineString' ? geom.coordinates : [];
    if (geom.type === 'Polygon' || geom.type === 'MultiPolygon') polysOf(geom).forEach(function (p) { lines = lines.concat(p); });
    lines.forEach(function (l) { for (var i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); });
    return s;
  }
  function lengthM(geom, crs) { if (!geom) return 0; crs = crs || crsAuto(geom); return lengthPlanar(mapCoords(geom, projector(crs))); }
  function round7(geom) { return mapCoords(geom, function (c) { var o = [Math.round(c[0] * 1e7) / 1e7, Math.round(c[1] * 1e7) / 1e7]; if (c.length > 2 && isFinite(c[2])) o.push(Math.round(c[2] * 1000) / 1000); return o; }); }
  function closeRings(geom) {
    if (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon') return geom;
    return { type: geom.type, coordinates: geom.type === 'Polygon' ? fix(geom.coordinates) : geom.coordinates.map(fix) };
    function fix(p) { return p.map(function (r) { r = r.slice(); var a0 = r[0], z = r[r.length - 1]; if (a0 && z && (a0[0] !== z[0] || a0[1] !== z[1])) r.push([a0[0], a0[1]]); return r; }); }
  }
  function segX(p1, p2, p3, p4) {
    var d = (p4[1] - p3[1]) * (p2[0] - p1[0]) - (p4[0] - p3[0]) * (p2[1] - p1[1]);
    if (d === 0) return false;
    var ua = ((p4[0] - p3[0]) * (p1[1] - p3[1]) - (p4[1] - p3[1]) * (p1[0] - p3[0])) / d;
    var ub = ((p2[0] - p1[0]) * (p1[1] - p3[1]) - (p2[1] - p1[1]) * (p1[0] - p3[0])) / d;
    return ua > 1e-12 && ua < 1 - 1e-12 && ub > 1e-12 && ub < 1 - 1e-12;
  }
  /** Validasi poligon: kembalikan daftar masalah (kosong = valid) */
  function validatePolygon(geom) {
    var errs = [];
    if (!geom || (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon')) return ['Geometri bukan Polygon/MultiPolygon'];
    var bad = false;
    eachCoord(geom, function (c) { if (!isFinite(c[0]) || !isFinite(c[1]) || Math.abs(c[0]) > 180 || Math.abs(c[1]) > 90) bad = true; });
    if (bad) return ['Koordinat tidak valid atau di luar rentang WGS84 (cek CRS sumber)'];
    polysOf(geom).forEach(function (p, pi) {
      p.forEach(function (r, ri) {
        var lbl = 'Poligon ' + (pi + 1) + (ri ? ' lubang ' + ri : '');
        if (r.length < 4) { errs.push(lbl + ': titik kurang dari 3'); return; }
        var a0 = r[0], z = r[r.length - 1];
        if (a0[0] !== z[0] || a0[1] !== z[1]) errs.push(lbl + ': ring tidak tertutup');
        if (Math.abs(ringArea(r)) < 1e-14) errs.push(lbl + ': luas nol');
        var m = r.length - 1;
        if (m <= 3000) {
          for (var i = 0; i < m && errs.length < 20; i++) for (var j = i + 2; j < m; j++) {
            if (i === 0 && j === m - 1) continue;
            if (segX(r[i], r[i + 1], r[j], r[j + 1])) { errs.push(lbl + ': garis berpotongan sendiri (self-intersection) dekat ' + r[i][1].toFixed(6) + ',' + r[i][0].toFixed(6)); i = m; break; }
          }
        }
      });
    });
    return errs;
  }
  function pip(pt, ring) {
    var x = pt[0], y = pt[1], ins = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function pointInGeom(pt, geom) {
    return polysOf(geom).some(function (p) { if (!pip(pt, p[0])) return false; for (var h = 1; h < p.length; h++) if (pip(pt, p[h])) return false; return true; });
  }
  function toPC(geom) { return geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates; }
  function fromPC(mp) { if (!mp || !mp.length) return null; return mp.length === 1 ? { type: 'Polygon', coordinates: mp[0] } : { type: 'MultiPolygon', coordinates: mp }; }
  function clipOp(op, a, b) {
    var lib = PC || (typeof polygonClipping !== 'undefined' ? polygonClipping : null);
    if (!lib) throw new Error('Pustaka polygon-clipping tidak termuat');
    var args = [toPC(a)]; (Array.isArray(b) ? b : [b]).forEach(function (g) { if (g) args.push(toPC(g)); });
    return fromPC(lib[op].apply(lib, args));
  }
  function intersect(a, b) { return clipOp('intersection', a, b); }
  function union(list) { if (!list.length) return null; return clipOp('union', list[0], list.slice(1)); }
  function difference(a, list) { return clipOp('difference', a, list); }
  /** Bagi poligon dengan garis potong (WGS84). Hasil: [geomKiri, geomKanan] */
  function splitByLine(geom, lineCoords, crs) {
    crs = crs || crsAuto(geom);
    var P = projector(crs), U = unprojector(crs);
    var pg = mapCoords(geom, P), ln = lineCoords.map(P);
    if (ln.length < 2) throw new Error('Garis potong minimal 2 titik');
    var b = bbox(pg), L = Math.hypot(b[2] - b[0], b[3] - b[1]) * 3 + 100;
    var f = ln[0], l = ln[ln.length - 1], dx = l[0] - f[0], dy = l[1] - f[1], d = Math.hypot(dx, dy) || 1;
    var ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
    var s = [f[0] - ux * L, f[1] - uy * L], e = [l[0] + ux * L, l[1] + uy * L];
    var ring = [s].concat(ln, [e, [e[0] + nx * L, e[1] + ny * L], [s[0] + nx * L, s[1] + ny * L], s]);
    var half = { type: 'Polygon', coordinates: [ring] };
    var left = intersect(pg, half), right = difference(pg, [half]);
    if (!left || !right || areaPlanar(left) < 1 || areaPlanar(right) < 1) throw new Error('Garis potong tidak memotong poligon sepenuhnya');
    return [mapCoords(left, U), mapCoords(right, U)];
  }
  function distPtSeg(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2 : 0;
    t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
  }
  function linesOf(geom) { return geom.type === 'LineString' ? [geom.coordinates] : geom.type === 'MultiLineString' ? geom.coordinates : geom.type === 'Polygon' ? geom.coordinates : geom.type === 'MultiPolygon' ? [].concat.apply([], geom.coordinates) : []; }
  /** panjang (m) bagian garis yang berada di dalam poligon — geom terproyeksi */
  function lengthInside(lineP, polyP) {
    var tot = 0, edges = linesOf(polyP);
    linesOf(lineP).forEach(function (l) {
      for (var i = 1; i < l.length; i++) {
        var a0 = l[i - 1], b0 = l[i], ts = [0, 1];
        edges.forEach(function (r) { for (var k = 1; k < r.length; k++) { var t = segT(a0, b0, r[k - 1], r[k]); if (t !== null) ts.push(t); } });
        ts.sort(function (x, y) { return x - y; });
        for (var j = 1; j < ts.length; j++) {
          var tm = (ts[j - 1] + ts[j]) / 2, mp = [a0[0] + (b0[0] - a0[0]) * tm, a0[1] + (b0[1] - a0[1]) * tm];
          if (pointInGeom(mp, polyP)) tot += (ts[j] - ts[j - 1]) * Math.hypot(b0[0] - a0[0], b0[1] - a0[1]);
        }
      }
    });
    return tot;
  }
  function segT(p1, p2, p3, p4) {
    var d = (p4[1] - p3[1]) * (p2[0] - p1[0]) - (p4[0] - p3[0]) * (p2[1] - p1[1]);
    if (d === 0) return null;
    var ua = ((p4[0] - p3[0]) * (p1[1] - p3[1]) - (p4[1] - p3[1]) * (p1[0] - p3[0])) / d;
    var ub = ((p2[0] - p1[0]) * (p1[1] - p3[1]) - (p2[1] - p1[1]) * (p1[0] - p3[0])) / d;
    return (ua > 0 && ua < 1 && ub >= 0 && ub <= 1) ? ua : null;
  }
  function sph(spacing) { spacing = +spacing; return spacing > 0 ? 10000 / (0.866 * spacing * spacing) : 0; }
  /**
   * Grid tanam segitiga sama sisi.
   * opt: {spacing, angle (derajat arah barisan dari Utara searah jarum jam), setback (m dari batas),
   *       exclusions: [{geom: LineString WGS84, half: lebar/2 + jarak aman (m)}], crs, max}
   * Hasil: {points:[[lng,lat]...], count}
   */
  function triGrid(poly, opt) {
    var crs = opt.crs || crsAuto(poly), P = projector(crs), U = unprojector(crs);
    var S = +opt.spacing; if (!(S >= 3 && S <= 20)) throw new Error('Jarak tanam harus 3–20 m');
    var pg = mapCoords(poly, P), b = bbox(pg), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    var R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + S;
    var ang = ((+opt.angle || 0)) * D2R, ca = Math.cos(ang), sa = Math.sin(ang);
    var edges = linesOf(pg), setback = +opt.setback || 0, dy = S * 0.866;
    var ex = (opt.exclusions || []).map(function (x) { var g = mapCoords(x.geom, P); return { lines: linesOf(g), half: +x.half || 0, bb: bbox(g) }; });
    var out = [], max = opt.max || 200000, row = 0;
    for (var v = -R; v <= R; v += dy, row++) {
      for (var u = -R + ((row % 2) ? S / 2 : 0); u <= R; u += S) {
        // u sepanjang barisan (arah angle), v tegak lurus
        var x = cx + u * sa + v * ca, y = cy + u * ca - v * sa, p = [x, y];
        if (x < b[0] || x > b[2] || y < b[1] || y > b[3] || !pointInGeom(p, pg)) continue;
        if (setback > 0 && minDist(p, edges) < setback) continue;
        var bad = false;
        for (var k = 0; k < ex.length && !bad; k++) { var e = ex[k]; if (x < e.bb[0] - e.half || x > e.bb[2] + e.half || y < e.bb[1] - e.half || y > e.bb[3] + e.half) continue; if (minDist(p, e.lines) < e.half) bad = true; }
        if (bad) continue;
        out.push(p); if (out.length > max) throw new Error('Jumlah titik melebihi batas ' + max);
      }
    }
    return { points: out.map(function (p) { var q = U(p); return [Math.round(q[0] * 1e7) / 1e7, Math.round(q[1] * 1e7) / 1e7]; }), count: out.length };
  }
  function minDist(p, lines) { var m = Infinity; for (var i = 0; i < lines.length; i++) { var l = lines[i]; for (var k = 1; k < l.length; k++) { var d = distPtSeg(p, l[k - 1], l[k]); if (d < m) m = d; } } return m; }
  /** Encode titik (polyline Google, presisi 1e7) — hemat ruang sel Sheets */
  function encodePts(pts) {
    var out = '', pl = 0, pg = 0;
    function enc(v) { v = v < 0 ? ~(v << 1) : (v << 1); var s = ''; while (v >= 0x20) { s += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>>= 5; } return s + String.fromCharCode(v + 63); }
    pts.forEach(function (p) { var la = Math.round(p[1] * 1e6), lo = Math.round(p[0] * 1e6); out += enc(la - pl) + enc(lo - pg); pl = la; pg = lo; });
    return out;
  }
  function decodePts(str) {
    var i = 0, la = 0, lo = 0, out = [];
    function dec() { var r = 0, s = 0, b; do { b = str.charCodeAt(i++) - 63; r |= (b & 0x1f) << s; s += 5; } while (b >= 0x20); return (r & 1) ? ~(r >> 1) : (r >> 1); }
    while (i < str.length) { la += dec(); lo += dec(); out.push([lo / 1e6, la / 1e6]); }
    return out;
  }
  function centroid(geom) { var b = bbox(geom); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }
  /** jarak minimum (m) dari titik WGS84 ke kumpulan geometri garis */
  function distToLines(pt, geoms, crs) {
    var P = projector(crs), p = P(pt), m = Infinity;
    geoms.forEach(function (g) { var d = minDist(p, linesOf(mapCoords(g, P))); if (d < m) m = d; });
    return m;
  }
  return {
    zoneOf: zoneOf, toUTM: toUTM, fromUTM: fromUTM, projector: projector, unprojector: unprojector,
    crsFromEpsg: crsFromEpsg, crsAuto: crsAuto, mapCoords: mapCoords, bbox: bbox, bboxHit: bboxHit,
    areaPlanar: areaPlanar, areaHa: areaHa, lengthM: lengthM, lengthPlanar: lengthPlanar, round7: round7,
    closeRings: closeRings, validatePolygon: validatePolygon, pointInGeom: pointInGeom, intersect: intersect,
    union: union, difference: difference, splitByLine: splitByLine, lengthInside: lengthInside, sph: sph,
    triGrid: triGrid, encodePts: encodePts, decodePts: decodePts, centroid: centroid, distToLines: distToLines,
    polysOf: polysOf, linesOf: linesOf
  };
}
var __GEO;
function GEO_() { if (!__GEO) __GEO = PBRGEO_factory(typeof polygonClipping !== 'undefined' ? polygonClipping : null); return __GEO; }
/** sumber pustaka untuk disuntikkan ke HTML */
function geoLibSource_() { return 'var GEO=(' + PBRGEO_factory.toString() + ')(window.polygonClipping);'; }


/* ===== 03_Auth.gs ===== */
/** ====== Autentikasi, sesi, RBAC, cakupan organisasi, audit ====== */
function hashPw_(pw, salt) {
  var key = Utilities.newBlob(salt).getBytes(), v = salt + '|' + pw;
  for (var i = 0; i < APP.PBKDF_ITER; i++) v = Utilities.base64Encode(Utilities.computeHmacSha256Signature(Utilities.newBlob(v).getBytes(), key));
  return v;
}
function sha_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function pwPolicy_(pw) {
  if (!pw || pw.length < 8) throw new Error('Kata sandi minimal 8 karakter');
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) throw new Error('Kata sandi harus berisi huruf dan angka');
}
function login_(p) {
  var uname = String(p.username || '').trim().toLowerCase(), pw = String(p.password || '');
  if (!uname || !pw) throw new Error('Isi nama pengguna dan kata sandi');
  return withLock_(function () {
    var u = rows_('Users').filter(function (r) { return String(r.username).toLowerCase() === uname; })[0];
    var fail = 'Nama pengguna atau kata sandi salah';
    if (!u || u.status !== 'ACTIVE') { Utilities.sleep(300); throw new Error(fail); }
    if (u.locked_until && new Date(u.locked_until) > new Date()) throw new Error('Akun dikunci sementara karena terlalu banyak percobaan gagal. Coba lagi setelah ' + new Date(u.locked_until).toLocaleTimeString('id-ID'));
    if (hashPw_(pw, String(u.salt)) !== String(u.pass_hash)) {
      var f = num_(u.failed) + 1, patch = { failed: f };
      if (f >= APP.LOGIN_MAX_FAIL) { patch.locked_until = new Date(Date.now() + APP.LOCK_MINUTES * 60000).toISOString(); patch.failed = 0; }
      update_('Users', u.id, patch); audit_({ username: uname, id: u.id }, 'LOGIN_FAIL', 'Users', u.id, 'percobaan ' + f);
      throw new Error(fail);
    }
    var token = (uuid_() + uuid_()).replace(/-/g, ''), th = sha_(token), exp = new Date(Date.now() + num_(setting_('session_hours', APP.SESSION_HOURS)) * 3600000).toISOString();
    sh_('Sessions').appendRow([th, u.id, now_(), exp, String(p.ua || '').substr(0, 120), '']);
    CacheService.getScriptCache().put('S:' + th, u.id + '|' + exp, 21600);
    update_('Users', u.id, { failed: 0, locked_until: '', last_login: now_() });
    audit_(u, 'LOGIN', 'Users', u.id, '');
    return { token: token, boot: boot_(byId_('Users', u.id)) };
  });
}
function session_(token) {
  if (!token) throw new Error('AUTH: Sesi tidak ada, silakan masuk');
  var th = sha_(String(token)), c = CacheService.getScriptCache(), v = c.get('S:' + th), uid, exp;
  if (v) { uid = v.split('|')[0]; exp = v.split('|')[1]; }
  else {
    var s = rows_('Sessions').filter(function (r) { return r.token_hash === th; })[0];
    if (!s || s.revoked) throw new Error('AUTH: Sesi berakhir, silakan masuk kembali');
    uid = s.user_id; exp = s.expires_at; c.put('S:' + th, uid + '|' + exp, 21600);
  }
  if (new Date(exp) < new Date()) throw new Error('AUTH: Sesi kedaluwarsa, silakan masuk kembali');
  var u = byId_('Users', uid);
  if (!u || u.status !== 'ACTIVE') throw new Error('AUTH: Akun tidak aktif');
  // pembatasan laju API per sesi
  var rk = 'R:' + th + ':' + Math.floor(Date.now() / 60000), n = num_(c.get(rk)) + 1;
  c.put(rk, String(n), 120);
  if (n > APP.RATE_PER_MIN) throw new Error('Terlalu banyak permintaan. Tunggu 1 menit.');
  u._th = th; return u;
}
function logout_(token) {
  var th = sha_(String(token || '')); CacheService.getScriptCache().remove('S:' + th);
  var s = rows_('Sessions').filter(function (r) { return r.token_hash === th; })[0];
  if (s) sh_('Sessions').getRange(s._row, 6).setValue('Y');
  return { ok: true };
}
function can_(u, perm) { var p = PERMS[u.role] || []; return p.indexOf('*') >= 0 || p.indexOf(perm) >= 0; }
function need_(u, perm) { if (!can_(u, perm)) throw new Error('Akses ditolak: peran ' + (ROLES[u.role] || u.role) + ' tidak memiliki izin ' + perm); }
/** daftar estate yang boleh diakses; null = semua */
function allowedEstates_(u) {
  if (__MEMO['ae:' + u.id] !== undefined) return __MEMO['ae:' + u.id];
  var st = u.scope_type || 'ALL', ids = String(u.scope_ids || '').split(',').map(function (x) { return x.trim(); }).filter(String), res = null;
  if (u.role !== 'SUPER_ADMIN' && st !== 'ALL') {
    var regions = st === 'COMPANY' ? rows_('Regions').filter(function (r) { return ids.indexOf(r.company_id) >= 0; }).map(function (r) { return r.id; }) : st === 'REGION' ? ids : [];
    res = {};
    rows_('Estates').forEach(function (e) { if ((st === 'ESTATE' && ids.indexOf(e.id) >= 0) || regions.indexOf(e.region_id) >= 0) res[e.id] = 1; });
  }
  __MEMO['ae:' + u.id] = res; return res;
}
function inScope_(u, estateId) { var a = allowedEstates_(u); return !a || !!a[estateId]; }
function needScope_(u, estateId) { if (!estateId) throw new Error('Estate wajib dipilih'); if (!inScope_(u, estateId)) throw new Error('Akses ditolak: estate di luar cakupan organisasi Anda'); }
function scoped_(u, list) { var a = allowedEstates_(u); return a ? list.filter(function (r) { return a[r.estate_id]; }) : list; }

function audit_(u, action, entity, id, detail) {
  try {
    sh_('Audit').appendRow([uuid_(), now_(), u ? (u.id || '') : '', u ? (u.username || '') : 'system', action, entity || '', id || '', txt_(String(detail || '').substr(0, 4000))]);
    invalidate_('Audit');
  } catch (e) { }
}
function pubUser_(u) {
  return { id: u.id, username: u.username, name: u.name, email: u.email, phone: u.phone, role: u.role, role_label: ROLES[u.role] || u.role, scope_type: u.scope_type || 'ALL', scope_ids: u.scope_ids || '', status: u.status, must_change: u.must_change === 'Y' || u.must_change === true, last_login: u.last_login, has_photo: !!u.photo };
}
function boot_(u) {
  var perms = PERMS[u.role] || [];
  return {
    user: pubUser_(u), perms: perms, roles: ROLES, chain: APPROVAL_CHAIN, statusFlow: STATUS_FLOW, slope: SLOPE_CLASSES,
    branding: branding_(), license: licenseStatus_(), org: orgTree_(u), app: { name: APP.NAME, full: APP.FULL, version: APP.VERSION, build: APP.BUILD }
  };
}
function changePassword_(u, p) {
  if (hashPw_(String(p.old || ''), String(u.salt)) !== String(u.pass_hash)) throw new Error('Kata sandi lama salah');
  pwPolicy_(p.next);
  var salt = uuid_(); update_('Users', u.id, { salt: salt, pass_hash: hashPw_(p.next, salt), must_change: '' }, u);
  audit_(u, 'PASSWORD_CHANGE', 'Users', u.id, ''); return { ok: true };
}
function setPhoto_(u, p) {
  var d = String(p.photo || '');
  if (d && !/^data:image\/(jpeg|png|webp);base64,/.test(d)) throw new Error('Format foto tidak didukung');
  if (d.length > 400000) throw new Error('Foto terlalu besar (maks ±300 KB setelah dikompres)');
  update_('Users', u.id, { photo: d }, u); audit_(u, 'PHOTO', 'Users', u.id, ''); return { ok: true };
}
function photo_(u, p) { var t = p.id ? byId_('Users', p.id) : u; return { photo: t ? getBig_(t.photo) : '' }; }
/* ---------- manajemen pengguna (admin) ---------- */
function usersList_(u) { need_(u, 'user.admin'); return rows_('Users').filter(function (r) { return r.status !== 'DELETED'; }).map(pubUser_); }
function userSave_(u, p) {
  need_(u, 'user.admin');
  if (!ROLES[p.role]) throw new Error('Peran tidak valid');
  if (p.role === 'SUPER_ADMIN' && u.role !== 'SUPER_ADMIN') throw new Error('Hanya Super Admin yang dapat membuat Super Admin');
  var uname = String(p.username || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(uname)) throw new Error('Nama pengguna 3–40 karakter: huruf kecil, angka, titik, garis bawah, minus');
  var dup = rows_('Users').filter(function (r) { return String(r.username).toLowerCase() === uname && r.id !== p.id && r.status !== 'DELETED'; });
  if (dup.length) throw new Error('Nama pengguna sudah dipakai');
  var o = { username: uname, name: p.name, email: p.email, phone: p.phone, role: p.role, scope_type: p.scope_type || 'ALL', scope_ids: p.scope_ids || '', status: p.status || 'ACTIVE' };
  return withLock_(function () {
    if (p.id) { var r = update_('Users', p.id, o, u); audit_(u, 'USER_UPDATE', 'Users', p.id, uname + ' ' + o.role); return pubUser_(r); }
    var active = rows_('Users').filter(function (r) { return r.status === 'ACTIVE'; }).length, lim = licenseLimits_();
    if (active >= lim.users) throw new Error('Batas pengguna paket ' + lim.label + ' (' + lim.users + ') tercapai. Tingkatkan lisensi.');
    pwPolicy_(p.password); o.salt = uuid_(); o.pass_hash = hashPw_(p.password, o.salt); o.must_change = 'Y';
    var n = insert_('Users', o, u); audit_(u, 'USER_CREATE', 'Users', n.id, uname + ' ' + o.role); return pubUser_(n);
  });
}
function userReset_(u, p) {
  need_(u, 'user.admin'); pwPolicy_(p.password);
  var t = byId_('Users', p.id); if (!t) throw new Error('Pengguna tidak ditemukan');
  if (t.role === 'SUPER_ADMIN' && u.role !== 'SUPER_ADMIN') throw new Error('Tidak boleh');
  var salt = uuid_(); update_('Users', p.id, { salt: salt, pass_hash: hashPw_(p.password, salt), must_change: 'Y', failed: 0, locked_until: '' }, u);
  audit_(u, 'USER_RESET', 'Users', p.id, t.username); return { ok: true };
}


/* ===== 04_Org.gs ===== */
/** ====== Organisasi: Company → Region → Estate → Afdeling (+ batas & CRS) ====== */
var ORG_KIND = {
  company: { sheet: 'Companies', parent: null },
  region: { sheet: 'Regions', parent: 'company_id' },
  estate: { sheet: 'Estates', parent: 'region_id' },
  afdeling: { sheet: 'Afdelings', parent: 'estate_id' }
};
function orgTree_(u) {
  var a = allowedEstates_(u), strip = function (r) { var o = pub_(r); o.has_geom = !!r.geom; delete o.geom; return o; };
  var est = rows_('Estates').filter(function (e) { return e.status !== 'DELETED' && (!a || a[e.id]); });
  var regIds = {}; est.forEach(function (e) { regIds[e.region_id] = 1; });
  var reg = rows_('Regions').filter(function (r) { return r.status !== 'DELETED' && (!a || regIds[r.id]); });
  var coIds = {}; reg.forEach(function (r) { coIds[r.company_id] = 1; });
  return {
    companies: rows_('Companies').filter(function (c) { return c.status !== 'DELETED' && (!a || coIds[c.id]); }).map(strip),
    regions: reg.map(strip), estates: est.map(strip),
    afdelings: rows_('Afdelings').filter(function (f) { return f.status !== 'DELETED' && (!a || a[f.estate_id]); }).map(strip)
  };
}
function crsOf_(estateId) {
  var e = byId_('Estates', estateId); if (!e) throw new Error('Estate tidak ditemukan');
  var c = GEO_().crsFromEpsg(e.epsg);
  if (!c) throw new Error('CRS proyek estate ' + e.code + ' belum terdokumentasi/tidak didukung. Isi EPSG UTM WGS84/SRGI (326xx atau 327xx) di menu Organisasi.');
  return c;
}
function orgSave_(u, p) {
  need_(u, 'org.edit');
  var K = ORG_KIND[p.kind]; if (!K) throw new Error('Jenis organisasi tidak valid');
  var code = String(p.code || '').trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(code)) throw new Error('Kode wajib, maks 20 karakter: huruf/angka/_/-');
  if (!String(p.name || '').trim()) throw new Error('Nama wajib diisi');
  if (K.parent && !p[K.parent]) throw new Error('Induk organisasi wajib dipilih');
  if (p.kind === 'estate') {
    if (!GEO_().crsFromEpsg(p.epsg)) throw new Error('EPSG CRS proyek wajib UTM (contoh 32748 untuk UTM 48S, 32750 untuk 50S)');
  }
  if (p.kind === 'afdeling') needScope_(u, p.estate_id);
  return withLock_(function () {
    var dup = rows_(K.sheet).filter(function (r) { return r.status !== 'DELETED' && String(r.code).toUpperCase() === code && r.id !== p.id && (!K.parent || r[K.parent] === p[K.parent]); });
    if (dup.length) throw new Error('Kode ' + code + ' sudah dipakai pada induk yang sama');
    var o = { code: code, name: String(p.name).trim(), notes: p.notes || '', status: p.status || 'ACTIVE' };
    if (K.parent) o[K.parent] = p[K.parent];
    if (p.kind === 'estate') ['epsg', 'crs_name', 'h_datum', 'v_datum', 'geoid', 'topo', 'area_legal_ha'].forEach(function (k) { o[k] = p[k] || ''; });
    var r;
    if (p.id) { r = update_(K.sheet, p.id, o, u); audit_(u, 'ORG_UPDATE', K.sheet, p.id, code); }
    else {
      if (p.kind === 'estate') { var lim = licenseLimits_(), n = rows_('Estates').filter(function (e) { return e.status === 'ACTIVE'; }).length; if (n >= lim.estates) throw new Error('Batas estate paket ' + lim.label + ' (' + lim.estates + ') tercapai'); }
      r = insert_(K.sheet, o, u); audit_(u, 'ORG_CREATE', K.sheet, r.id, code);
    }
    var x = pub_(r); delete x.geom; return x;
  });
}
function orgDelete_(u, p) {
  need_(u, 'org.edit'); var K = ORG_KIND[p.kind]; if (!K) throw new Error('Jenis tidak valid');
  var childMap = { company: ['Regions', 'company_id'], region: ['Estates', 'region_id'], estate: ['Afdelings', 'estate_id'], afdeling: ['Blocks', 'afdeling_id'] }[p.kind];
  var kids = rows_(childMap[0]).filter(function (r) { return r[childMap[1]] === p.id && r.status !== 'DELETED' && r.status !== 'RETIRED'; });
  if (kids.length) throw new Error('Tidak dapat dihapus: masih memiliki ' + kids.length + ' data turunan aktif');
  update_(K.sheet, p.id, { status: 'DELETED' }, u); audit_(u, 'ORG_DELETE', K.sheet, p.id, ''); return { ok: true };
}
function orgGeomSet_(u, p) {
  if (!can_(u, 'org.edit') && !can_(u, 'org.geom')) need_(u, 'org.edit');
  var K = ORG_KIND[p.kind]; if (!K) throw new Error('Jenis tidak valid');
  var r = byId_(K.sheet, p.id); if (!r) throw new Error('Data tidak ditemukan');
  var g = normPoly_(p.geom);
  update_(K.sheet, p.id, { geom: JSON.stringify(g) }, u); audit_(u, 'ORG_GEOM', K.sheet, p.id, 'batas diperbarui');
  return { ok: true, area_ha: r2_(GEO_().areaHa(g, p.kind === 'estate' || p.kind === 'afdeling' ? crsOf_(p.kind === 'estate' ? p.id : r.estate_id) : null), 3) };
}
function orgGeoms_(u, p) {
  var out = [];
  ['estate', 'afdeling'].forEach(function (k) {
    rows_(ORG_KIND[k].sheet).forEach(function (r) {
      var eid = k === 'estate' ? r.id : r.estate_id;
      if (r.status === 'DELETED' || !r.geom || (p.estate_id && eid !== p.estate_id) || !inScope_(u, eid)) return;
      out.push({ kind: k, id: r.id, code: r.code, name: r.name, estate_id: eid, geom: geomOf_(r) });
    });
  });
  return out;
}
/** normalisasi & validasi poligon WGS84 */
function normPoly_(g) {
  if (typeof g === 'string') g = JSON.parse(g);
  if (g && g.type === 'Feature') g = g.geometry;
  if (!g) throw new Error('Geometri kosong');
  g = GEO_().round7(GEO_().closeRings(g));
  var errs = GEO_().validatePolygon(g);
  if (errs.length) throw new Error('Geometri tidak valid: ' + errs.join('; '));
  return g;
}
function normLine_(g) {
  if (typeof g === 'string') g = JSON.parse(g);
  if (g && g.type === 'Feature') g = g.geometry;
  if (!g || (g.type !== 'LineString' && g.type !== 'MultiLineString')) throw new Error('Geometri harus LineString');
  var ok = true; GEO_().linesOf(g).forEach(function (l) { if (l.length < 2) ok = false; l.forEach(function (c) { if (!isFinite(c[0]) || !isFinite(c[1]) || Math.abs(c[0]) > 180 || Math.abs(c[1]) > 90) ok = false; }); });
  if (!ok) throw new Error('Garis tidak valid (minimal 2 titik, koordinat WGS84)');
  return GEO_().round7(g);
}


/* ===== 05_Blocks.gs ===== */
/** ====== Master Blok (existing aktif) + versi immutable + matriks masalah ====== */
var BLOCK_ATTRS = ['name', 'planting_year', 'variety', 'population', 'productive', 'dead', 'soil', 'topo', 'slope_class', 'production_t', 'notes'];
function blockOut_(r, geom) {
  var o = pub_(r); if (!geom) delete o.geom;
  ['gross_ha', 'effective_ha', 'sph', 'population', 'productive', 'dead', 'production_t'].forEach(function (k) { o[k] = o[k] === '' ? '' : num_(o[k]); });
  return o;
}
function blocksList_(u, p) {
  var q = String(p.q || '').toLowerCase(), st = p.status || 'ACTIVE';
  var list = scoped_(u, rows_('Blocks')).filter(function (r) {
    if (st !== 'ALL' && r.status !== st) return false;
    if (p.estate_id && r.estate_id !== p.estate_id) return false;
    if (p.afdeling_id && r.afdeling_id !== p.afdeling_id) return false;
    if (q && (String(r.code) + ' ' + String(r.name)).toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  list.sort(function (a, b) { return String(a.code).localeCompare(String(b.code)); });
  var total = list.length, page = Math.max(1, num_(p.page, 1)), size = Math.min(5000, num_(p.size, 50));
  if (!p.all) list = list.slice((page - 1) * size, page * size);
  return { total: total, page: page, size: size, rows: list.map(function (r) { return blockOut_(r, !!p.geom); }) };
}
function blockGet_(u, p) {
  var r = byId_('Blocks', p.id); if (!r) throw new Error('Blok tidak ditemukan'); needScope_(u, r.estate_id);
  return {
    block: blockOut_(r, true),
    versions: rows_('BlockVersions').filter(function (v) { return v.block_id === r.id; }).map(function (v) { var o = pub_(v); delete o.geom; return o; }).sort(function (a, b) { return b.version_no - a.version_no; }),
    issues: rows_('BlockIssues').filter(function (i) { return i.block_id === r.id && i.status !== 'DELETED'; }).map(function (i) { return pub_(i); })
  };
}
function blockVersionGeom_(u, p) { var v = byId_('BlockVersions', p.id); if (!v) throw new Error('Versi tidak ditemukan'); var b = byId_('Blocks', v.block_id); needScope_(u, b.estate_id); return { geom: geomOf_(v), attrs: json_(v.attrs, {}) }; }
/** ubah atribut operasional (bukan geometri) — dicatat sebagai versi baru */
function blockAttrs_(u, p) {
  need_(u, 'block.edit');
  var r = byId_('Blocks', p.id); if (!r) throw new Error('Blok tidak ditemukan'); needScope_(u, r.estate_id);
  if (r.status !== 'ACTIVE') throw new Error('Hanya blok aktif yang dapat diperbarui');
  if (!String(p.reason || '').trim()) throw new Error('Alasan perubahan wajib diisi');
  return withLock_(function () {
    var patch = {}; BLOCK_ATTRS.forEach(function (k) { if (p[k] !== undefined) patch[k] = p[k]; });
    if (patch.planting_year && !/^(19|20)\d\d$/.test(String(patch.planting_year))) throw new Error('Tahun tanam tidak valid');
    var eff = num_(r.effective_ha); if (patch.population !== undefined && eff > 0) patch.sph = r2_(num_(patch.population) / eff, 1);
    patch.version_no = num_(r.version_no, 1) + 1;
    var n = update_('Blocks', r.id, patch, u);
    insert_('BlockVersions', { block_id: r.id, version_no: patch.version_no, code: r.code, gross_ha: r.gross_ha, effective_ha: r.effective_ha, attrs: JSON.stringify(attrsOf_(n)), geom: r.geom, change_reason: 'Atribut: ' + p.reason }, u);
    audit_(u, 'BLOCK_ATTR', 'Blocks', r.id, r.code + ': ' + p.reason);
    return blockOut_(byId_('Blocks', r.id));
  });
}
function attrsOf_(r) { var a = {}; BLOCK_ATTRS.concat(['afdeling_id', 'parent_id', 'sph', 'source']).forEach(function (k) { a[k] = r[k]; }); return a; }
/**
 * Impor baseline blok existing (GeoJSON/SHP/KML sudah diurai klien menjadi WGS84).
 * Blok dengan kode yang sudah aktif DILEWATI — perubahan batas wajib lewat Block Redesign + approval.
 */
function blockImport_(u, p) {
  need_(u, 'block.import'); needScope_(u, p.estate_id);
  var crs = crsOf_(p.estate_id), feats = p.features || [], map = p.mapping || {};
  if (!feats.length) throw new Error('Tidak ada fitur untuk diimpor');
  if (feats.length > 3000) throw new Error('Maksimal 3.000 blok per impor (pecah per afdeling)');
  return withLock_(function () {
    var afds = rows_('Afdelings').filter(function (a) { return a.estate_id === p.estate_id && a.status !== 'DELETED'; });
    var afdByCode = {}; afds.forEach(function (a) { afdByCode[String(a.code).toUpperCase()] = a; });
    var active = {}; rows_('Blocks').forEach(function (b) { if (b.estate_id === p.estate_id && b.status === 'ACTIVE') active[String(b.code).toUpperCase()] = 1; });
    var ok = [], vers = [], skipped = [], seen = {}, totalHa = 0;
    feats.forEach(function (f, i) {
      var pr = f.properties || {}, code = String(pr[map.code || 'code'] || '').trim().toUpperCase();
      try {
        if (!code) throw new Error('kode kosong');
        if (seen[code]) throw new Error('kode duplikat dalam file');
        if (active[code]) throw new Error('kode sudah aktif di master (ubah lewat Redesign)');
        var afd = p.afdeling_id ? byId_('Afdelings', p.afdeling_id) : afdByCode[String(pr[map.afdeling || 'afdeling'] || '').trim().toUpperCase()];
        if (!afd || afd.estate_id !== p.estate_id) throw new Error('afdeling tidak ditemukan');
        var g = normPoly_(f.geometry), ha = r2_(GEO_().areaHa(g, crs), 4);
        if (ha <= 0) throw new Error('luas nol');
        var pop = num_(pr[map.population || 'population'], 0), eff = num_(pr[map.effective_ha || 'effective_ha'], 0) || ha;
        var b = {
          id: uuid_(), estate_id: p.estate_id, afdeling_id: afd.id, code: code, name: String(pr[map.name || 'name'] || ''),
          planting_year: String(pr[map.planting_year || 'planting_year'] || ''), variety: String(pr[map.variety || 'variety'] || ''),
          population: pop || '', gross_ha: ha, effective_ha: r2_(eff, 4), sph: pop && eff ? r2_(pop / eff, 1) : '',
          production_t: num_(pr[map.production_t || 'production_t'], 0) || '', source: p.source || 'IMPORT', version_no: 1, approval_status: 'BASELINE', geom: JSON.stringify(g)
        };
        seen[code] = 1; totalHa += ha; ok.push(b);
        vers.push({ block_id: b.id, version_no: 1, code: code, gross_ha: ha, effective_ha: b.effective_ha, attrs: JSON.stringify(attrsOf_(b)), geom: b.geom, change_reason: 'Impor baseline (' + (p.source || 'file') + ')' });
      } catch (e) { skipped.push({ index: i + 1, code: code, reason: e.message }); }
    });
    var lim = licenseLimits_(), cur = rows_('Blocks').filter(function (b) { return b.status === 'ACTIVE'; }).reduce(function (s, b) { return s + num_(b.gross_ha); }, 0);
    if (cur + totalHa > lim.ha) throw new Error('Total luas melebihi batas paket ' + lim.label + ' (' + lim.ha + ' ha)');
    if (!p.dryRun) { insertMany_('Blocks', ok, u); insertMany_('BlockVersions', vers, u); audit_(u, 'BLOCK_IMPORT', 'Blocks', p.estate_id, ok.length + ' blok, ' + skipped.length + ' dilewati'); }
    return { imported: ok.length, total_ha: r2_(totalHa, 2), skipped: skipped, dryRun: !!p.dryRun };
  });
}
/* ---------- matriks masalah blok existing ---------- */
function issuesList_(u, p) {
  return scoped_(u, rows_('BlockIssues')).filter(function (r) { return r.status !== 'DELETED' && (!p.estate_id || r.estate_id === p.estate_id); }).map(function (r) {
    var o = pub_(r); var b = byId_('Blocks', r.block_id); o.block_code = b ? b.code : ''; return o;
  });
}
function issueSave_(u, p) {
  need_(u, 'issue.edit'); needScope_(u, p.estate_id);
  if (!p.issue_type || !p.priority) throw new Error('Jenis masalah dan prioritas wajib diisi');
  var o = {}; ['estate_id', 'block_id', 'issue_type', 'description', 'priority', 'lat', 'lng', 'evidence', 'recommendation', 'pic', 'due_date', 'status'].forEach(function (k) { if (p[k] !== undefined) o[k] = p[k]; });
  if (o.evidence && String(o.evidence).length > 400000) throw new Error('Foto bukti terlalu besar');
  o.status = o.status || 'OPEN';
  var r = p.id ? update_('BlockIssues', p.id, o, u) : insert_('BlockIssues', o, u);
  audit_(u, p.id ? 'ISSUE_UPDATE' : 'ISSUE_CREATE', 'BlockIssues', r.id, o.issue_type); return pub_(r);
}


/* ===== 06_Redesign.gs ===== */
/** ====== Block Redesign: proyek, blok usulan, QC topologi, versi, publikasi ====== */
var CHANGE_TYPES = ['RETAIN', 'RESHAPE', 'SPLIT', 'MERGE', 'NEW', 'RETIRE'];
var SIZE_RANGE = { DATAR: [25, 40], BERGELOMBANG: [20, 30], BERBUKIT: [10, 25] };
function projGet_(u, id) { var p = byId_('Projects', id); if (!p || p.status === 'DELETED') throw new Error('Proyek redesign tidak ditemukan'); needScope_(u, p.estate_id); return p; }
function projEditable_(p) { if (!EDITABLE_STATUS[p.status]) throw new Error('Proyek berstatus ' + p.status + ' — desain terkunci. Kembalikan ke REVISED melalui approval untuk mengubah.'); }
function projectsList_(u, p) {
  return scoped_(u, rows_('Projects')).filter(function (r) { return r.status !== 'DELETED' && (!p.estate_id || r.estate_id === p.estate_id); }).map(function (r) {
    var o = pub_(r), e = byId_('Estates', r.estate_id); o.estate_code = e ? e.code : '';
    o.n_blocks = rows_('DesignBlocks').filter(function (d) { return d.project_id === r.id && d.change_type !== 'RETIRE'; }).length;
    return o;
  }).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
}
function projectSave_(u, p) {
  need_(u, 'design.edit'); needScope_(u, p.estate_id); crsOf_(p.estate_id);
  if (!String(p.name || '').trim()) throw new Error('Nama proyek wajib diisi');
  return withLock_(function () {
    var o = { estate_id: p.estate_id, name: String(p.name).trim(), design_type: p.design_type || 'KOMBINASI', afdeling_ids: Array.isArray(p.afdeling_ids) ? p.afdeling_ids.join(',') : String(p.afdeling_ids || ''), description: p.description || '' };
    if (p.id) { var cur = projGet_(u, p.id); projEditable_(cur); delete o.estate_id; var r = update_('Projects', p.id, o, u); audit_(u, 'PROJECT_UPDATE', 'Projects', p.id, o.name); return pub_(r); }
    var e = byId_('Estates', p.estate_id), yr = new Date().getFullYear(), n = rows_('Projects').filter(function (x) { return x.estate_id === p.estate_id; }).length + 1;
    o.code = 'RD-' + e.code + '-' + yr + '-' + ('0' + n).slice(-2); o.status = 'DRAFT'; o.version_no = 0; o.approval_level = 0;
    var r2 = insert_('Projects', o, u); audit_(u, 'PROJECT_CREATE', 'Projects', r2.id, o.code);
    if (p.copy_existing) copyExisting_(u, r2);
    return pub_(r2);
  });
}
function copyExisting_(u, proj) {
  var afd = String(proj.afdeling_ids || '').split(',').filter(String);
  var list = rows_('Blocks').filter(function (b) { return b.estate_id === proj.estate_id && b.status === 'ACTIVE' && (!afd.length || afd.indexOf(b.afdeling_id) >= 0); });
  insertMany_('DesignBlocks', list.map(function (b) {
    return { project_id: proj.id, estate_id: b.estate_id, afdeling_id: b.afdeling_id, code: b.code, change_type: 'RETAIN', source_ids: b.id, planting_year: b.planting_year, gross_ha: b.gross_ha, nonplant_ha: 0, manual_nonplant_ha: 0, effective_ha: b.effective_ha || b.gross_ha, sph: b.sph, est_population: b.population, geom: getBig_(b.geom), status: 'ACTIVE' };
  }), u);
  return list.length;
}
function designList_(u, p) {
  var pr = projGet_(u, p.project_id);
  return { project: pub_(pr), rows: rows_('DesignBlocks').filter(function (d) { return d.project_id === pr.id; }).map(function (d) { var o = pub_(d); o.qc = json_(d.qc, null); return o; }) };
}
function genCode_(u, p) {
  var pr = projGet_(u, p.project_id), afd = byId_('Afdelings', p.afdeling_id); if (!afd) throw new Error('Pilih afdeling');
  var est = byId_('Estates', pr.estate_id), reg = byId_('Regions', est.region_id);
  var full = setting_('code_pattern', 'FULL') === 'FULL', prefix = (full ? (reg ? reg.code + '-' : '') + est.code + '-' : '') + afd.code + '-B';
  var used = {}; rows_('Blocks').forEach(function (b) { if (b.estate_id === pr.estate_id && b.status === 'ACTIVE') used[String(b.code).toUpperCase()] = 1; });
  rows_('DesignBlocks').forEach(function (d) { if (d.project_id === pr.id) used[String(d.code).toUpperCase()] = 1; });
  for (var i = 1; i < 10000; i++) { var c = prefix + ('00' + i).slice(-3); if (!used[c]) return { code: c }; }
  throw new Error('Kode habis');
}
/** hitung luas bruto, non-tanam & efektif blok usulan dari database spasial */
function computeEff_(pr, g, manual, crs, ctx) {
  ctx = ctx || netCtx_(pr, crs);
  var G = GEO_(), gross = G.areaHa(g, crs), bb = G.bbox(g), np = 0;
  ctx.cons.forEach(function (c) { if (!G.bboxHit(bb, c.bb)) return; var x = G.intersect(g, c.g); if (x) np += G.areaHa(x, crs); });
  if (ctx.lines.length) {
    var gp = G.mapCoords(g, G.projector(crs));
    ctx.lines.forEach(function (l) { if (!G.bboxHit(bb, l.bb)) return; np += G.lengthInside(G.mapCoords(l.g, G.projector(crs)), gp) * l.w / 10000; });
  }
  np = Math.min(gross, np + num_(manual));
  return { gross: r2_(gross, 4), nonplant: r2_(np, 4), eff: r2_(Math.max(0, gross - np), 4) };
}
function netCtx_(pr, crs) {
  var G = GEO_(), cons = rows_('Conservation').filter(function (c) { return c.estate_id === pr.estate_id && c.status === 'ACTIVE' && c.geom; }).map(function (c) { var g = geomOf_(c); return { g: g, bb: G.bbox(g), r: c }; });
  var lines = [];
  rows_('Roads').concat(rows_('Drainage')).forEach(function (n) {
    if (n.project_id !== pr.id || n.status !== 'ACTIVE' || n.action === 'REMOVE' || !n.geom) return;
    var w = num_(n.width_m) + num_(n.corridor_m || 0); if (w <= 0) return;
    var g = geomOf_(n); lines.push({ g: g, bb: G.bbox(g), w: w });
  });
  return { cons: cons, lines: lines };
}
function designSave_(u, p) {
  need_(u, 'design.edit');
  var pr = projGet_(u, p.project_id); projEditable_(pr);
  var crs = crsOf_(pr.estate_id);
  return withLock_(function () {
    var cur = p.id ? byId_('DesignBlocks', p.id) : null;
    var g = p.geom ? normPoly_(p.geom) : (cur ? geomOf_(cur) : null); if (!g) throw new Error('Geometri blok wajib digambar/diimpor');
    var ct = p.change_type || (cur ? cur.change_type : 'NEW'); if (CHANGE_TYPES.indexOf(ct) < 0) throw new Error('Jenis perubahan tidak valid');
    var code = String(p.code || (cur && cur.code) || '').trim().toUpperCase(); if (!code) throw new Error('Kode blok wajib');
    var dup = rows_('DesignBlocks').filter(function (d) { return d.project_id === pr.id && String(d.code).toUpperCase() === code && d.id !== p.id; });
    if (dup.length) throw new Error('Kode ' + code + ' sudah dipakai di proyek ini');
    var reason = p.change_reason !== undefined ? p.change_reason : (cur ? cur.change_reason : '');
    if (ct !== 'RETAIN' && !String(reason || '').trim()) throw new Error('Alasan perubahan wajib diisi untuk ' + ct);
    var eff = computeEff_(pr, g, p.manual_nonplant_ha !== undefined ? p.manual_nonplant_ha : (cur ? cur.manual_nonplant_ha : 0), crs);
    var sph = num_(p.sph, cur ? num_(cur.sph) : 0) || r2_(GEO_().sph(num_(setting_('default_spacing', 9))), 1);
    var o = {
      project_id: pr.id, estate_id: pr.estate_id, afdeling_id: p.afdeling_id || (cur && cur.afdeling_id) || '', code: code, change_type: ct,
      source_ids: p.source_ids !== undefined ? [].concat(p.source_ids).join(',') : (cur ? cur.source_ids : ''), change_reason: reason || '',
      planting_year: p.planting_year !== undefined ? p.planting_year : (cur ? cur.planting_year : ''), gross_ha: eff.gross, nonplant_ha: eff.nonplant,
      manual_nonplant_ha: num_(p.manual_nonplant_ha, cur ? num_(cur.manual_nonplant_ha) : 0), effective_ha: eff.eff, sph: sph, est_population: Math.round(eff.eff * sph),
      geom: JSON.stringify(g), notes: p.notes !== undefined ? p.notes : (cur ? cur.notes : ''), qc: ''
    };
    if (ct === 'RETAIN' && cur && cur.change_type === 'RETAIN' && JSON.stringify(g) !== getBig_(cur.geom)) o.change_type = 'RESHAPE';
    if (o.change_type === 'RESHAPE' && !String(o.change_reason).trim()) throw new Error('Geometri blok RETAIN berubah → alasan perubahan (RESHAPE) wajib diisi');
    var r = cur ? update_('DesignBlocks', cur.id, o, u) : insert_('DesignBlocks', o, u);
    if (pr.status === 'DRAFT') update_('Projects', pr.id, { status: 'ANALYSIS' }, u);
    audit_(u, cur ? 'DESIGN_UPDATE' : 'DESIGN_CREATE', 'DesignBlocks', r.id, code + ' ' + o.change_type);
    var out = pub_(byId_('DesignBlocks', r.id)); return out;
  });
}
function designDelete_(u, p) {
  need_(u, 'design.edit'); var d = byId_('DesignBlocks', p.id); if (!d) throw new Error('Tidak ditemukan');
  var pr = projGet_(u, d.project_id); projEditable_(pr);
  if (d.source_ids && d.change_type === 'RETAIN') { update_('DesignBlocks', d.id, { change_type: 'RETIRE', change_reason: p.reason || 'Blok dihapus dalam desain' }, u); audit_(u, 'DESIGN_RETIRE', 'DesignBlocks', d.id, d.code); return { retired: true }; }
  hardDelete_('DesignBlocks', d.id); audit_(u, 'DESIGN_DELETE', 'DesignBlocks', d.id, d.code); return { ok: true };
}
function designSplit_(u, p) {
  need_(u, 'design.edit'); var d = byId_('DesignBlocks', p.id); if (!d) throw new Error('Tidak ditemukan');
  var pr = projGet_(u, d.project_id); projEditable_(pr); var crs = crsOf_(pr.estate_id);
  if (!String(p.reason || '').trim()) throw new Error('Alasan pemecahan wajib');
  var parts = GEO_().splitByLine(geomOf_(d), p.line, crs);
  return withLock_(function () {
    var base = String(d.code), out = [];
    parts.forEach(function (g, i) {
      g = normPoly_(g); var e = computeEff_(pr, g, 0, crs), sph = num_(d.sph) || r2_(GEO_().sph(9), 1);
      out.push(insert_('DesignBlocks', { project_id: pr.id, estate_id: pr.estate_id, afdeling_id: d.afdeling_id, code: base + (i ? 'B' : 'A'), change_type: 'SPLIT', source_ids: d.source_ids, change_reason: p.reason, planting_year: d.planting_year, gross_ha: e.gross, nonplant_ha: e.nonplant, manual_nonplant_ha: 0, effective_ha: e.eff, sph: sph, est_population: Math.round(e.eff * sph), geom: JSON.stringify(g) }, u));
    });
    hardDelete_('DesignBlocks', d.id); audit_(u, 'DESIGN_SPLIT', 'DesignBlocks', d.id, base + ' → 2');
    return out.map(function (x) { return pub_(byId_('DesignBlocks', x.id)); });
  });
}
function designMerge_(u, p) {
  need_(u, 'design.edit'); var ids = p.ids || []; if (ids.length < 2) throw new Error('Pilih minimal 2 blok untuk digabung');
  var ds = ids.map(function (id) { var d = byId_('DesignBlocks', id); if (!d) throw new Error('Blok tidak ditemukan'); return d; });
  var pr = projGet_(u, ds[0].project_id); projEditable_(pr); var crs = crsOf_(pr.estate_id);
  if (ds.some(function (d) { return d.project_id !== pr.id; })) throw new Error('Blok berbeda proyek');
  if (!String(p.reason || '').trim()) throw new Error('Alasan penggabungan wajib');
  var g = GEO_().union(ds.map(geomOf_)); g = normPoly_(g);
  if (g.type === 'MultiPolygon' && !p.allow_multi) throw new Error('Blok tidak bersinggungan — hasil gabungan terpisah secara fisik. Centang "izinkan multipart" bila memang disengaja.');
  return withLock_(function () {
    var src = []; ds.forEach(function (d) { String(d.source_ids || '').split(',').filter(String).forEach(function (s) { if (src.indexOf(s) < 0) src.push(s); }); });
    var e = computeEff_(pr, g, 0, crs), sph = num_(ds[0].sph) || r2_(GEO_().sph(9), 1);
    var n = insert_('DesignBlocks', { project_id: pr.id, estate_id: pr.estate_id, afdeling_id: p.afdeling_id || ds[0].afdeling_id, code: String(p.code || ds[0].code).toUpperCase(), change_type: 'MERGE', source_ids: src.join(','), change_reason: p.reason, planting_year: ds[0].planting_year, gross_ha: e.gross, nonplant_ha: e.nonplant, manual_nonplant_ha: 0, effective_ha: e.eff, sph: sph, est_population: Math.round(e.eff * sph), geom: JSON.stringify(g) }, u);
    ds.forEach(function (d) { hardDelete_('DesignBlocks', d.id); });
    audit_(u, 'DESIGN_MERGE', 'DesignBlocks', n.id, ds.map(function (d) { return d.code; }).join('+'));
    return pub_(byId_('DesignBlocks', n.id));
  });
}
/** QC topologi & aturan desain — dijalankan di server dari data tersimpan */
function projectQC_(u, p) {
  var pr = projGet_(u, p.project_id), crs = crsOf_(pr.estate_id), G = GEO_(), tol = num_(setting_('qc_tolerance_ha', 0.01));
  var est = byId_('Estates', pr.estate_id), rng = SIZE_RANGE[String(est.topo || '').toUpperCase()];
  var ds = rows_('DesignBlocks').filter(function (d) { return d.project_id === pr.id && d.change_type !== 'RETIRE'; });
  var items = [], geo = {}, ctx = netCtx_(pr, crs);
  function add(level, type, d, msg, g) { items.push({ level: level, type: type, id: d ? d.id : '', code: d ? d.code : '', msg: msg, geom: g || null }); }
  var codes = {}, master = {};
  rows_('Blocks').forEach(function (b) { if (b.estate_id === pr.estate_id && b.status === 'ACTIVE') master[String(b.code).toUpperCase()] = b.id; });
  ds.forEach(function (d) {
    var g = geomOf_(d); geo[d.id] = g;
    var errs = g ? G.validatePolygon(g) : ['geometri kosong'];
    errs.forEach(function (e) { add('ERROR', 'INVALID', d, e); });
    var c = String(d.code).toUpperCase();
    if (codes[c]) add('ERROR', 'DUP_CODE', d, 'Kode duplikat: ' + c); codes[c] = 1;
    var mid = master[c], src = String(d.source_ids || '').split(',');
    if (mid && src.indexOf(mid) < 0) add('ERROR', 'CODE_CONFLICT', d, 'Kode ' + c + ' dipakai blok master aktif lain (bukan sumber). Ganti kode.');
    if (d.change_type !== 'RETAIN' && !String(d.change_reason || '').trim()) add('ERROR', 'NO_REASON', d, 'Alasan perubahan belum diisi');
    if (!d.afdeling_id) add('ERROR', 'NO_AFD', d, 'Afdeling belum ditetapkan');
    var ha = num_(d.gross_ha);
    if (ha < 0.5) add('WARN', 'SLIVER', d, 'Poligon sangat kecil (' + r2_(ha, 3) + ' ha) — kemungkinan sliver');
    else if (g && !errs.length) { var per = G.lengthM(g, crs), cmp = 4 * Math.PI * ha * 10000 / (per * per); if (cmp < 0.08) add('WARN', 'SLIVER', d, 'Bentuk sangat memanjang (indeks kekompakan ' + r2_(cmp, 3) + ')'); }
    if (rng && (ha < rng[0] * 0.7 || ha > rng[1] * 1.3)) add('INFO', 'SIZE', d, 'Luas ' + r2_(ha, 2) + ' ha di luar rentang evaluasi awal ' + est.topo + ' (' + rng[0] + '–' + rng[1] + ' ha)');
    if (g && !errs.length) ctx.cons.forEach(function (cv) { if (!G.bboxHit(G.bbox(g), cv.bb)) return; var x = G.intersect(g, cv.g); if (x) { var a = G.areaHa(x, crs); if (a > tol) add('WARN', 'CONSERVATION', d, 'Bersinggungan area ' + (cv.r.ctype || 'konservasi') + ' ' + (cv.r.name || '') + ' ' + r2_(a, 3) + ' ha (dikeluarkan dari luas efektif)', x); } });
  });
  // tumpang tindih antarblok (prefilter bbox)
  var valid = ds.filter(function (d) { return geo[d.id] && !G.validatePolygon(geo[d.id]).length; }), bbs = valid.map(function (d) { return G.bbox(geo[d.id]); });
  for (var i = 0; i < valid.length; i++) for (var j = i + 1; j < valid.length; j++) {
    if (!G.bboxHit(bbs[i], bbs[j])) continue;
    var x = G.intersect(geo[valid[i].id], geo[valid[j].id]); if (!x) continue;
    var a = G.areaHa(x, crs); if (a > tol) add('ERROR', 'OVERLAP', valid[i], 'Tumpang tindih dengan ' + valid[j].code + ' seluas ' + r2_(a, 4) + ' ha', x);
  }
  // celah: batas acuan (afdeling terpilih / estate / gabungan blok sumber) dikurangi gabungan desain & konservasi
  var afdIds = String(pr.afdeling_ids || '').split(',').filter(String), refs = [];
  rows_('Afdelings').forEach(function (a) { if (a.estate_id === pr.estate_id && a.geom && a.status !== 'DELETED' && (!afdIds.length || afdIds.indexOf(a.id) >= 0)) refs.push(geomOf_(a)); });
  var refLbl = 'batas afdeling';
  if (!refs.length) {
    var srcIds = {}; ds.forEach(function (d) { String(d.source_ids || '').split(',').filter(String).forEach(function (s) { srcIds[s] = 1; }); });
    rows_('DesignBlocks').forEach(function (d) { if (d.project_id === pr.id && d.change_type === 'RETIRE') String(d.source_ids || '').split(',').forEach(function (s) { delete srcIds[s]; }); });
    Object.keys(srcIds).forEach(function (s) { var b = byId_('Blocks', s); if (b && b.geom) refs.push(geomOf_(b)); }); refLbl = 'gabungan blok existing sumber';
  }
  if (refs.length && valid.length) {
    try {
      var ref = G.union(refs), cover = G.union(valid.map(function (d) { return geo[d.id]; }).concat(ctx.cons.map(function (c) { return c.g; })));
      var gap = cover ? G.difference(ref, [cover]) : ref;
      if (gap) G.polysOf(gap).forEach(function (pp) { var gg = { type: 'Polygon', coordinates: pp }, a = G.areaHa(gg, crs); if (a > tol) add('WARN', 'GAP', null, 'Celah/area tidak tercakup ' + r2_(a, 4) + ' ha terhadap ' + refLbl, gg); });
    } catch (e) { add('INFO', 'GAP', null, 'Analisis celah dilewati: ' + e.message); }
  }
  var sum = { errors: items.filter(function (x) { return x.level === 'ERROR'; }).length, warnings: items.filter(function (x) { return x.level === 'WARN'; }).length, infos: items.filter(function (x) { return x.level === 'INFO'; }).length, checked_at: now_(), blocks: ds.length };
  withLock_(function () {
    ds.forEach(function (d) { var mine = items.filter(function (x) { return x.id === d.id; }); var q = JSON.stringify({ e: mine.filter(function (x) { return x.level === 'ERROR'; }).length, w: mine.filter(function (x) { return x.level === 'WARN'; }).length }); if (q !== d.qc) update_('DesignBlocks', d.id, { qc: q }); });
    setSetting_('qc:' + pr.id, JSON.stringify(sum));
  });
  audit_(u, 'PROJECT_QC', 'Projects', pr.id, JSON.stringify(sum));
  return { summary: sum, items: items };
}
function projectStatus_(u, p) {
  need_(u, 'design.edit'); var pr = projGet_(u, p.id);
  var allowed = STATUS_FLOW[pr.status] || [];
  if (p.to === 'SUBMITTED') return projectSubmit_(u, p);
  if (allowed.indexOf(p.to) < 0) throw new Error('Perpindahan status ' + pr.status + ' → ' + p.to + ' tidak diizinkan');
  if (p.to === 'PUBLISHED') return projectPublish_(u, p);
  update_('Projects', pr.id, { status: p.to }, u); audit_(u, 'PROJECT_STATUS', 'Projects', pr.id, pr.status + ' → ' + p.to + (p.note ? ': ' + p.note : ''));
  return pub_(byId_('Projects', pr.id));
}
function snapshot_(pr) {
  var pick = function (sheet) { return rows_(sheet).filter(function (r) { return r.project_id === pr.id && r.status !== 'DELETED'; }).map(function (r) { var o = pub_(r, true); delete o.points; return o; }); };
  return { project: pub_(pr), blocks: pick('DesignBlocks'), roads: pick('Roads'), drainage: pick('Drainage'), features: pick('Features'), planting: rows_('Planting').filter(function (r) { return r.project_id === pr.id; }).map(function (r) { var o = pub_(r); delete o.points; return o; }) };
}
function projectSubmit_(u, p) {
  need_(u, 'design.submit'); var pr = projGet_(u, p.id);
  if ((STATUS_FLOW[pr.status] || []).indexOf('SUBMITTED') < 0) throw new Error('Status ' + pr.status + ' belum dapat diajukan (minimal PROPOSED)');
  var qc = projectQC_(u, { project_id: pr.id });
  if (qc.summary.errors) throw new Error('QC menemukan ' + qc.summary.errors + ' kesalahan. Perbaiki dulu sebelum mengajukan.');
  if (!qc.summary.blocks) throw new Error('Belum ada blok usulan');
  return withLock_(function () {
    var v = num_(pr.version_no) + 1, snap = snapshot_(pr), cmp = compareCore_(pr);
    insert_('DesignVersions', { project_id: pr.id, version_no: v, snapshot: JSON.stringify(snap), summary: JSON.stringify({ qc: qc.summary, compare: cmp.summary }), note: p.note || '' }, u);
    var lv = activeChain_()[0].level;
    update_('Projects', pr.id, { status: 'SUBMITTED', version_no: v, approval_level: lv, locked: 'Y' }, u);
    audit_(u, 'PROJECT_SUBMIT', 'Projects', pr.id, 'versi ' + v);
    return pub_(byId_('Projects', pr.id));
  });
}
function versionsList_(u, p) { var pr = projGet_(u, p.project_id); return rows_('DesignVersions').filter(function (v) { return v.project_id === pr.id; }).map(function (v) { var o = pub_(v); o.summary = json_(v.summary, {}); delete o.snapshot; return o; }).sort(function (a, b) { return b.version_no - a.version_no; }); }
function versionCompare_(u, p) {
  var pr = projGet_(u, p.project_id), vs = rows_('DesignVersions').filter(function (v) { return v.project_id === pr.id; });
  function snap(no) { if (no === 'current') return snapshot_(pr); var v = vs.filter(function (x) { return String(x.version_no) === String(no); })[0]; if (!v) throw new Error('Versi ' + no + ' tidak ada'); return json_(v.snapshot, {}); }
  var A = snap(p.a), B = snap(p.b), ma = {}, mb = {}, rows = [];
  (A.blocks || []).forEach(function (x) { ma[x.code] = x; }); (B.blocks || []).forEach(function (x) { mb[x.code] = x; });
  Object.keys(ma).concat(Object.keys(mb).filter(function (k) { return !ma[k]; })).sort().forEach(function (k) {
    var a = ma[k], b = mb[k], st = !a ? 'BARU' : !b ? 'DIHAPUS' : (JSON.stringify(a.geom) !== JSON.stringify(b.geom) ? 'GEOMETRI BERUBAH' : (a.change_type !== b.change_type || num_(a.effective_ha) !== num_(b.effective_ha) ? 'ATRIBUT BERUBAH' : 'SAMA'));
    rows.push({ code: k, state: st, a_ha: a ? num_(a.gross_ha) : '', b_ha: b ? num_(b.gross_ha) : '', a_type: a ? a.change_type : '', b_type: b ? b.change_type : '' });
  });
  return { rows: rows };
}
/** publikasi: hanya setelah APPROVED — master blok diperbarui dengan versi immutable */
function projectPublish_(u, p) {
  need_(u, 'design.publish'); var pr = projGet_(u, p.id);
  if (pr.status !== 'APPROVED') throw new Error('Hanya desain berstatus APPROVED yang dapat dipublikasikan');
  var crs = crsOf_(pr.estate_id);
  return withLock_(function () {
    var ds = rows_('DesignBlocks').filter(function (d) { return d.project_id === pr.id; }), stat = { retained: 0, reshaped: 0, created: 0, retired: 0 };
    var reason = function (d) { return 'Redesign ' + pr.code + ' v' + pr.version_no + ' (' + d.change_type + '): ' + (d.change_reason || '-'); };
    var newBlocks = [], newVers = [], retire = {};
    ds.forEach(function (d) {
      var src = String(d.source_ids || '').split(',').filter(String);
      if (d.change_type === 'RETAIN') { stat.retained++; return; }
      if (d.change_type === 'RETIRE') { src.forEach(function (s) { retire[s] = reason(d); }); return; }
      if (d.change_type === 'RESHAPE' && src.length === 1) {
        var b = byId_('Blocks', src[0]); if (!b) throw new Error('Blok sumber ' + d.code + ' tidak ada');
        var vno = num_(b.version_no, 1) + 1, patch = { code: d.code, afdeling_id: d.afdeling_id, gross_ha: d.gross_ha, effective_ha: d.effective_ha, sph: d.sph, geom: getBig_(d.geom), version_no: vno, approval_status: 'APPROVED', source: 'REDESIGN' };
        var nb = update_('Blocks', b.id, patch, u);
        newVers.push({ block_id: b.id, version_no: vno, code: d.code, gross_ha: d.gross_ha, effective_ha: d.effective_ha, attrs: JSON.stringify(attrsOf_(nb)), geom: getBig_(d.geom), change_reason: reason(d), design_id: d.id, project_id: pr.id });
        stat.reshaped++; return;
      }
      src.forEach(function (s) { retire[s] = reason(d); });
      var nbk = { id: uuid_(), estate_id: pr.estate_id, afdeling_id: d.afdeling_id, code: d.code, parent_id: src.length === 1 ? src[0] : '', planting_year: d.planting_year, gross_ha: d.gross_ha, effective_ha: d.effective_ha, sph: d.sph, population: d.est_population, source: 'REDESIGN', version_no: 1, approval_status: 'APPROVED', geom: getBig_(d.geom), notes: 'Dari ' + pr.code };
      newBlocks.push(nbk);
      newVers.push({ block_id: nbk.id, version_no: 1, code: d.code, gross_ha: d.gross_ha, effective_ha: d.effective_ha, attrs: JSON.stringify(attrsOf_(nbk)), geom: nbk.geom, change_reason: reason(d), design_id: d.id, project_id: pr.id });
      stat.created++;
    });
    Object.keys(retire).forEach(function (id) {
      var b = byId_('Blocks', id); if (!b || b.status !== 'ACTIVE') return;
      var vno = num_(b.version_no, 1) + 1; update_('Blocks', id, { status: 'RETIRED', version_no: vno }, u);
      newVers.push({ block_id: id, version_no: vno, code: b.code, gross_ha: b.gross_ha, effective_ha: b.effective_ha, attrs: JSON.stringify(attrsOf_(b)), geom: getBig_(b.geom), change_reason: 'DIPENSIUNKAN — ' + retire[id], project_id: pr.id });
      stat.retired++;
    });
    insertMany_('Blocks', newBlocks, u); insertMany_('BlockVersions', newVers, u);
    ['Roads', 'Drainage'].forEach(function (sheet) {
      var prop = rows_(sheet).filter(function (n) { return n.project_id === pr.id && n.status === 'ACTIVE'; }); if (!prop.length) return;
      rows_(sheet).filter(function (n) { return n.estate_id === pr.estate_id && n.scenario === 'EXISTING' && n.status === 'ACTIVE'; }).forEach(function (n) { update_(sheet, n.id, { status: 'ARCHIVED', notes: (n.notes ? n.notes + ' | ' : '') + 'Digantikan ' + pr.code }, u); });
      insertMany_(sheet, prop.filter(function (n) { return n.action !== 'REMOVE'; }).map(function (n) { var o = pub_(n, true); delete o._row; o.id = uuid_(); o.project_id = ''; o.scenario = 'EXISTING'; o.geom = JSON.stringify(o.geom); o.notes = 'Hasil ' + pr.code; delete o.created_at; return o; }), u);
    });
    update_('Projects', pr.id, { status: 'PUBLISHED' }, u);
    audit_(u, 'PROJECT_PUBLISH', 'Projects', pr.id, JSON.stringify(stat));
    return { project: pub_(byId_('Projects', pr.id)), stat: stat };
  });
}


/* ===== 07_Network.gs ===== */
/** ====== Jalan, drainase, konservasi, fitur lain (sungai, TPH, infrastruktur, kontur, kelas lereng) ====== */
var NET = {
  Roads: { perm: 'network.edit', geom: 'line', fields: ['name', 'road_class', 'action', 'condition', 'surface', 'width_m', 'elev_start', 'elev_end', 'notes'], classes: ['MAIN', 'COLLECTION', 'PRODUCTION', 'FIELD', 'HARVEST_PATH'] },
  Drainage: { perm: 'network.edit', geom: 'line', fields: ['name', 'drain_class', 'action', 'condition', 'width_m', 'depth_m', 'elev_up', 'elev_down', 'outlet_elev', 'flow_dir', 'design_q', 'q_validated', 'soil', 'notes'], classes: ['MAIN', 'SECONDARY', 'COLLECTION', 'FIELD', 'SIDE'] },
  Conservation: { perm: 'network.edit', geom: 'poly', fields: ['ctype', 'name', 'legal_ref', 'notes'] },
  Features: { perm: 'network.edit', geom: 'any', fields: ['layer', 'name', 'attrs', 'notes'], layers: ['RIVER', 'TPH', 'INFRA', 'CONTOUR', 'SLOPE_CLASS', 'WATERLOG', 'OUTLET', 'CULVERT', 'PLANTING_AREA', 'NONPLANT'] }
};
function netList_(u, p) {
  var C = NET[p.sheet]; if (!C) throw new Error('Layer tidak dikenal');
  return scoped_(u, rows_(p.sheet)).filter(function (r) {
    if (r.status === 'DELETED' || (!p.include_archived && r.status === 'ARCHIVED')) return false;
    if (p.estate_id && r.estate_id !== p.estate_id) return false;
    if (p.scenario && r.scenario && r.scenario !== p.scenario) return false;
    if (p.project_id !== undefined && p.sheet !== 'Conservation' && String(r.project_id || '') !== String(p.project_id || '')) return false;
    if (p.layer && r.layer !== p.layer) return false;
    return true;
  }).map(function (r) { var o = pub_(r); if (!p.geom) delete o.geom; return o; });
}
function netSave_(u, p) {
  var C = NET[p.sheet]; if (!C) throw new Error('Layer tidak dikenal'); need_(u, C.perm); needScope_(u, p.estate_id);
  var crs = crsOf_(p.estate_id), cur = p.id ? byId_(p.sheet, p.id) : null;
  if (cur && cur.estate_id !== p.estate_id) throw new Error('Estate tidak boleh diubah');
  var proj = p.project_id || (cur && cur.project_id) || '';
  if (proj) { var pr = projGet_(u, proj); projEditable_(pr); if (pr.estate_id !== p.estate_id) throw new Error('Proyek berbeda estate'); }
  var gIn = p.geom || (cur ? geomOf_(cur) : null); if (!gIn) throw new Error('Geometri wajib digambar/diimpor');
  var g = C.geom === 'line' ? normLine_(gIn) : C.geom === 'poly' ? normPoly_(gIn) : normAny_(gIn);
  var o = { estate_id: p.estate_id, geom: JSON.stringify(g) };
  C.fields.forEach(function (k) { if (p[k] !== undefined) o[k] = k === 'attrs' && typeof p[k] === 'object' ? JSON.stringify(p[k]) : p[k]; });
  if (p.sheet === 'Roads' || p.sheet === 'Drainage' || p.sheet === 'Features') { o.project_id = proj; o.scenario = proj ? 'PROPOSED' : 'EXISTING'; }
  if (p.sheet === 'Roads') {
    if (C.classes.indexOf(o.road_class || (cur && cur.road_class)) < 0) throw new Error('Kelas jalan wajib: ' + C.classes.join('/'));
    o.length_m = r2_(GEO_().lengthM(g, crs), 2);
    var es = num_(p.elev_start, NaN), ee = num_(p.elev_end, NaN); o.slope_pct = isFinite(es) && isFinite(ee) && o.length_m > 0 ? r2_(Math.abs(ee - es) / o.length_m * 100, 2) : '';
  }
  if (p.sheet === 'Drainage') {
    if (C.classes.indexOf(o.drain_class || (cur && cur.drain_class)) < 0) throw new Error('Kelas drainase wajib: ' + C.classes.join('/'));
    o.length_m = r2_(GEO_().lengthM(g, crs), 2);
    var eu = num_(p.elev_up, NaN), ed = num_(p.elev_down, NaN); o.long_slope_pct = isFinite(eu) && isFinite(ed) && o.length_m > 0 ? r2_((eu - ed) / o.length_m * 100, 3) : '';
    if (o.q_validated === 'Y' && !(num_(p.design_q) > 0)) throw new Error('Debit rencana tervalidasi wajib > 0');
  }
  if (p.sheet === 'Conservation') o.area_ha = r2_(GEO_().areaHa(g, crs), 4);
  return withLock_(function () {
    var r = cur ? update_(p.sheet, cur.id, o, u) : insert_(p.sheet, o, u);
    audit_(u, (cur ? 'UPDATE_' : 'CREATE_') + p.sheet.toUpperCase(), p.sheet, r.id, o.name || o.layer || ''); return pub_(byId_(p.sheet, r.id));
  });
}
function normAny_(g) {
  if (typeof g === 'string') g = JSON.parse(g); if (g && g.type === 'Feature') g = g.geometry;
  if (!g) throw new Error('Geometri kosong');
  if (g.type === 'Point') { if (!isFinite(g.coordinates[0]) || Math.abs(g.coordinates[1]) > 90) throw new Error('Titik tidak valid'); return GEO_().round7(g); }
  if (g.type === 'LineString' || g.type === 'MultiLineString') return normLine_(g);
  return normPoly_(g);
}
function netDelete_(u, p) {
  var C = NET[p.sheet]; if (!C) throw new Error('Layer tidak dikenal'); need_(u, C.perm);
  var r = byId_(p.sheet, p.id); if (!r) throw new Error('Tidak ditemukan'); needScope_(u, r.estate_id);
  if (r.project_id) projEditable_(projGet_(u, r.project_id));
  update_(p.sheet, r.id, { status: 'DELETED' }, u); audit_(u, 'DELETE_' + p.sheet.toUpperCase(), p.sheet, r.id, r.name || ''); return { ok: true };
}
/** salin jaringan existing ke skenario usulan proyek (sebagai titik awal desain) */
function netCopyToProject_(u, p) {
  need_(u, 'network.edit'); var pr = projGet_(u, p.project_id); projEditable_(pr);
  return withLock_(function () {
    var n = 0; ['Roads', 'Drainage'].forEach(function (sheet) {
      if (rows_(sheet).some(function (r) { return r.project_id === pr.id && r.status === 'ACTIVE'; })) return;
      var list = rows_(sheet).filter(function (r) { return r.estate_id === pr.estate_id && r.scenario === 'EXISTING' && r.status === 'ACTIVE'; }).map(function (r) { var o = pub_(r, true); delete o.id; delete o.created_at; o.project_id = pr.id; o.scenario = 'PROPOSED'; o.action = 'RETAIN'; o.geom = JSON.stringify(o.geom); return o; });
      insertMany_(sheet, list, u); n += list.length;
    });
    audit_(u, 'NET_COPY', 'Projects', pr.id, n + ' ruas'); return { copied: n };
  });
}
/** analisis akses: jarak pusat blok ke jalan terdekat */
function accessAnalysis_(u, p) {
  var pr = p.project_id ? projGet_(u, p.project_id) : null, eid = pr ? pr.estate_id : p.estate_id; needScope_(u, eid);
  var crs = crsOf_(eid), G = GEO_(), maxD = num_(p.max_m, 300);
  var roads = rows_('Roads').filter(function (r) { return r.estate_id === eid && r.status === 'ACTIVE' && r.action !== 'REMOVE' && (pr ? r.project_id === pr.id : r.scenario === 'EXISTING'); }).map(geomOf_);
  var blocks = pr ? rows_('DesignBlocks').filter(function (d) { return d.project_id === pr.id && d.change_type !== 'RETIRE'; }) : rows_('Blocks').filter(function (b) { return b.estate_id === eid && b.status === 'ACTIVE'; });
  var out = blocks.map(function (b) {
    var g = geomOf_(b); if (!g) return null;
    var c = G.centroid(g), d = roads.length ? G.distToLines(c, roads, crs) : Infinity;
    // jarak batas blok ke jalan (akses langsung)
    var edge = Infinity; if (roads.length) G.linesOf(g).forEach(function (ring) { for (var i = 0; i < ring.length; i += Math.max(1, Math.floor(ring.length / 40))) { var dd = G.distToLines(ring[i], roads, crs); if (dd < edge) edge = dd; } });
    return { id: b.id, code: b.code, center_to_road_m: isFinite(d) ? r2_(d, 1) : null, edge_to_road_m: isFinite(edge) ? r2_(edge, 1) : null, ok: isFinite(edge) && edge <= maxD };
  }).filter(Boolean);
  return { roads: roads.length, max_m: maxD, rows: out, poor: out.filter(function (x) { return !x.ok; }).length };
}
/** cek kapasitas saluran INDIKATIF (Manning) — hanya bila debit rencana sudah tervalidasi */
function drainCheck_(u, p) {
  var r = byId_('Drainage', p.id); if (!r) throw new Error('Saluran tidak ditemukan'); needScope_(u, r.estate_id);
  if (r.q_validated !== 'Y') throw new Error('Debit rencana belum tervalidasi oleh analisis hidrologi. Dimensi hidraulik final tidak dihitung.');
  var b = num_(r.width_m), h = num_(r.depth_m), S = num_(r.long_slope_pct) / 100, nM = num_(p.manning_n, 0.03), z = num_(p.side_slope, 1);
  if (!(b > 0 && h > 0 && S > 0)) throw new Error('Lebar, kedalaman dan kemiringan memanjang wajib > 0');
  var A = (b + z * h) * h, P = b + 2 * h * Math.sqrt(1 + z * z), R = A / P, V = (1 / nM) * Math.pow(R, 2 / 3) * Math.sqrt(S), Q = V * A;
  return { indicative: true, area_m2: r2_(A, 3), velocity_ms: r2_(V, 3), capacity_m3s: r2_(Q, 3), design_q: num_(r.design_q), ratio: r2_(Q / num_(r.design_q), 2), note: 'Perhitungan indikatif penampang trapesium (Manning). Bukan desain final — wajib diverifikasi Civil/Drainage Engineer, termasuk risiko erosi (V maks) dan kapasitas outlet.' };
}


/* ===== 08_Field.gs ===== */
/** ====== Desain pola tanam, manajemen survei, katalog raster ====== */
function plantingGenerate_(u, p) {
  need_(u, 'planting.edit');
  var d = byId_('DesignBlocks', p.design_block_id); if (!d) throw new Error('Blok usulan tidak ditemukan');
  var pr = projGet_(u, d.project_id); if (p.save) projEditable_(pr);
  var crs = crsOf_(pr.estate_id), G = GEO_(), g = geomOf_(d);
  var spacing = num_(p.spacing_m, 9), ang = num_(p.row_angle, 0), sb = num_(p.setback_m, 2), rb = num_(p.road_buffer_m, 3), db = num_(p.drain_buffer_m, 2);
  var cons = rows_('Conservation').filter(function (c) { return c.estate_id === pr.estate_id && c.status === 'ACTIVE' && c.geom; }).map(geomOf_).filter(function (c) { return G.bboxHit(G.bbox(c), G.bbox(g)); });
  rows_('Features').forEach(function (f) { if (f.estate_id === pr.estate_id && f.status === 'ACTIVE' && f.layer === 'NONPLANT' && f.geom && (!f.project_id || f.project_id === pr.id)) { var fg = geomOf_(f); if (fg.type.indexOf('Polygon') >= 0) cons.push(fg); } });
  var area = cons.length ? G.difference(g, cons) : g; if (!area) throw new Error('Seluruh blok merupakan area non-tanam');
  var ex = [];
  ['Roads', 'Drainage'].forEach(function (s) { rows_(s).forEach(function (n) { if (n.project_id === pr.id && n.status === 'ACTIVE' && n.action !== 'REMOVE' && n.geom) ex.push({ geom: geomOf_(n), half: num_(n.width_m) / 2 + (s === 'Roads' ? rb : db) }); }); });
  var res = G.triGrid(area, { spacing: spacing, angle: ang, setback: sb, exclusions: ex, crs: crs, max: 150000 });
  var eff = num_(d.effective_ha), theory = r2_(G.sph(spacing), 1), actual = eff > 0 ? r2_(res.count / eff, 1) : 0;
  var out = { design_block_id: d.id, code: d.code, spacing_m: spacing, row_angle: ang, sph_theory: theory, effective_ha: eff, point_count: res.count, sph_actual: actual, theory_population: Math.round(eff * theory) };
  if (p.save) {
    withLock_(function () {
      rows_('Planting').filter(function (r) { return r.design_block_id === d.id; }).forEach(function (r) { hardDelete_('Planting', r.id); });
      var row = insert_('Planting', { project_id: pr.id, design_block_id: d.id, estate_id: pr.estate_id, block_code: d.code, spacing_m: spacing, row_angle: ang, setback_m: sb, road_buffer_m: rb, drain_buffer_m: db, sph_theory: theory, effective_ha: eff, point_count: res.count, sph_actual: actual, points: G.encodePts(res.points) }, u);
      update_('DesignBlocks', d.id, { sph: actual, est_population: res.count }, u);
      audit_(u, 'PLANTING_SAVE', 'Planting', row.id, d.code + ': ' + res.count + ' titik'); out.id = row.id;
    });
  }
  if (res.count <= 25000) out.points = res.points;
  return out;
}
function plantingList_(u, p) { var pr = projGet_(u, p.project_id); return rows_('Planting').filter(function (r) { return r.project_id === pr.id; }).map(function (r) { var o = pub_(r); delete o.points; return o; }); }
function plantingPoints_(u, p) {
  var r = rows_('Planting').filter(function (x) { return x.design_block_id === p.design_block_id; })[0]; if (!r) return { points: [] };
  needScope_(u, r.estate_id); var pts = GEO_().decodePts(getBig_(r.points));
  // ID titik permanen & deterministik: <id rencana>-<urutan>
  return { id: r.id, points: pts, id_prefix: r.id };
}
/* ---------- Survei ---------- */
var PT_TYPES = ['BM', 'GCP', 'ICP', 'GNSS', 'BOUNDARY', 'ROAD', 'DRAIN', 'RIVER', 'OUTLET', 'CULVERT', 'TPH', 'WATERLOG', 'GROUND', 'OTHER'];
var FIX_TYPES = ['FIX', 'FLOAT', 'SINGLE', 'DGPS', 'STATIC', 'TS'];
function surveyProjects_(u, p) { return scoped_(u, rows_('SurveyProjects')).filter(function (r) { return r.status !== 'DELETED' && (!p.estate_id || r.estate_id === p.estate_id); }).map(function (r) { var o = pub_(r); o.n_points = rows_('SurveyPoints').filter(function (x) { return x.survey_id === r.id && x.status !== 'DELETED'; }).length; return o; }); }
function surveyProjectSave_(u, p) {
  need_(u, 'survey.edit'); needScope_(u, p.estate_id); crsOf_(p.estate_id);
  if (!String(p.name || '').trim()) throw new Error('Nama survei wajib');
  var o = {}; ['estate_id', 'name', 'zone', 'team', 'start_date', 'end_date', 'equipment', 'notes', 'status'].forEach(function (k) { if (p[k] !== undefined) o[k] = p[k]; });
  if (!p.id) { var e = byId_('Estates', p.estate_id); o.code = 'SV-' + e.code + '-' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyMMdd') + '-' + Math.floor(Math.random() * 900 + 100); }
  var r = p.id ? update_('SurveyProjects', p.id, o, u) : insert_('SurveyProjects', o, u); audit_(u, p.id ? 'SURVEY_UPDATE' : 'SURVEY_CREATE', 'SurveyProjects', r.id, o.name || ''); return pub_(r);
}
function surveyPoints_(u, p) {
  return scoped_(u, rows_('SurveyPoints')).filter(function (r) { return r.status !== 'DELETED' && (!p.survey_id || r.survey_id === p.survey_id) && (!p.estate_id || r.estate_id === p.estate_id) && (!p.ptype || r.ptype === p.ptype); }).map(function (r) { var o = pub_(r); o.has_photo = !!r.photo; delete o.photo; return o; });
}
function normPoint_(r, crs) {
  var G = GEO_(), o = {};
  ['point_id', 'ptype', 'object_type', 'block_code', 'x', 'y', 'z', 'lng', 'lat', 'acc_h', 'acc_v', 'fix_status', 'method', 'pdop', 'sats', 'ant_h', 'ref_x', 'ref_y', 'ref_z', 'surveyor', 'survey_date', 'remarks'].forEach(function (k) { if (r[k] !== undefined && r[k] !== null) o[k] = typeof r[k] === 'string' ? r[k].trim() : r[k]; });
  o.ptype = String(o.ptype || 'GNSS').toUpperCase(); if (PT_TYPES.indexOf(o.ptype) < 0) throw new Error('jenis titik tidak dikenal ' + o.ptype);
  o.fix_status = String(o.fix_status || '').toUpperCase(); if (o.fix_status && FIX_TYPES.indexOf(o.fix_status) < 0) throw new Error('fix_status harus ' + FIX_TYPES.join('/'));
  if (!String(o.point_id || '')) throw new Error('point_id kosong');
  var x = num_(o.x, NaN), y = num_(o.y, NaN), lo = num_(o.lng, NaN), la = num_(o.lat, NaN);
  if (isFinite(x) && isFinite(y)) {
    if (x < 100000 || x > 900000 || y < 0 || y > 10000000) throw new Error('koordinat X/Y di luar rentang UTM — cek CRS');
    var ll = G.fromUTM(x, y, crs.zone, crs.south); o.lng = r2_(ll[0], 8); o.lat = r2_(ll[1], 8);
  } else if (isFinite(lo) && isFinite(la) && Math.abs(la) <= 90 && Math.abs(lo) <= 180) { var xy = G.toUTM(lo, la, crs.zone, crs.south); o.x = r2_(xy[0], 3); o.y = r2_(xy[1], 3); }
  else throw new Error('koordinat kosong/tidak valid');
  o.crs = 'EPSG:' + crs.epsg; return o;
}
function surveyImport_(u, p) {
  need_(u, 'survey.edit'); var sp = byId_('SurveyProjects', p.survey_id); if (!sp) throw new Error('Proyek survei tidak ditemukan'); needScope_(u, sp.estate_id);
  var crs = crsOf_(sp.estate_id), rows = p.rows || []; if (rows.length > 5000) throw new Error('Maks 5.000 titik per impor');
  return withLock_(function () {
    var exist = {}; rows_('SurveyPoints').forEach(function (r) { if (r.survey_id === sp.id && r.status !== 'DELETED') exist[String(r.point_id)] = 1; });
    var ok = [], skip = [];
    rows.forEach(function (r, i) { try { var o = normPoint_(r, crs); if (exist[String(o.point_id)]) throw new Error('point_id sudah ada'); exist[String(o.point_id)] = 1; o.survey_id = sp.id; o.estate_id = sp.estate_id; ok.push(o); } catch (e) { skip.push({ row: i + 1, point_id: r.point_id, reason: e.message }); } });
    if (!p.dryRun) { insertMany_('SurveyPoints', ok, u); audit_(u, 'SURVEY_IMPORT', 'SurveyProjects', sp.id, ok.length + ' titik'); }
    return { imported: ok.length, skipped: skip, dryRun: !!p.dryRun };
  });
}
function surveyPointSave_(u, p) {
  need_(u, 'survey.edit'); var sp = byId_('SurveyProjects', p.survey_id); if (!sp) throw new Error('Proyek survei tidak ditemukan'); needScope_(u, sp.estate_id);
  var o = normPoint_(p, crsOf_(sp.estate_id)); o.survey_id = sp.id; o.estate_id = sp.estate_id;
  var dup = rows_('SurveyPoints').filter(function (r) { return r.survey_id === sp.id && String(r.point_id) === String(o.point_id) && r.id !== p.id && r.status !== 'DELETED'; });
  if (dup.length) throw new Error('point_id sudah ada di survei ini');
  if (p.photo !== undefined) { if (p.photo && !/^data:image\//.test(p.photo)) throw new Error('Foto tidak valid'); if (String(p.photo).length > 400000) throw new Error('Foto terlalu besar'); o.photo = p.photo; }
  var r = p.id ? update_('SurveyPoints', p.id, o, u) : insert_('SurveyPoints', o, u); audit_(u, 'POINT_SAVE', 'SurveyPoints', r.id, o.point_id); var x = pub_(r); delete x.photo; return x;
}
function pointPhoto_(u, p) { var r = byId_('SurveyPoints', p.id); if (!r) throw new Error('Tidak ditemukan'); needScope_(u, r.estate_id); return { photo: getBig_(r.photo) }; }
/** QC GNSS + RMSE ICP (titik pemeriksaan independen) */
function surveyQC_(u, p) {
  var pts = surveyPoints_(u, p), th = num_(setting_('tol_h_m', 0.10)), tv = num_(setting_('tol_v_m', 0.10)), out = [];
  var gcp = {}; pts.forEach(function (x) { if (x.ptype === 'GCP') gcp[String(x.point_id)] = 1; });
  var sH = 0, sV = 0, nH = 0, nV = 0, maxH = 0, maxV = 0, icps = [];
  pts.forEach(function (x) {
    var f = [];
    if (x.fix_status && x.fix_status !== 'FIX' && x.fix_status !== 'STATIC' && x.fix_status !== 'TS') f.push('Status ' + x.fix_status + ' — bukan solusi FIX');
    if (x.acc_h !== '' && num_(x.acc_h) > th) f.push('Ketelitian H ' + x.acc_h + ' m > ' + th);
    if (x.acc_v !== '' && num_(x.acc_v) > tv) f.push('Ketelitian V ' + x.acc_v + ' m > ' + tv);
    if (x.pdop !== '' && num_(x.pdop) > 4) f.push('PDOP ' + x.pdop + ' > 4');
    if (x.sats !== '' && num_(x.sats) < 8) f.push('Satelit ' + x.sats + ' < 8');
    if (x.ant_h === '' && (x.ptype === 'BM' || x.ptype === 'GCP' || x.ptype === 'ICP')) f.push('Tinggi antena belum dicatat');
    if (x.ptype === 'ICP' && gcp[String(x.point_id)]) f.push('ICP memakai ID yang sama dengan GCP — ICP tidak boleh ikut mengikat pemrosesan');
    if (x.ptype === 'ICP' && x.ref_x !== '' && x.ref_y !== '') {
      var dx = num_(x.ref_x) - num_(x.x), dy = num_(x.ref_y) - num_(x.y), dh = Math.hypot(dx, dy); sH += dh * dh; nH++; maxH = Math.max(maxH, dh);
      var it = { point_id: x.point_id, dx: r2_(dx, 3), dy: r2_(dy, 3), dh: r2_(dh, 3) };
      if (x.ref_z !== '' && x.z !== '') { var dz = num_(x.ref_z) - num_(x.z); sV += dz * dz; nV++; maxV = Math.max(maxV, Math.abs(dz)); it.dz = r2_(dz, 3); }
      icps.push(it);
    }
    out.push({ id: x.id, point_id: x.point_id, ptype: x.ptype, flags: f, ok: !f.length });
  });
  return {
    total: pts.length, bad: out.filter(function (x) { return !x.ok; }).length, rows: out, icp: icps,
    rmse_h: nH ? r2_(Math.sqrt(sH / nH), 3) : null, rmse_v: nV ? r2_(Math.sqrt(sV / nV), 3) : null, max_h: r2_(maxH, 3), max_v: r2_(maxV, 3), n_icp_h: nH, n_icp_v: nV,
    note: 'RMSE dihitung dari ICP (titik pemeriksaan independen), bukan dari GCP yang dipakai pemrosesan.'
  };
}
/* ---------- Katalog raster (COG / tile) ---------- */
var RASTER_TYPES = ['ORTHO', 'DSM', 'DTM', 'DEM', 'HILLSHADE', 'SLOPE', 'CONTOUR'];
function rastersList_(u, p) { return scoped_(u, rows_('Rasters')).filter(function (r) { return r.status !== 'DELETED' && (!p.estate_id || r.estate_id === p.estate_id); }).map(function (r) { return pub_(r); }); }
function rasterSave_(u, p) {
  need_(u, 'raster.edit'); needScope_(u, p.estate_id);
  if (RASTER_TYPES.indexOf(p.rtype) < 0) throw new Error('Jenis raster tidak valid');
  if (!String(p.name || '').trim()) throw new Error('Nama raster wajib');
  if (p.tile_url && !/^https:\/\//.test(p.tile_url)) throw new Error('URL tile wajib https://');
  if (p.tile_url && !/\{z\}/.test(p.tile_url) && !/service=wms/i.test(p.tile_url) && !/\.(pmtiles|tiff?|gtiff)(\?|#|$)/i.test(p.tile_url)) throw new Error('URL peta harus pola XYZ {z}/{x}/{y}, WMS (service=WMS), berkas .pmtiles, atau COG .tif');
  if (p.bounds) { var b = String(p.bounds).split(',').map(Number); if (b.length !== 4 || b.some(isNaN) || b[0] >= b[2] || b[1] >= b[3]) throw new Error('Bounds format: barat,selatan,timur,utara (derajat)'); }
  if (p.validated === 'Y' && (p.rtype === 'DTM' || p.rtype === 'DEM') && !(num_(p.rmse_v) > 0)) throw new Error('DTM/DEM tervalidasi wajib punya RMSE vertikal dari ICP tanah');
  var o = {}; ['estate_id', 'rtype', 'name', 'file_url', 'tile_url', 'bounds', 'resolution_cm', 'crs', 'acq_date', 'source', 'software', 'rmse_h', 'rmse_v', 'report_url', 'version', 'validated', 'notes'].forEach(function (k) { if (p[k] !== undefined) o[k] = p[k]; });
  var r = p.id ? update_('Rasters', p.id, o, u) : insert_('Rasters', o, u); audit_(u, p.id ? 'RASTER_UPDATE' : 'RASTER_CREATE', 'Rasters', r.id, o.name); return pub_(r);
}
function rasterDelete_(u, p) { need_(u, 'raster.edit'); var r = byId_('Rasters', p.id); if (!r) throw new Error('Tidak ditemukan'); needScope_(u, r.estate_id); update_('Rasters', p.id, { status: 'DELETED' }, u); audit_(u, 'RASTER_DELETE', 'Rasters', p.id, r.name); return { ok: true }; }


/* ===== 09_Admin.gs ===== */
/** ====== Approval berjenjang, perbandingan, dashboard, laporan, audit, pengaturan, kapasitas ====== */
function activeChain_() {
  var keys = String(setting_('approval_levels', APPROVAL_CHAIN.map(function (c) { return c.key; }).join(','))).split(',').map(function (s) { return s.trim(); });
  var ch = APPROVAL_CHAIN.filter(function (c) { return keys.indexOf(c.key) >= 0; });
  if (!ch.length || ch[ch.length - 1].key !== 'HEAD_OFFICE') ch.push(APPROVAL_CHAIN[6]); // final Head Office selalu wajib
  return ch;
}
function approvalInbox_(u) {
  var ch = activeChain_();
  return scoped_(u, rows_('Projects')).filter(function (p) {
    if (p.status !== 'SUBMITTED') return false; var lv = ch.filter(function (c) { return c.level === num_(p.approval_level); })[0];
    return lv && can_(u, 'approve.' + lv.key);
  }).map(function (p) { var o = pub_(p), lv = ch.filter(function (c) { return c.level === num_(p.approval_level); })[0]; o.level_label = lv.label; return o; });
}
function approvalHistory_(u, p) {
  var pr = projGet_(u, p.project_id);
  return { chain: activeChain_(), rows: rows_('Approvals').filter(function (a) { return a.project_id === pr.id; }).map(function (a) { return pub_(a); }).sort(function (a, b) { return String(a.created_at).localeCompare(String(b.created_at)); }) };
}
function approve_(u, p) {
  var pr = projGet_(u, p.project_id); if (pr.status !== 'SUBMITTED') throw new Error('Proyek tidak dalam antrean persetujuan');
  var ch = activeChain_(), idx = -1; ch.forEach(function (c, i) { if (c.level === num_(pr.approval_level)) idx = i; });
  if (idx < 0) throw new Error('Tingkat persetujuan tidak valid');
  var lv = ch[idx]; need_(u, 'approve.' + lv.key);
  if (['APPROVE', 'REJECT', 'RETURN'].indexOf(p.decision) < 0) throw new Error('Keputusan tidak valid');
  if (p.decision !== 'APPROVE' && !String(p.notes || '').trim()) throw new Error('Catatan wajib diisi untuk penolakan/pengembalian');
  if (u.role !== 'SUPER_ADMIN' && rows_('DesignVersions').some(function (v) { return v.project_id === pr.id && v.created_by === u.username && num_(v.version_no) === num_(pr.version_no); }))
    throw new Error('Pengaju tidak boleh menyetujui desainnya sendiri (segregation of duties)');
  if (p.attachment && !/^https:\/\//.test(p.attachment)) throw new Error('Lampiran harus tautan https (mis. Google Drive)');
  return withLock_(function () {
    var fresh = byId_('Projects', pr.id); if (num_(fresh.approval_level) !== lv.level || fresh.status !== 'SUBMITTED') throw new Error('Konflik versi: proyek sudah diproses pengguna lain. Muat ulang.');
    insert_('Approvals', { project_id: pr.id, version_no: pr.version_no, level: lv.level, role: lv.role, approver_id: u.id, approver_name: u.name || u.username, decision: p.decision, notes: p.notes || '', attachment: p.attachment || '' });
    var patch;
    if (p.decision === 'APPROVE') patch = idx === ch.length - 1 ? { status: 'APPROVED', approval_level: 0 } : { approval_level: ch[idx + 1].level };
    else patch = { status: 'REVISED', approval_level: 0, locked: '' };
    update_('Projects', pr.id, patch, u);
    audit_(u, 'APPROVAL_' + p.decision, 'Projects', pr.id, lv.label + ' v' + pr.version_no + (p.notes ? ': ' + p.notes : ''));
    return pub_(byId_('Projects', pr.id));
  });
}
/* ---------- perbandingan existing vs proposed (semua dari database) ---------- */
function bins_(list) { var b = { '<10': 0, '10–20': 0, '20–30': 0, '30–40': 0, '>40': 0 }; list.forEach(function (h) { h = num_(h); b[h < 10 ? '<10' : h < 20 ? '10–20' : h < 30 ? '20–30' : h <= 40 ? '30–40' : '>40']++; }); return b; }
function sumOf_(a, k) { return a.reduce(function (s, r) { return s + num_(r[k]); }, 0); }
function compareCore_(pr) {
  var afd = String(pr.afdeling_ids || '').split(',').filter(String);
  var ex = rows_('Blocks').filter(function (b) { return b.estate_id === pr.estate_id && b.status === 'ACTIVE' && (!afd.length || afd.indexOf(b.afdeling_id) >= 0); });
  var ds = rows_('DesignBlocks').filter(function (d) { return d.project_id === pr.id && d.change_type !== 'RETIRE'; });
  var exR = rows_('Roads').filter(function (r) { return r.estate_id === pr.estate_id && r.scenario === 'EXISTING' && r.status === 'ACTIVE'; });
  var prR = rows_('Roads').filter(function (r) { return r.project_id === pr.id && r.status === 'ACTIVE' && r.action !== 'REMOVE'; });
  var exD = rows_('Drainage').filter(function (r) { return r.estate_id === pr.estate_id && r.scenario === 'EXISTING' && r.status === 'ACTIVE'; });
  var prD = rows_('Drainage').filter(function (r) { return r.project_id === pr.id && r.status === 'ACTIVE' && r.action !== 'REMOVE'; });
  var tph = function (sc, pid) { return rows_('Features').filter(function (f) { return f.estate_id === pr.estate_id && f.layer === 'TPH' && f.status === 'ACTIVE' && f.scenario === sc && (!pid || f.project_id === pid); }).length; };
  var e = { blocks: ex.length, gross_ha: sumOf_(ex, 'gross_ha'), effective_ha: sumOf_(ex, 'effective_ha'), population: sumOf_(ex, 'population'), road_km: sumOf_(exR, 'length_m') / 1000, drain_km: sumOf_(exD, 'length_m') / 1000, tph: tph('EXISTING') };
  var q = { blocks: ds.length, gross_ha: sumOf_(ds, 'gross_ha'), effective_ha: sumOf_(ds, 'effective_ha'), population: sumOf_(ds, 'est_population'), road_km: sumOf_(prR, 'length_m') / 1000, drain_km: sumOf_(prD, 'length_m') / 1000, tph: tph('PROPOSED', pr.id) };
  e.sph = e.effective_ha ? e.population / e.effective_ha : 0; q.sph = q.effective_ha ? q.population / q.effective_ha : 0;
  var keys = ['blocks', 'gross_ha', 'effective_ha', 'road_km', 'drain_km', 'tph', 'population', 'sph'];
  var labels = { blocks: 'Jumlah blok', gross_ha: 'Luas bruto (ha)', effective_ha: 'Luas efektif (ha)', road_km: 'Panjang jalan (km)', drain_km: 'Panjang drainase (km)', tph: 'Jumlah TPH', population: 'Jumlah pokok', sph: 'SPH' };
  var summary = keys.map(function (k) { return { key: k, label: labels[k], existing: r2_(e[k], 2), proposed: r2_(q[k], 2), diff: r2_(q[k] - e[k], 2) }; });
  var byId = {}; ex.forEach(function (b) { byId[b.id] = b; }); rows_('Blocks').forEach(function (b) { if (!byId[b.id]) byId[b.id] = b; });
  var changes = rows_('DesignBlocks').filter(function (d) { return d.project_id === pr.id; }).map(function (d) {
    var src = String(d.source_ids || '').split(',').filter(String).map(function (s) { return byId[s]; }).filter(Boolean);
    var sg = sumOf_(src, 'gross_ha');
    return { id: d.id, code: d.code, change_type: d.change_type, sources: src.map(function (s) { return s.code; }).join(', '), source_ha: r2_(sg, 3), gross_ha: r2_(d.gross_ha, 3), effective_ha: r2_(d.effective_ha, 3), diff_ha: r2_(d.change_type === 'RETIRE' ? -sg : num_(d.gross_ha) - sg, 3), reason: d.change_reason };
  });
  return { summary: summary, dist: { existing: bins_(ex.map(function (b) { return b.gross_ha; })), proposed: bins_(ds.map(function (d) { return d.gross_ha; })) }, changes: changes };
}
function compare_(u, p) { var pr = projGet_(u, p.project_id); var c = compareCore_(pr); c.project = pub_(pr); return c; }
function dashboard_(u, p) {
  var est = scoped_(u, rows_('Estates').map(function (e) { e.estate_id = e.id; return e; })).filter(function (e) { return e.status === 'ACTIVE' && (!p.estate_id || e.id === p.estate_id); });
  var ids = {}; est.forEach(function (e) { ids[e.id] = 1; });
  var bl = rows_('Blocks').filter(function (b) { return ids[b.estate_id] && b.status === 'ACTIVE'; });
  var pj = rows_('Projects').filter(function (x) { return ids[x.estate_id] && x.status !== 'DELETED'; });
  var byStatus = {}; DESIGN_STATUS.forEach(function (s) { byStatus[s] = 0; }); pj.forEach(function (x) { byStatus[x.status] = (byStatus[x.status] || 0) + 1; });
  var perEstate = est.map(function (e) { var b = bl.filter(function (x) { return x.estate_id === e.id; }); return { code: e.code, name: e.name, blocks: b.length, gross_ha: r2_(sumOf_(b, 'gross_ha'), 1), effective_ha: r2_(sumOf_(b, 'effective_ha'), 1), population: sumOf_(b, 'population') }; });
  var years = {}; bl.forEach(function (b) { var y = String(b.planting_year || '?'); years[y] = (years[y] || 0) + num_(b.gross_ha); });
  return {
    kpi: { estates: est.length, blocks: bl.length, gross_ha: r2_(sumOf_(bl, 'gross_ha'), 1), effective_ha: r2_(sumOf_(bl, 'effective_ha'), 1), population: sumOf_(bl, 'population'), projects: pj.length, pending: approvalInbox_(u).length, survey_points: rows_('SurveyPoints').filter(function (s) { return ids[s.estate_id] && s.status !== 'DELETED'; }).length, issues_open: rows_('BlockIssues').filter(function (i) { return ids[i.estate_id] && i.status === 'OPEN'; }).length },
    byStatus: byStatus, perEstate: perEstate, years: years, dist: bins_(bl.map(function (b) { return b.gross_ha; })),
    recent: can_(u, 'audit.view') ? rows_('Audit').slice(-8).reverse().map(function (a) { return { ts: a.ts, username: a.username, action: a.action, detail: String(a.detail).substr(0, 120) }; }) : []
  };
}
/** dataset laporan (dirender klien ke tabel/PDF/XLSX/CSV) */
function report_(u, p) {
  need_(u, 'report.view'); var t = p.type, eid = p.estate_id;
  var blocks = function (st) { return scoped_(u, rows_('Blocks')).filter(function (b) { return (!eid || b.estate_id === eid) && (st === 'ALL' || b.status === st); }); };
  var afdC = function (id) { var a = byId_('Afdelings', id); return a ? a.code : ''; }, estC = function (id) { var e = byId_('Estates', id); return e ? e.code : ''; };
  var cols, rows, title;
  if (t === 'register' || t === 'existing') {
    title = t === 'register' ? 'Master Block Register' : 'Laporan Blok Existing';
    cols = ['Estate', 'Afdeling', 'Kode blok', 'Tahun tanam', 'Varietas', 'Luas bruto (ha)', 'Luas efektif (ha)', 'Populasi', 'SPH', 'Produksi (t)', 'Versi', 'Status', 'ID permanen'];
    rows = blocks(t === 'register' ? 'ALL' : 'ACTIVE').map(function (b) { return [estC(b.estate_id), afdC(b.afdeling_id), b.code, b.planting_year, b.variety, r2_(b.gross_ha, 3), r2_(b.effective_ha, 3), b.population, b.sph, b.production_t, b.version_no, b.status, b.id]; });
  } else if (t === 'proposed' || t === 'area_compare') {
    var pr = projGet_(u, p.project_id); title = (t === 'proposed' ? 'Laporan Blok Usulan ' : 'Perbandingan Luas Blok ') + pr.code;
    if (t === 'proposed') { cols = ['Kode', 'Afdeling', 'Perubahan', 'Luas bruto', 'Non-tanam', 'Luas efektif', 'SPH', 'Est. populasi', 'Alasan']; rows = rows_('DesignBlocks').filter(function (d) { return d.project_id === pr.id; }).map(function (d) { return [d.code, afdC(d.afdeling_id), d.change_type, r2_(d.gross_ha, 3), r2_(d.nonplant_ha, 3), r2_(d.effective_ha, 3), d.sph, d.est_population, d.change_reason]; }); }
    else { var c = compareCore_(pr); cols = ['Kode usulan', 'Perubahan', 'Blok sumber', 'Luas sumber', 'Luas usulan', 'Selisih (ha)', 'Alasan']; rows = c.changes.map(function (x) { return [x.code, x.change_type, x.sources, x.source_ha, x.gross_ha, x.diff_ha, x.reason]; }); rows.unshift(['— Ringkasan —', '', '', '', '', '', '']); c.summary.forEach(function (s) { rows.splice(1 + c.summary.indexOf(s), 0, [s.label, '', '', s.existing, s.proposed, s.diff, '']); }); }
  } else if (t === 'roads' || t === 'drainage') {
    var sh = t === 'roads' ? 'Roads' : 'Drainage'; title = t === 'roads' ? 'Laporan Redesign Jalan' : 'Laporan Redesign Drainase';
    var list = scoped_(u, rows_(sh)).filter(function (r) { return r.status === 'ACTIVE' && (!eid || r.estate_id === eid) && (!p.project_id || r.project_id === p.project_id || (!r.project_id && r.scenario === 'EXISTING')); });
    cols = t === 'roads' ? ['Estate', 'Skenario', 'Nama', 'Kelas', 'Tindakan', 'Kondisi', 'Lebar (m)', 'Panjang (m)', 'Kemiringan (%)'] : ['Estate', 'Skenario', 'Nama', 'Kelas', 'Tindakan', 'Kondisi', 'Lebar', 'Dalam', 'Panjang (m)', 'Kemiringan (%)', 'Debit rencana', 'Q tervalidasi'];
    rows = list.map(function (r) { return t === 'roads' ? [estC(r.estate_id), r.scenario, r.name, r.road_class, r.action, r.condition, r.width_m, r.length_m, r.slope_pct] : [estC(r.estate_id), r.scenario, r.name, r.drain_class, r.action, r.condition, r.width_m, r.depth_m, r.length_m, r.long_slope_pct, r.design_q, r.q_validated]; });
  } else if (t === 'planting') {
    var pr2 = projGet_(u, p.project_id); title = 'Laporan Populasi Tanam ' + pr2.code;
    cols = ['Kode blok', 'Jarak (m)', 'Arah barisan (°)', 'Luas efektif (ha)', 'SPH teoritis', 'Jumlah titik', 'SPH aktual'];
    rows = rows_('Planting').filter(function (r) { return r.project_id === pr2.id; }).map(function (r) { return [r.block_code, r.spacing_m, r.row_angle, r2_(r.effective_ha, 3), r.sph_theory, r.point_count, r.sph_actual]; });
  } else if (t === 'survey') {
    var q = surveyQC_(u, { survey_id: p.survey_id, estate_id: eid }); title = 'Laporan Survei & QC GNSS';
    cols = ['Point ID', 'Jenis', 'Status QC', 'Catatan']; rows = q.rows.map(function (r) { return [r.point_id, r.ptype, r.ok ? 'OK' : 'PERIKSA', r.flags.join('; ')]; });
    rows.push(['RMSE horizontal ICP (m)', q.rmse_h, 'n=' + q.n_icp_h, '']); rows.push(['RMSE vertikal ICP (m)', q.rmse_v, 'n=' + q.n_icp_v, '']);
  } else if (t === 'qc') {
    var r = projectQC_(u, { project_id: p.project_id }); title = 'Laporan QC Desain';
    cols = ['Tingkat', 'Jenis', 'Blok', 'Keterangan']; rows = r.items.map(function (i) { return [i.level, i.type, i.code, i.msg]; });
  } else if (t === 'approval') {
    title = 'Laporan Approval'; cols = ['Proyek', 'Versi', 'Tingkat', 'Peran', 'Pemeriksa', 'Keputusan', 'Catatan', 'Waktu'];
    var pmap = {}; scoped_(u, rows_('Projects')).forEach(function (x) { pmap[x.id] = x.code; });
    rows = rows_('Approvals').filter(function (a) { return pmap[a.project_id] && (!p.project_id || a.project_id === p.project_id); }).map(function (a) { return [pmap[a.project_id], a.version_no, a.level, ROLES[a.role] || a.role, a.approver_name, a.decision, a.notes, a.created_at]; });
  } else if (t === 'estate' || t === 'company') {
    var d = dashboard_(u, { estate_id: t === 'estate' ? eid : '' }); title = t === 'estate' ? 'Ringkasan Estate' : 'Dashboard Perusahaan';
    cols = ['Estate', 'Nama', 'Jumlah blok', 'Luas bruto (ha)', 'Luas efektif (ha)', 'Populasi']; rows = d.perEstate.map(function (x) { return [x.code, x.name, x.blocks, x.gross_ha, x.effective_ha, x.population]; });
  } else if (t === 'issues') {
    title = 'Matriks Masalah Blok Existing'; cols = ['Kode blok', 'Masalah', 'Prioritas', 'Deskripsi', 'Rekomendasi', 'PIC', 'Status'];
    rows = issuesList_(u, { estate_id: eid }).map(function (i) { return [i.block_code, i.issue_type, i.priority, i.description, i.recommendation, i.pic, i.status]; });
  } else throw new Error('Jenis laporan tidak dikenal');
  audit_(u, 'REPORT', 'Report', t, title);
  return { title: title, cols: cols, rows: rows, generated_at: now_(), by: u.name || u.username };
}
function auditList_(u, p) {
  need_(u, 'audit.view'); var q = String(p.q || '').toLowerCase(), list = rows_('Audit');
  if (q) list = list.filter(function (a) { return (a.username + ' ' + a.action + ' ' + a.entity + ' ' + a.detail).toLowerCase().indexOf(q) >= 0; });
  var total = list.length, size = Math.min(500, num_(p.size, 100)), page = Math.max(1, num_(p.page, 1));
  return { total: total, rows: list.slice().reverse().slice((page - 1) * size, page * size).map(function (a) { return pub_(a, true); }) };
}
/* ---------- pengaturan & branding ---------- */
var DEFAULT_TERMS = 'SYARAT & KETENTUAN PENGGUNAAN PBR-GIS ENTERPRISE\n\n1. Aplikasi ini dilisensikan (bukan dijual) kepada organisasi pemegang lisensi untuk mengelola data redesign blok perkebunan miliknya sendiri.\n2. Pengguna wajib menjaga kerahasiaan akun; setiap aktivitas tercatat dalam audit log.\n3. Hasil perhitungan luas, SPH, populasi, kemiringan, dan analisis indikatif drainase merupakan alat bantu perencanaan. Keputusan teknis final (batas legal, desain hidraulik, kelayakan tanam) tetap menjadi tanggung jawab tenaga ahli dan pejabat berwenang sesuai prosedur approval perusahaan.\n4. Data batas lahan, HGU, dan konservasi harus bersumber dari dokumen resmi; aplikasi tidak menggantikan pengukuran kadastral BPN.\n5. Dilarang menyalin, membongkar, menjual kembali, atau menghapus pemeriksaan lisensi aplikasi tanpa izin tertulis penyedia.\n6. Penyedia tidak bertanggung jawab atas kerugian akibat data masukan yang salah, penggunaan di luar ketentuan, atau gangguan layanan Google.\n7. Ketentuan ini tunduk pada hukum Republik Indonesia.';
var DEFAULT_PRIVACY = 'PEMBERITAHUAN PRIVASI\n\nData yang diproses: nama, nama pengguna, email, nomor telepon, peran, foto profil, log aktivitas (audit), lokasi koordinat survei, dan foto lapangan.\nTujuan: autentikasi, kontrol akses, jejak audit, serta pengelolaan data spasial perkebunan.\nPenyimpanan: Google Sheets/Drive milik organisasi pemegang lisensi (bukan server penyedia). Data peta dasar diambil dari penyedia tile pihak ketiga (OpenStreetMap/Esri/OpenTopoMap) sehingga alamat IP perangkat terlihat oleh penyedia tile tersebut.\nMode offline menyimpan salinan data di perangkat (IndexedDB) — keluar (logout) untuk menghapus sesi; hapus data situs untuk menghapus salinan.\nHak subjek data (UU No. 27/2022 tentang Pelindungan Data Pribadi): akses, perbaikan, dan penghapusan data dapat diajukan kepada administrator organisasi.\nRetensi: log audit disimpan minimal sesuai kebijakan perusahaan; arsip lama dipindahkan ke spreadsheet arsip.';
function branding_() {
  return {
    title: setting_('app_title', 'PBR-GIS Enterprise'), subtitle: setting_('app_subtitle', 'Plantation Block Redesign & GIS'), org: setting_('org_name', ''),
    logo: setting_('logo', ''), theme: json_(setting_('theme', ''), { preset: 'sawit', mode: 'light', primary: '#1f6f4a', accent: '#c98a1b' }),
    terms: setting_('terms', DEFAULT_TERMS), privacy: setting_('privacy', DEFAULT_PRIVACY), version: APP.VERSION, build: APP.BUILD
  };
}
function settingsGet_(u) {
  need_(u, 'settings.edit');
  var keys = ['code_pattern', 'default_spacing', 'qc_tolerance_ha', 'tol_h_m', 'tol_v_m', 'approval_levels', 'session_hours', 'cell_limit', 'api_url', 'fonnte_token_set'];
  var o = {}; keys.forEach(function (k) { o[k] = setting_(k, ''); });
  o.install_id = ss_().getId(); o.cells = capacity_(); return o;
}
function settingsSave_(u, p) {
  need_(u, 'settings.edit');
  var allow = { app_title: 80, app_subtitle: 120, org_name: 120, logo: 400000, theme: 2000, terms: 30000, privacy: 30000, code_pattern: 10, default_spacing: 10, qc_tolerance_ha: 10, tol_h_m: 10, tol_v_m: 10, approval_levels: 200, session_hours: 4, cell_limit: 12, api_url: 300 };
  withLock_(function () {
    Object.keys(p).forEach(function (k) {
      if (!allow[k]) return; var v = typeof p[k] === 'object' ? JSON.stringify(p[k]) : String(p[k]);
      if (v.length > allow[k]) throw new Error('Isian ' + k + ' terlalu panjang');
      if (k === 'logo' && v && !/^data:image\/(png|jpeg|webp|svg\+xml);base64,/.test(v)) throw new Error('Logo harus gambar PNG/JPG/WEBP/SVG');
      setSetting_(k, v, u);
    });
  });
  audit_(u, 'SETTINGS', 'Settings', '', Object.keys(p).join(',')); return branding_();
}
function capacity_() {
  var used = 0, sheets = ss_().getSheets().map(function (s) { var c = s.getMaxRows() * s.getMaxColumns(); used += c; return { name: s.getName(), rows: s.getLastRow(), cells: c }; });
  var lim = num_(setting_('cell_limit', APP.CELL_LIMIT_DEFAULT)) || APP.CELL_LIMIT_DEFAULT;
  return { used: used, limit: lim, pct: r2_(used / lim * 100, 2), sheets: sheets };
}
/** arsipkan audit lama ke spreadsheet arsip & bersihkan sesi kedaluwarsa (bisa via trigger harian) */
function maintenance_(u, p) {
  if (u) need_(u, 'settings.edit');
  var days = num_(p && p.days, 180), cut = new Date(Date.now() - days * 86400000).toISOString(), moved = 0;
  withLock_(function () {
    var old = rows_('Audit').filter(function (a) { return a.ts < cut; });
    if (old.length) {
      var aid = setting_('archive_id', ''), arc = null; try { if (aid) arc = SpreadsheetApp.openById(aid); } catch (e) { }
      if (!arc) { arc = SpreadsheetApp.create('PBR-GIS Arsip Audit'); setSetting_('archive_id', arc.getId(), u); }
      var s = arc.getSheets()[0], h = header_('Audit');
      if (s.getLastRow() === 0) s.appendRow(h);
      s.getRange(s.getLastRow() + 1, 1, old.length, h.length).setValues(old.map(function (a) { return h.map(function (c) { return a[c]; }); }));
      var first = old[0]._row; sh_('Audit').deleteRows(first, old.length); moved = old.length; invalidate_('Audit');
    }
    var now = now_(), sess = rows_('Sessions'), dead = sess.filter(function (s) { return s.expires_at < now || s.revoked; }).map(function (s) { return s._row; }).sort(function (a, b) { return b - a; });
    dead.forEach(function (r) { sh_('Sessions').deleteRow(r); }); invalidate_('Sessions');
  });
  if (u) audit_(u, 'MAINTENANCE', 'Audit', '', moved + ' log diarsipkan');
  return { archived: moved, capacity: capacity_() };
}
function dailyMaintenance() { maintenance_(null, { days: 180 }); }
/* ---------- tata letak peta tersimpan ---------- */
function layoutsList_(u) { return rows_('Layouts').filter(function (r) { return r.status === 'ACTIVE'; }).map(function (r) { return pub_(r, true); }); }
function layoutSave_(u, p) { need_(u, 'layout.edit'); if (!String(p.name || '').trim()) throw new Error('Nama tata letak wajib'); var o = { name: p.name, config: JSON.stringify(p.config || {}) }; var r = p.id ? update_('Layouts', p.id, o, u) : insert_('Layouts', o, u); return pub_(r, true); }


/* ===== 10_License.gs ===== */
/** ====== Lisensi aplikasi (RSA-2048 PKCS#1 v1.5 SHA-256) ======
 * Kunci lisensi diterbitkan penyedia memakai "Penerbit Lisensi" (kunci privat hanya di penyedia).
 * Aplikasi klien hanya memegang kunci publik di bawah ini → kunci tidak dapat dipalsukan.
 * Format: PBR1.<payload base64url>.<tanda tangan base64url>
 */
var LIC_PUB = { n: 'dd96a0400ebaaf9a422564b7a51e86ec628715868f2432f984a1b167072fcf353fb2fe934e59a079dc1def73265ca12ff59e2077667e3d216a5ad05ffa84493b9f6103d2d955b0d946ab9b885287269275320877c6e053de3e07042dfa7947edbf1e7f6676610442ae19e24204e6fcac28443ca313834cdef2a3d02e21c05bd4810a525fc0a4156c2ba8cb77c6b9d9c0e1539d0b602871789e4501aa3e5d40c4af0ec19ee10515e1d2365f0f254fe151260945ec669fa41202dd74a6fb28a0c7c22e23613ab7d63a2be179cf48644ae9ff2e8c3b361df5c2c8bfd27e24a4452d668831663709f2ebc5853acbede9d9a0cf39763afadc2b9635805bd21d9ef4e9', e: '10001' };
function b64uBytes_(s) { return Utilities.base64DecodeWebSafe(String(s).replace(/=+$/, '') + '==='.slice((String(s).replace(/=+$/, '').length + 3) % 4)); }
function bytesHex_(b) { return b.map(function (x) { return ('0' + ((x + 256) % 256).toString(16)).slice(-2); }).join(''); }
function rsaVerify_(msg, sigB64u) {
  if (typeof BigInt === 'undefined') throw new Error('Runtime tidak mendukung BigInt (aktifkan V8 di appsscript.json)');
  var n = BigInt('0x' + LIC_PUB.n), e = BigInt('0x' + LIC_PUB.e), s = BigInt('0x' + (bytesHex_(b64uBytes_(sigB64u)) || '0'));
  if (s >= n) return false;
  var ONE = BigInt(1), ZERO = BigInt(0), m = ONE, b = s % n, x = e; while (x > ZERO) { if ((x & ONE) === ONE) m = (m * b) % n; b = (b * b) % n; x = x >> ONE; }
  var em = m.toString(16); while (em.length < LIC_PUB.n.length) em = '0' + em;
  var h = bytesHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, msg, Utilities.Charset.UTF_8));
  var tail = '003031300d060960864801650304020105000420' + h, pad = '';
  for (var i = 0; i < LIC_PUB.n.length - 4 - tail.length; i += 2) pad += 'ff';
  return em === '0001' + pad + tail;
}
function parseLicense_(key) {
  var p = String(key || '').trim().split('.');
  if (p.length !== 3 || p[0] !== 'PBR1') throw new Error('Format kunci lisensi tidak dikenal');
  if (!rsaVerify_(p[0] + '.' + p[1], p[2])) throw new Error('Tanda tangan lisensi tidak valid');
  var pl = JSON.parse(Utilities.newBlob(b64uBytes_(p[1])).getDataAsString());
  if (!PLANS[pl.plan]) throw new Error('Paket lisensi tidak dikenal');
  return pl;
}
function installDate_() { var d = setting_('install_date', ''); if (!d) { d = now_(); setSetting_('install_date', d); } return d; }
function licenseStatus_() {
  if (__MEMO.lic) return __MEMO.lic;
  return (__MEMO.lic = licenseCompute_());
}
function licenseCompute_() {
  var key = setting_('license_key', ''), sid = '';
  try { sid = ss_().getId(); } catch (e) { }
  if (key) {
    try {
      var pl = parseLicense_(key), exp = pl.exp ? new Date(pl.exp) : null;
      if (pl.sid && pl.sid !== '*' && pl.sid !== sid) return { valid: false, plan: pl.plan, reason: 'Lisensi terikat ke instalasi lain', install_id: sid };
      var days = exp ? Math.ceil((exp - new Date()) / 86400000) : 99999;
      var P = PLANS[pl.plan];
      return { valid: days >= 0, plan: pl.plan, label: P.label, customer: pl.cust, id: pl.id, exp: pl.exp || '', days_left: days, users: pl.users || P.users, estates: pl.estates || P.estates, ha: pl.ha || P.ha, modules: pl.modules || P.modules, reason: days < 0 ? 'Lisensi kedaluwarsa' : '', install_id: sid };
    } catch (e) { return { valid: false, plan: 'INVALID', reason: e.message, install_id: sid }; }
  }
  var d0 = new Date(installDate_()), left = 30 - Math.floor((new Date() - d0) / 86400000), T = PLANS.TRIAL;
  return { valid: left >= 0, plan: 'TRIAL', label: T.label, customer: '', exp: new Date(d0.getTime() + 30 * 86400000).toISOString(), days_left: left, users: T.users, estates: T.estates, ha: T.ha, modules: T.modules, reason: left < 0 ? 'Masa trial berakhir' : '', install_id: sid };
}
function licenseLimits_() { var s = licenseStatus_(); return { label: s.label || s.plan, users: s.users || 1, estates: s.estates || 1, ha: s.ha || 1 }; }
function moduleAllowed_(mod) { var s = licenseStatus_(); var m = s.modules || []; return m.indexOf('*') >= 0 || m.indexOf(mod) >= 0; }
function licenseSet_(u, p) {
  if (u.role !== 'SUPER_ADMIN' && u.role !== 'COMPANY_ADMIN') throw new Error('Hanya admin yang dapat memasang lisensi');
  var pl = parseLicense_(p.key); var sid = ss_().getId();
  if (pl.sid && pl.sid !== '*' && pl.sid !== sid) throw new Error('Lisensi ini diterbitkan untuk ID instalasi lain: ' + pl.sid);
  setSetting_('license_key', String(p.key).trim(), u); delete __MEMO.lic; audit_(u, 'LICENSE_SET', 'Settings', pl.id, pl.plan + ' ' + (pl.cust || ''));
  return licenseStatus_();
}


/* ===== 11_Api.gs ===== */
/** ====== Titik masuk Web App, router API, setup ====== */
var ACTIONS = {
  // publik
  ping: { pub: true, fn: function () { return { pong: now_(), version: APP.VERSION }; } },
  branding: { pub: true, fn: function () { return branding_(); } },
  login: { pub: true, fn: function (u, p) { return login_(p); } },
  // sesi & profil
  boot: { fn: function (u) { return boot_(u); }, any: true },
  logout: { fn: function (u, p, t) { return logout_(t); }, any: true },
  changePassword: { fn: changePassword_, any: true, w: true },
  setPhoto: { fn: setPhoto_, w: true }, photo: { fn: photo_ },
  // pengguna & pengaturan
  usersList: { fn: usersList_ }, userSave: { fn: userSave_, w: true }, userReset: { fn: userReset_, w: true },
  settingsGet: { fn: settingsGet_ }, settingsSave: { fn: settingsSave_, w: true, lic: true }, maintenance: { fn: maintenance_, w: true, lic: true },
  licenseSet: { fn: licenseSet_, w: true, lic: true }, licenseStatus: { fn: function () { return licenseStatus_(); } },
  // organisasi
  orgTree: { fn: function (u) { return orgTree_(u); } }, orgSave: { fn: orgSave_, w: true, mod: 'org' }, orgDelete: { fn: orgDelete_, w: true, mod: 'org' },
  orgGeomSet: { fn: orgGeomSet_, w: true, mod: 'org' }, orgGeoms: { fn: orgGeoms_ },
  // blok master
  blocksList: { fn: blocksList_ }, blockGet: { fn: blockGet_ }, blockAttrs: { fn: blockAttrs_, w: true, mod: 'block' }, blockImport: { fn: blockImport_, w: true, mod: 'block' },
  blockVersionGeom: { fn: blockVersionGeom_ }, issuesList: { fn: issuesList_ }, issueSave: { fn: issueSave_, w: true, mod: 'block' },
  // redesign
  projectsList: { fn: projectsList_ }, projectSave: { fn: projectSave_, w: true, mod: 'design' }, designList: { fn: designList_ }, genCode: { fn: genCode_ },
  designSave: { fn: designSave_, w: true, mod: 'design' }, designDelete: { fn: designDelete_, w: true, mod: 'design' }, designSplit: { fn: designSplit_, w: true, mod: 'design' },
  designMerge: { fn: designMerge_, w: true, mod: 'design' }, projectQC: { fn: projectQC_, mod: 'design' }, projectStatus: { fn: projectStatus_, w: true, mod: 'design' },
  versionsList: { fn: versionsList_ }, versionCompare: { fn: versionCompare_ },
  // jaringan
  netList: { fn: netList_ }, netSave: { fn: netSave_, w: true, mod: 'network' }, netDelete: { fn: netDelete_, w: true, mod: 'network' },
  netCopyToProject: { fn: netCopyToProject_, w: true, mod: 'network' }, accessAnalysis: { fn: accessAnalysis_ }, drainCheck: { fn: drainCheck_ },
  // tanam, survei, raster
  plantingGenerate: { fn: plantingGenerate_, mod: 'planting' }, plantingList: { fn: plantingList_ }, plantingPoints: { fn: plantingPoints_ },
  surveyProjects: { fn: surveyProjects_ }, surveyProjectSave: { fn: surveyProjectSave_, w: true, mod: 'survey' }, surveyPoints: { fn: surveyPoints_ },
  surveyImport: { fn: surveyImport_, w: true, mod: 'survey' }, surveyPointSave: { fn: surveyPointSave_, w: true, mod: 'survey' }, pointPhoto: { fn: pointPhoto_ }, surveyQC: { fn: surveyQC_ },
  rastersList: { fn: rastersList_ }, rasterSave: { fn: rasterSave_, w: true, mod: 'raster' }, rasterDelete: { fn: rasterDelete_, w: true, mod: 'raster' },
  // approval, perbandingan, laporan, audit
  approvalInbox: { fn: function (u) { return approvalInbox_(u); } }, approvalHistory: { fn: approvalHistory_ }, approve: { fn: approve_, w: true },
  compare: { fn: compare_ }, dashboard: { fn: dashboard_ }, report: { fn: report_ }, auditList: { fn: auditList_ },
  layoutsList: { fn: layoutsList_ }, layoutSave: { fn: layoutSave_, w: true }
};
var MOD_MAP = { org: 'org', block: 'block', design: 'design', network: 'network', planting: 'planting', survey: 'survey', raster: 'raster' };
function dispatch_(action, token, payload) {
  var A = ACTIONS[action]; if (!A) throw new Error('Aksi tidak dikenal: ' + action);
  payload = payload || {};
  if (A.pub) return A.fn(null, payload);
  var u = session_(token);
  if ((u.must_change === 'Y' || u.must_change === true) && !A.any) throw new Error('MUST_CHANGE: Ganti kata sandi sementara Anda terlebih dahulu');
  if (A.w && !A.lic) { var L = licenseStatus_(); if (!L.valid) throw new Error('LICENSE: ' + (L.reason || 'Lisensi tidak aktif') + ' — aplikasi dalam mode baca saja. Hubungi penyedia.'); }
  if (A.mod && !moduleAllowed_(MOD_MAP[A.mod])) throw new Error('Modul ' + A.mod + ' tidak termasuk paket lisensi Anda');
  return A.fn(u, payload, token);
}
/** dipanggil google.script.run dari Web App */
function api(action, token, payload) {
  try { return { ok: true, data: dispatch_(action, token, payload) }; }
  catch (e) { var m = String(e && e.message || e); return { ok: false, error: m.replace(/^(AUTH|MUST_CHANGE|LICENSE): /, ''), code: (m.match(/^(AUTH|MUST_CHANGE|LICENSE):/) || [])[1] || '' }; }
}
/** dipanggil PWA (GitHub Pages) lewat fetch POST text/plain → tanpa preflight CORS */
function doPost(e) {
  var out;
  try { var b = JSON.parse(e.postData.contents || '{}'); out = api(b.action, b.token, b.payload); }
  catch (err) { out = { ok: false, error: 'Permintaan tidak valid' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  if (e && e.parameter && e.parameter.api === 'ping') return ContentService.createTextOutput(JSON.stringify({ ok: true, version: APP.VERSION })).setMimeType(ContentService.MimeType.JSON);
  var t = HtmlService.createTemplateFromFile('Index'), b = branding_();
  t.boot = JSON.stringify({ branding: b, mode: 'gas' }).replace(/</g, '\\u003c');
  return t.evaluate().setTitle(b.title).addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL).setFaviconUrl('https://raw.githubusercontent.com/google/material-design-icons/master/png/maps/layers/materialicons/48dp/2x/baseline_layers_black_48dp.png');
}
function include(name) { return HtmlService.createHtmlOutputFromFile(name).getContent(); }
function geoLib() { return geoLibSource_(); }

/** Jalankan SEKALI dari editor: membuat lembar, pengaturan awal, dan akun Super Admin */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  Object.keys(SCHEMA).forEach(function (n) { sh_(n); });
  var def = ss_().getSheetByName('Sheet1') || ss_().getSheetByName('Lembar1'); if (def && ss_().getSheets().length > 1 && def.getLastRow() === 0) ss_().deleteSheet(def);
  installDate_();
  var msg = 'Setup selesai.';
  if (!rows_('Users').some(function (r) { return r.role === 'SUPER_ADMIN' && r.status === 'ACTIVE'; })) {
    var pw = 'Pbr' + Math.random().toString(36).slice(2, 8) + Math.floor(Math.random() * 90 + 10), salt = uuid_();
    insert_('Users', { username: 'admin', name: 'Super Admin', role: 'SUPER_ADMIN', scope_type: 'ALL', salt: salt, pass_hash: hashPw_(pw, salt), must_change: 'Y' });
    msg += ' Login awal → pengguna: admin  | kata sandi sementara: ' + pw + '  (wajib diganti saat login pertama)';
  }
  if (!ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'dailyMaintenance'; }))
    ScriptApp.newTrigger('dailyMaintenance').timeBased().everyDays(1).atHour(2).create();
  Logger.log(msg); try { SpreadsheetApp.getUi().alert(msg); } catch (e) { }
  return msg;
}
function onOpen() {
  try { SpreadsheetApp.getUi().createMenu('PBR-GIS').addItem('Setup / perbaiki struktur', 'setup').addItem('Kapasitas sel', 'showCapacity').addToUi(); } catch (e) { }
}
function showCapacity() { var c = capacity_(); SpreadsheetApp.getUi().alert('Sel terpakai: ' + c.used.toLocaleString('id-ID') + ' dari ' + c.limit.toLocaleString('id-ID') + ' (' + c.pct + '%)'); }


/* ===== 90_PolygonClipping.gs ===== */
!function(t,e){"object"==typeof exports&&"undefined"!=typeof module?module.exports=e():"function"==typeof define&&define.amd?define(e):(t="undefined"!=typeof globalThis?globalThis:t||self).polygonClipping=e()}(this,(function(){"use strict";
/**
     * splaytree v3.1.2
     * Fast Splay tree for Node and browser
     *
     * @author Alexander Milevski <info@w8r.name>
     * @license MIT
     * @preserve
     */
/*! *****************************************************************************
    Copyright (c) Microsoft Corporation. All rights reserved.
    Licensed under the Apache License, Version 2.0 (the "License"); you may not use
    this file except in compliance with the License. You may obtain a copy of the
    License at http://www.apache.org/licenses/LICENSE-2.0

    THIS CODE IS PROVIDED ON AN *AS IS* BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
    KIND, EITHER EXPRESS OR IMPLIED, INCLUDING WITHOUT LIMITATION ANY IMPLIED
    WARRANTIES OR CONDITIONS OF TITLE, FITNESS FOR A PARTICULAR PURPOSE,
    MERCHANTABLITY OR NON-INFRINGEMENT.

    See the Apache Version 2.0 License for specific language governing permissions
    and limitations under the License.
    ***************************************************************************** */function t(t,e){var n,r,i,o,s={label:0,sent:function(){if(1&i[0])throw i[1];return i[1]},trys:[],ops:[]};return o={next:l(0),throw:l(1),return:l(2)},"function"==typeof Symbol&&(o[Symbol.iterator]=function(){return this}),o;function l(o){return function(l){return function(o){if(n)throw new TypeError("Generator is already executing.");for(;s;)try{if(n=1,r&&(i=2&o[0]?r.return:o[0]?r.throw||((i=r.return)&&i.call(r),0):r.next)&&!(i=i.call(r,o[1])).done)return i;switch(r=0,i&&(o=[2&o[0],i.value]),o[0]){case 0:case 1:i=o;break;case 4:return s.label++,{value:o[1],done:!1};case 5:s.label++,r=o[1],o=[0];continue;case 7:o=s.ops.pop(),s.trys.pop();continue;default:if(!(i=s.trys,(i=i.length>0&&i[i.length-1])||6!==o[0]&&2!==o[0])){s=0;continue}if(3===o[0]&&(!i||o[1]>i[0]&&o[1]<i[3])){s.label=o[1];break}if(6===o[0]&&s.label<i[1]){s.label=i[1],i=o;break}if(i&&s.label<i[2]){s.label=i[2],s.ops.push(o);break}i[2]&&s.ops.pop(),s.trys.pop();continue}o=e.call(t,s)}catch(t){o=[6,t],r=0}finally{n=i=0}if(5&o[0])throw o[1];return{value:o[0]?o[1]:void 0,done:!0}}([o,l])}}}var e=function(t,e){this.next=null,this.key=t,this.data=e,this.left=null,this.right=null};function n(t,e){return t>e?1:t<e?-1:0}function r(t,n,r){for(var i=new e(null,null),o=i,s=i;;){var l=r(t,n.key);if(l<0){if(null===n.left)break;if(r(t,n.left.key)<0){var h=n.left;if(n.left=h.right,h.right=n,null===(n=h).left)break}s.left=n,s=n,n=n.left}else{if(!(l>0))break;if(null===n.right)break;if(r(t,n.right.key)>0){h=n.right;if(n.right=h.left,h.left=n,null===(n=h).right)break}o.right=n,o=n,n=n.right}}return o.right=n.left,s.left=n.right,n.left=i.right,n.right=i.left,n}function i(t,n,i,o){var s=new e(t,n);if(null===i)return s.left=s.right=null,s;var l=o(t,(i=r(t,i,o)).key);return l<0?(s.left=i.left,s.right=i,i.left=null):l>=0&&(s.right=i.right,s.left=i,i.right=null),s}function o(t,e,n){var i=null,o=null;if(e){var s=n((e=r(t,e,n)).key,t);0===s?(i=e.left,o=e.right):s<0?(o=e.right,e.right=null,i=e):(i=e.left,e.left=null,o=e)}return{left:i,right:o}}function s(t,e,n,r,i){if(t){r(e+(n?"└── ":"├── ")+i(t)+"\n");var o=e+(n?"    ":"│   ");t.left&&s(t.left,o,!1,r,i),t.right&&s(t.right,o,!0,r,i)}}var l=function(){function l(t){void 0===t&&(t=n),this._root=null,this._size=0,this._comparator=t}return l.prototype.insert=function(t,e){return this._size++,this._root=i(t,e,this._root,this._comparator)},l.prototype.add=function(t,n){var i=new e(t,n);null===this._root&&(i.left=i.right=null,this._size++,this._root=i);var o=this._comparator,s=r(t,this._root,o),l=o(t,s.key);return 0===l?this._root=s:(l<0?(i.left=s.left,i.right=s,s.left=null):l>0&&(i.right=s.right,i.left=s,s.right=null),this._size++,this._root=i),this._root},l.prototype.remove=function(t){this._root=this._remove(t,this._root,this._comparator)},l.prototype._remove=function(t,e,n){var i;return null===e?null:0===n(t,(e=r(t,e,n)).key)?(null===e.left?i=e.right:(i=r(t,e.left,n)).right=e.right,this._size--,i):e},l.prototype.pop=function(){var t=this._root;if(t){for(;t.left;)t=t.left;return this._root=r(t.key,this._root,this._comparator),this._root=this._remove(t.key,this._root,this._comparator),{key:t.key,data:t.data}}return null},l.prototype.findStatic=function(t){for(var e=this._root,n=this._comparator;e;){var r=n(t,e.key);if(0===r)return e;e=r<0?e.left:e.right}return null},l.prototype.find=function(t){return this._root&&(this._root=r(t,this._root,this._comparator),0!==this._comparator(t,this._root.key))?null:this._root},l.prototype.contains=function(t){for(var e=this._root,n=this._comparator;e;){var r=n(t,e.key);if(0===r)return!0;e=r<0?e.left:e.right}return!1},l.prototype.forEach=function(t,e){for(var n=this._root,r=[],i=!1;!i;)null!==n?(r.push(n),n=n.left):0!==r.length?(n=r.pop(),t.call(e,n),n=n.right):i=!0;return this},l.prototype.range=function(t,e,n,r){for(var i=[],o=this._comparator,s=this._root;0!==i.length||s;)if(s)i.push(s),s=s.left;else{if(o((s=i.pop()).key,e)>0)break;if(o(s.key,t)>=0&&n.call(r,s))return this;s=s.right}return this},l.prototype.keys=function(){var t=[];return this.forEach((function(e){var n=e.key;return t.push(n)})),t},l.prototype.values=function(){var t=[];return this.forEach((function(e){var n=e.data;return t.push(n)})),t},l.prototype.min=function(){return this._root?this.minNode(this._root).key:null},l.prototype.max=function(){return this._root?this.maxNode(this._root).key:null},l.prototype.minNode=function(t){if(void 0===t&&(t=this._root),t)for(;t.left;)t=t.left;return t},l.prototype.maxNode=function(t){if(void 0===t&&(t=this._root),t)for(;t.right;)t=t.right;return t},l.prototype.at=function(t){for(var e=this._root,n=!1,r=0,i=[];!n;)if(e)i.push(e),e=e.left;else if(i.length>0){if(e=i.pop(),r===t)return e;r++,e=e.right}else n=!0;return null},l.prototype.next=function(t){var e=this._root,n=null;if(t.right){for(n=t.right;n.left;)n=n.left;return n}for(var r=this._comparator;e;){var i=r(t.key,e.key);if(0===i)break;i<0?(n=e,e=e.left):e=e.right}return n},l.prototype.prev=function(t){var e=this._root,n=null;if(null!==t.left){for(n=t.left;n.right;)n=n.right;return n}for(var r=this._comparator;e;){var i=r(t.key,e.key);if(0===i)break;i<0?e=e.left:(n=e,e=e.right)}return n},l.prototype.clear=function(){return this._root=null,this._size=0,this},l.prototype.toList=function(){return function(t){var n=t,r=[],i=!1,o=new e(null,null),s=o;for(;!i;)n?(r.push(n),n=n.left):r.length>0?n=(n=s=s.next=r.pop()).right:i=!0;return s.next=null,o.next}(this._root)},l.prototype.load=function(t,n,r){void 0===n&&(n=[]),void 0===r&&(r=!1);var i=t.length,o=this._comparator;if(r&&f(t,n,0,i-1,o),null===this._root)this._root=h(t,n,0,i),this._size=i;else{var s=function(t,n,r){var i=new e(null,null),o=i,s=t,l=n;for(;null!==s&&null!==l;)r(s.key,l.key)<0?(o.next=s,s=s.next):(o.next=l,l=l.next),o=o.next;null!==s?o.next=s:null!==l&&(o.next=l);return i.next}(this.toList(),function(t,n){for(var r=new e(null,null),i=r,o=0;o<t.length;o++)i=i.next=new e(t[o],n[o]);return i.next=null,r.next}(t,n),o);i=this._size+i,this._root=u({head:s},0,i)}return this},l.prototype.isEmpty=function(){return null===this._root},Object.defineProperty(l.prototype,"size",{get:function(){return this._size},enumerable:!0,configurable:!0}),Object.defineProperty(l.prototype,"root",{get:function(){return this._root},enumerable:!0,configurable:!0}),l.prototype.toString=function(t){void 0===t&&(t=function(t){return String(t.key)});var e=[];return s(this._root,"",!0,(function(t){return e.push(t)}),t),e.join("")},l.prototype.update=function(t,e,n){var s=this._comparator,l=o(t,this._root,s),h=l.left,u=l.right;s(t,e)<0?u=i(e,n,u,s):h=i(e,n,h,s),this._root=function(t,e,n){return null===e?t:(null===t||((e=r(t.key,e,n)).left=t),e)}(h,u,s)},l.prototype.split=function(t){return o(t,this._root,this._comparator)},l.prototype[Symbol.iterator]=function(){var e,n,r;return t(this,(function(t){switch(t.label){case 0:e=this._root,n=[],r=!1,t.label=1;case 1:return r?[3,6]:null===e?[3,2]:(n.push(e),e=e.left,[3,5]);case 2:return 0===n.length?[3,4]:[4,e=n.pop()];case 3:return t.sent(),e=e.right,[3,5];case 4:r=!0,t.label=5;case 5:return[3,1];case 6:return[2]}}))},l}();function h(t,n,r,i){var o=i-r;if(o>0){var s=r+Math.floor(o/2),l=t[s],u=n[s],f=new e(l,u);return f.left=h(t,n,r,s),f.right=h(t,n,s+1,i),f}return null}function u(t,e,n){var r=n-e;if(r>0){var i=e+Math.floor(r/2),o=u(t,e,i),s=t.head;return s.left=o,t.head=t.head.next,s.right=u(t,i+1,n),s}return null}function f(t,e,n,r,i){if(!(n>=r)){for(var o=t[n+r>>1],s=n-1,l=r+1;;){do{s++}while(i(t[s],o)<0);do{l--}while(i(t[l],o)>0);if(s>=l)break;var h=t[s];t[s]=t[l],t[l]=h,h=e[s],e[s]=e[l],e[l]=h}f(t,e,n,l,i),f(t,e,l+1,r,i)}}const c=(t,e)=>t.ll.x<=e.x&&e.x<=t.ur.x&&t.ll.y<=e.y&&e.y<=t.ur.y,p=(t,e)=>{if(e.ur.x<t.ll.x||t.ur.x<e.ll.x||e.ur.y<t.ll.y||t.ur.y<e.ll.y)return null;const n=t.ll.x<e.ll.x?e.ll.x:t.ll.x,r=t.ur.x<e.ur.x?t.ur.x:e.ur.x;return{ll:{x:n,y:t.ll.y<e.ll.y?e.ll.y:t.ll.y},ur:{x:r,y:t.ur.y<e.ur.y?t.ur.y:e.ur.y}}};let g=Number.EPSILON;void 0===g&&(g=Math.pow(2,-52));const a=g*g,y=(t,e)=>{if(-g<t&&t<g&&-g<e&&e<g)return 0;const n=t-e;return n*n<a*t*e?0:t<e?-1:1};class x{constructor(){this.tree=new l,this.round(0)}round(t){const e=this.tree.add(t),n=this.tree.prev(e);if(null!==n&&0===y(e.key,n.key))return this.tree.remove(t),n.key;const r=this.tree.next(e);return null!==r&&0===y(e.key,r.key)?(this.tree.remove(t),r.key):t}}const b=new class{constructor(){this.reset()}reset(){this.xRounder=new x,this.yRounder=new x}round(t,e){return{x:this.xRounder.round(t),y:this.yRounder.round(e)}}},v=11102230246251565e-32,d=134217729,m=(3+8*v)*v;function E(t,e,n,r,i){let o,s,l,h,u=e[0],f=r[0],c=0,p=0;f>u==f>-u?(o=u,u=e[++c]):(o=f,f=r[++p]);let g=0;if(c<t&&p<n)for(f>u==f>-u?(s=u+o,l=o-(s-u),u=e[++c]):(s=f+o,l=o-(s-f),f=r[++p]),o=s,0!==l&&(i[g++]=l);c<t&&p<n;)f>u==f>-u?(s=o+u,h=s-o,l=o-(s-h)+(u-h),u=e[++c]):(s=o+f,h=s-o,l=o-(s-h)+(f-h),f=r[++p]),o=s,0!==l&&(i[g++]=l);for(;c<t;)s=o+u,h=s-o,l=o-(s-h)+(u-h),u=e[++c],o=s,0!==l&&(i[g++]=l);for(;p<n;)s=o+f,h=s-o,l=o-(s-h)+(f-h),f=r[++p],o=s,0!==l&&(i[g++]=l);return 0===o&&0!==g||(i[g++]=o),g}function S(t){return new Float64Array(t)}const _=22204460492503146e-32,w=11093356479670487e-47,k=S(4),R=S(8),I=S(12),P=S(16),N=S(4);function A(t,e,n,r,i,o){const s=(e-o)*(n-i),l=(t-i)*(r-o),h=s-l,u=Math.abs(s+l);return Math.abs(h)>=33306690738754716e-32*u?h:-function(t,e,n,r,i,o,s){let l,h,u,f,c,p,g,a,y,x,b,v,S,A,O,L,$,M;const z=t-i,B=n-i,G=e-o,T=r-o;A=z*T,p=d*z,g=p-(p-z),a=z-g,p=d*T,y=p-(p-T),x=T-y,O=a*x-(A-g*y-a*y-g*x),L=G*B,p=d*G,g=p-(p-G),a=G-g,p=d*B,y=p-(p-B),x=B-y,$=a*x-(L-g*y-a*y-g*x),b=O-$,c=O-b,k[0]=O-(b+c)+(c-$),v=A+b,c=v-A,S=A-(v-c)+(b-c),b=S-L,c=S-b,k[1]=S-(b+c)+(c-L),M=v+b,c=M-v,k[2]=v-(M-c)+(b-c),k[3]=M;let q=function(t,e){let n=e[0];for(let r=1;r<t;r++)n+=e[r];return n}(4,k),C=_*s;if(q>=C||-q>=C)return q;if(c=t-z,l=t-(z+c)+(c-i),c=n-B,u=n-(B+c)+(c-i),c=e-G,h=e-(G+c)+(c-o),c=r-T,f=r-(T+c)+(c-o),0===l&&0===h&&0===u&&0===f)return q;if(C=w*s+m*Math.abs(q),q+=z*f+T*l-(G*u+B*h),q>=C||-q>=C)return q;A=l*T,p=d*l,g=p-(p-l),a=l-g,p=d*T,y=p-(p-T),x=T-y,O=a*x-(A-g*y-a*y-g*x),L=h*B,p=d*h,g=p-(p-h),a=h-g,p=d*B,y=p-(p-B),x=B-y,$=a*x-(L-g*y-a*y-g*x),b=O-$,c=O-b,N[0]=O-(b+c)+(c-$),v=A+b,c=v-A,S=A-(v-c)+(b-c),b=S-L,c=S-b,N[1]=S-(b+c)+(c-L),M=v+b,c=M-v,N[2]=v-(M-c)+(b-c),N[3]=M;const F=E(4,k,4,N,R);A=z*f,p=d*z,g=p-(p-z),a=z-g,p=d*f,y=p-(p-f),x=f-y,O=a*x-(A-g*y-a*y-g*x),L=G*u,p=d*G,g=p-(p-G),a=G-g,p=d*u,y=p-(p-u),x=u-y,$=a*x-(L-g*y-a*y-g*x),b=O-$,c=O-b,N[0]=O-(b+c)+(c-$),v=A+b,c=v-A,S=A-(v-c)+(b-c),b=S-L,c=S-b,N[1]=S-(b+c)+(c-L),M=v+b,c=M-v,N[2]=v-(M-c)+(b-c),N[3]=M;const j=E(F,R,4,N,I);A=l*f,p=d*l,g=p-(p-l),a=l-g,p=d*f,y=p-(p-f),x=f-y,O=a*x-(A-g*y-a*y-g*x),L=h*u,p=d*h,g=p-(p-h),a=h-g,p=d*u,y=p-(p-u),x=u-y,$=a*x-(L-g*y-a*y-g*x),b=O-$,c=O-b,N[0]=O-(b+c)+(c-$),v=A+b,c=v-A,S=A-(v-c)+(b-c),b=S-L,c=S-b,N[1]=S-(b+c)+(c-L),M=v+b,c=M-v,N[2]=v-(M-c)+(b-c),N[3]=M;const U=E(j,I,4,N,P);return P[U-1]}(t,e,n,r,i,o,u)}const O=(t,e)=>t.x*e.y-t.y*e.x,L=(t,e)=>t.x*e.x+t.y*e.y,$=(t,e,n)=>{const r=A(t.x,t.y,e.x,e.y,n.x,n.y);return r>0?-1:r<0?1:0},M=t=>Math.sqrt(L(t,t)),z=(t,e,n)=>{const r={x:e.x-t.x,y:e.y-t.y},i={x:n.x-t.x,y:n.y-t.y};return O(i,r)/M(i)/M(r)},B=(t,e,n)=>{const r={x:e.x-t.x,y:e.y-t.y},i={x:n.x-t.x,y:n.y-t.y};return L(i,r)/M(i)/M(r)},G=(t,e,n)=>0===e.y?null:{x:t.x+e.x/e.y*(n-t.y),y:n},T=(t,e,n)=>0===e.x?null:{x:n,y:t.y+e.y/e.x*(n-t.x)};class q{static compare(t,e){const n=q.comparePoints(t.point,e.point);return 0!==n?n:(t.point!==e.point&&t.link(e),t.isLeft!==e.isLeft?t.isLeft?1:-1:F.compare(t.segment,e.segment))}static comparePoints(t,e){return t.x<e.x?-1:t.x>e.x?1:t.y<e.y?-1:t.y>e.y?1:0}constructor(t,e){void 0===t.events?t.events=[this]:t.events.push(this),this.point=t,this.isLeft=e}link(t){if(t.point===this.point)throw new Error("Tried to link already linked events");const e=t.point.events;for(let t=0,n=e.length;t<n;t++){const n=e[t];this.point.events.push(n),n.point=this.point}this.checkForConsuming()}checkForConsuming(){const t=this.point.events.length;for(let e=0;e<t;e++){const n=this.point.events[e];if(void 0===n.segment.consumedBy)for(let r=e+1;r<t;r++){const t=this.point.events[r];void 0===t.consumedBy&&(n.otherSE.point.events===t.otherSE.point.events&&n.segment.consume(t.segment))}}}getAvailableLinkedEvents(){const t=[];for(let e=0,n=this.point.events.length;e<n;e++){const n=this.point.events[e];n!==this&&!n.segment.ringOut&&n.segment.isInResult()&&t.push(n)}return t}getLeftmostComparator(t){const e=new Map,n=n=>{const r=n.otherSE;e.set(n,{sine:z(this.point,t.point,r.point),cosine:B(this.point,t.point,r.point)})};return(t,r)=>{e.has(t)||n(t),e.has(r)||n(r);const{sine:i,cosine:o}=e.get(t),{sine:s,cosine:l}=e.get(r);return i>=0&&s>=0?o<l?1:o>l?-1:0:i<0&&s<0?o<l?-1:o>l?1:0:s<i?-1:s>i?1:0}}}let C=0;class F{static compare(t,e){const n=t.leftSE.point.x,r=e.leftSE.point.x,i=t.rightSE.point.x,o=e.rightSE.point.x;if(o<n)return 1;if(i<r)return-1;const s=t.leftSE.point.y,l=e.leftSE.point.y,h=t.rightSE.point.y,u=e.rightSE.point.y;if(n<r){if(l<s&&l<h)return 1;if(l>s&&l>h)return-1;const n=t.comparePoint(e.leftSE.point);if(n<0)return 1;if(n>0)return-1;const r=e.comparePoint(t.rightSE.point);return 0!==r?r:-1}if(n>r){if(s<l&&s<u)return-1;if(s>l&&s>u)return 1;const n=e.comparePoint(t.leftSE.point);if(0!==n)return n;const r=t.comparePoint(e.rightSE.point);return r<0?1:r>0?-1:1}if(s<l)return-1;if(s>l)return 1;if(i<o){const n=e.comparePoint(t.rightSE.point);if(0!==n)return n}if(i>o){const n=t.comparePoint(e.rightSE.point);if(n<0)return 1;if(n>0)return-1}if(i!==o){const t=h-s,e=i-n,f=u-l,c=o-r;if(t>e&&f<c)return 1;if(t<e&&f>c)return-1}return i>o?1:i<o||h<u?-1:h>u?1:t.id<e.id?-1:t.id>e.id?1:0}constructor(t,e,n,r){this.id=++C,this.leftSE=t,t.segment=this,t.otherSE=e,this.rightSE=e,e.segment=this,e.otherSE=t,this.rings=n,this.windings=r}static fromRing(t,e,n){let r,i,o;const s=q.comparePoints(t,e);if(s<0)r=t,i=e,o=1;else{if(!(s>0))throw new Error(`Tried to create degenerate segment at [${t.x}, ${t.y}]`);r=e,i=t,o=-1}const l=new q(r,!0),h=new q(i,!1);return new F(l,h,[n],[o])}replaceRightSE(t){this.rightSE=t,this.rightSE.segment=this,this.rightSE.otherSE=this.leftSE,this.leftSE.otherSE=this.rightSE}bbox(){const t=this.leftSE.point.y,e=this.rightSE.point.y;return{ll:{x:this.leftSE.point.x,y:t<e?t:e},ur:{x:this.rightSE.point.x,y:t>e?t:e}}}vector(){return{x:this.rightSE.point.x-this.leftSE.point.x,y:this.rightSE.point.y-this.leftSE.point.y}}isAnEndpoint(t){return t.x===this.leftSE.point.x&&t.y===this.leftSE.point.y||t.x===this.rightSE.point.x&&t.y===this.rightSE.point.y}comparePoint(t){if(this.isAnEndpoint(t))return 0;const e=this.leftSE.point,n=this.rightSE.point,r=this.vector();if(e.x===n.x)return t.x===e.x?0:t.x<e.x?1:-1;const i=(t.y-e.y)/r.y,o=e.x+i*r.x;if(t.x===o)return 0;const s=(t.x-e.x)/r.x,l=e.y+s*r.y;return t.y===l?0:t.y<l?-1:1}getIntersection(t){const e=this.bbox(),n=t.bbox(),r=p(e,n);if(null===r)return null;const i=this.leftSE.point,o=this.rightSE.point,s=t.leftSE.point,l=t.rightSE.point,h=c(e,s)&&0===this.comparePoint(s),u=c(n,i)&&0===t.comparePoint(i),f=c(e,l)&&0===this.comparePoint(l),g=c(n,o)&&0===t.comparePoint(o);if(u&&h)return g&&!f?o:!g&&f?l:null;if(u)return f&&i.x===l.x&&i.y===l.y?null:i;if(h)return g&&o.x===s.x&&o.y===s.y?null:s;if(g&&f)return null;if(g)return o;if(f)return l;const a=((t,e,n,r)=>{if(0===e.x)return T(n,r,t.x);if(0===r.x)return T(t,e,n.x);if(0===e.y)return G(n,r,t.y);if(0===r.y)return G(t,e,n.y);const i=O(e,r);if(0==i)return null;const o={x:n.x-t.x,y:n.y-t.y},s=O(o,e)/i,l=O(o,r)/i;return{x:(t.x+l*e.x+(n.x+s*r.x))/2,y:(t.y+l*e.y+(n.y+s*r.y))/2}})(i,this.vector(),s,t.vector());return null===a?null:c(r,a)?b.round(a.x,a.y):null}split(t){const e=[],n=void 0!==t.events,r=new q(t,!0),i=new q(t,!1),o=this.rightSE;this.replaceRightSE(i),e.push(i),e.push(r);const s=new F(r,o,this.rings.slice(),this.windings.slice());return q.comparePoints(s.leftSE.point,s.rightSE.point)>0&&s.swapEvents(),q.comparePoints(this.leftSE.point,this.rightSE.point)>0&&this.swapEvents(),n&&(r.checkForConsuming(),i.checkForConsuming()),e}swapEvents(){const t=this.rightSE;this.rightSE=this.leftSE,this.leftSE=t,this.leftSE.isLeft=!0,this.rightSE.isLeft=!1;for(let t=0,e=this.windings.length;t<e;t++)this.windings[t]*=-1}consume(t){let e=this,n=t;for(;e.consumedBy;)e=e.consumedBy;for(;n.consumedBy;)n=n.consumedBy;const r=F.compare(e,n);if(0!==r){if(r>0){const t=e;e=n,n=t}if(e.prev===n){const t=e;e=n,n=t}for(let t=0,r=n.rings.length;t<r;t++){const r=n.rings[t],i=n.windings[t],o=e.rings.indexOf(r);-1===o?(e.rings.push(r),e.windings.push(i)):e.windings[o]+=i}n.rings=null,n.windings=null,n.consumedBy=e,n.leftSE.consumedBy=e.leftSE,n.rightSE.consumedBy=e.rightSE}}prevInResult(){return void 0!==this._prevInResult||(this.prev?this.prev.isInResult()?this._prevInResult=this.prev:this._prevInResult=this.prev.prevInResult():this._prevInResult=null),this._prevInResult}beforeState(){if(void 0!==this._beforeState)return this._beforeState;if(this.prev){const t=this.prev.consumedBy||this.prev;this._beforeState=t.afterState()}else this._beforeState={rings:[],windings:[],multiPolys:[]};return this._beforeState}afterState(){if(void 0!==this._afterState)return this._afterState;const t=this.beforeState();this._afterState={rings:t.rings.slice(0),windings:t.windings.slice(0),multiPolys:[]};const e=this._afterState.rings,n=this._afterState.windings,r=this._afterState.multiPolys;for(let t=0,r=this.rings.length;t<r;t++){const r=this.rings[t],i=this.windings[t],o=e.indexOf(r);-1===o?(e.push(r),n.push(i)):n[o]+=i}const i=[],o=[];for(let t=0,r=e.length;t<r;t++){if(0===n[t])continue;const r=e[t],s=r.poly;if(-1===o.indexOf(s))if(r.isExterior)i.push(s);else{-1===o.indexOf(s)&&o.push(s);const t=i.indexOf(r.poly);-1!==t&&i.splice(t,1)}}for(let t=0,e=i.length;t<e;t++){const e=i[t].multiPoly;-1===r.indexOf(e)&&r.push(e)}return this._afterState}isInResult(){if(this.consumedBy)return!1;if(void 0!==this._isInResult)return this._isInResult;const t=this.beforeState().multiPolys,e=this.afterState().multiPolys;switch(H.type){case"union":{const n=0===t.length,r=0===e.length;this._isInResult=n!==r;break}case"intersection":{let n,r;t.length<e.length?(n=t.length,r=e.length):(n=e.length,r=t.length),this._isInResult=r===H.numMultiPolys&&n<r;break}case"xor":{const n=Math.abs(t.length-e.length);this._isInResult=n%2==1;break}case"difference":{const n=t=>1===t.length&&t[0].isSubject;this._isInResult=n(t)!==n(e);break}default:throw new Error(`Unrecognized operation type found ${H.type}`)}return this._isInResult}}class j{constructor(t,e,n){if(!Array.isArray(t)||0===t.length)throw new Error("Input geometry is not a valid Polygon or MultiPolygon");if(this.poly=e,this.isExterior=n,this.segments=[],"number"!=typeof t[0][0]||"number"!=typeof t[0][1])throw new Error("Input geometry is not a valid Polygon or MultiPolygon");const r=b.round(t[0][0],t[0][1]);this.bbox={ll:{x:r.x,y:r.y},ur:{x:r.x,y:r.y}};let i=r;for(let e=1,n=t.length;e<n;e++){if("number"!=typeof t[e][0]||"number"!=typeof t[e][1])throw new Error("Input geometry is not a valid Polygon or MultiPolygon");let n=b.round(t[e][0],t[e][1]);n.x===i.x&&n.y===i.y||(this.segments.push(F.fromRing(i,n,this)),n.x<this.bbox.ll.x&&(this.bbox.ll.x=n.x),n.y<this.bbox.ll.y&&(this.bbox.ll.y=n.y),n.x>this.bbox.ur.x&&(this.bbox.ur.x=n.x),n.y>this.bbox.ur.y&&(this.bbox.ur.y=n.y),i=n)}r.x===i.x&&r.y===i.y||this.segments.push(F.fromRing(i,r,this))}getSweepEvents(){const t=[];for(let e=0,n=this.segments.length;e<n;e++){const n=this.segments[e];t.push(n.leftSE),t.push(n.rightSE)}return t}}class U{constructor(t,e){if(!Array.isArray(t))throw new Error("Input geometry is not a valid Polygon or MultiPolygon");this.exteriorRing=new j(t[0],this,!0),this.bbox={ll:{x:this.exteriorRing.bbox.ll.x,y:this.exteriorRing.bbox.ll.y},ur:{x:this.exteriorRing.bbox.ur.x,y:this.exteriorRing.bbox.ur.y}},this.interiorRings=[];for(let e=1,n=t.length;e<n;e++){const n=new j(t[e],this,!1);n.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=n.bbox.ll.x),n.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=n.bbox.ll.y),n.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=n.bbox.ur.x),n.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=n.bbox.ur.y),this.interiorRings.push(n)}this.multiPoly=e}getSweepEvents(){const t=this.exteriorRing.getSweepEvents();for(let e=0,n=this.interiorRings.length;e<n;e++){const n=this.interiorRings[e].getSweepEvents();for(let e=0,r=n.length;e<r;e++)t.push(n[e])}return t}}class Y{constructor(t,e){if(!Array.isArray(t))throw new Error("Input geometry is not a valid Polygon or MultiPolygon");try{"number"==typeof t[0][0][0]&&(t=[t])}catch(t){}this.polys=[],this.bbox={ll:{x:Number.POSITIVE_INFINITY,y:Number.POSITIVE_INFINITY},ur:{x:Number.NEGATIVE_INFINITY,y:Number.NEGATIVE_INFINITY}};for(let e=0,n=t.length;e<n;e++){const n=new U(t[e],this);n.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=n.bbox.ll.x),n.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=n.bbox.ll.y),n.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=n.bbox.ur.x),n.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=n.bbox.ur.y),this.polys.push(n)}this.isSubject=e}getSweepEvents(){const t=[];for(let e=0,n=this.polys.length;e<n;e++){const n=this.polys[e].getSweepEvents();for(let e=0,r=n.length;e<r;e++)t.push(n[e])}return t}}class V{static factory(t){const e=[];for(let n=0,r=t.length;n<r;n++){const r=t[n];if(!r.isInResult()||r.ringOut)continue;let i=null,o=r.leftSE,s=r.rightSE;const l=[o],h=o.point,u=[];for(;i=o,o=s,l.push(o),o.point!==h;)for(;;){const t=o.getAvailableLinkedEvents();if(0===t.length){const t=l[0].point,e=l[l.length-1].point;throw new Error(`Unable to complete output ring starting at [${t.x}, ${t.y}]. Last matching segment found ends at [${e.x}, ${e.y}].`)}if(1===t.length){s=t[0].otherSE;break}let n=null;for(let t=0,e=u.length;t<e;t++)if(u[t].point===o.point){n=t;break}if(null!==n){const t=u.splice(n)[0],r=l.splice(t.index);r.unshift(r[0].otherSE),e.push(new V(r.reverse()));continue}u.push({index:l.length,point:o.point});const r=o.getLeftmostComparator(i);s=t.sort(r)[0].otherSE;break}e.push(new V(l))}return e}constructor(t){this.events=t;for(let e=0,n=t.length;e<n;e++)t[e].segment.ringOut=this;this.poly=null}getGeom(){let t=this.events[0].point;const e=[t];for(let n=1,r=this.events.length-1;n<r;n++){const r=this.events[n].point,i=this.events[n+1].point;0!==$(r,t,i)&&(e.push(r),t=r)}if(1===e.length)return null;const n=e[0],r=e[1];0===$(n,t,r)&&e.shift(),e.push(e[0]);const i=this.isExteriorRing()?1:-1,o=this.isExteriorRing()?0:e.length-1,s=this.isExteriorRing()?e.length:-1,l=[];for(let t=o;t!=s;t+=i)l.push([e[t].x,e[t].y]);return l}isExteriorRing(){if(void 0===this._isExteriorRing){const t=this.enclosingRing();this._isExteriorRing=!t||!t.isExteriorRing()}return this._isExteriorRing}enclosingRing(){return void 0===this._enclosingRing&&(this._enclosingRing=this._calcEnclosingRing()),this._enclosingRing}_calcEnclosingRing(){let t=this.events[0];for(let e=1,n=this.events.length;e<n;e++){const n=this.events[e];q.compare(t,n)>0&&(t=n)}let e=t.segment.prevInResult(),n=e?e.prevInResult():null;for(;;){if(!e)return null;if(!n)return e.ringOut;if(n.ringOut!==e.ringOut)return n.ringOut.enclosingRing()!==e.ringOut?e.ringOut:e.ringOut.enclosingRing();e=n.prevInResult(),n=e?e.prevInResult():null}}}class X{constructor(t){this.exteriorRing=t,t.poly=this,this.interiorRings=[]}addInterior(t){this.interiorRings.push(t),t.poly=this}getGeom(){const t=[this.exteriorRing.getGeom()];if(null===t[0])return null;for(let e=0,n=this.interiorRings.length;e<n;e++){const n=this.interiorRings[e].getGeom();null!==n&&t.push(n)}return t}}class Q{constructor(t){this.rings=t,this.polys=this._composePolys(t)}getGeom(){const t=[];for(let e=0,n=this.polys.length;e<n;e++){const n=this.polys[e].getGeom();null!==n&&t.push(n)}return t}_composePolys(t){const e=[];for(let n=0,r=t.length;n<r;n++){const r=t[n];if(!r.poly)if(r.isExteriorRing())e.push(new X(r));else{const t=r.enclosingRing();t.poly||e.push(new X(t)),t.poly.addInterior(r)}}return e}}class W{constructor(t){let e=arguments.length>1&&void 0!==arguments[1]?arguments[1]:F.compare;this.queue=t,this.tree=new l(e),this.segments=[]}process(t){const e=t.segment,n=[];if(t.consumedBy)return t.isLeft?this.queue.remove(t.otherSE):this.tree.remove(e),n;const r=t.isLeft?this.tree.add(e):this.tree.find(e);if(!r)throw new Error(`Unable to find segment #${e.id} [${e.leftSE.point.x}, ${e.leftSE.point.y}] -> [${e.rightSE.point.x}, ${e.rightSE.point.y}] in SweepLine tree.`);let i,o,s=r,l=r;for(;void 0===i;)s=this.tree.prev(s),null===s?i=null:void 0===s.key.consumedBy&&(i=s.key);for(;void 0===o;)l=this.tree.next(l),null===l?o=null:void 0===l.key.consumedBy&&(o=l.key);if(t.isLeft){let r=null;if(i){const t=i.getIntersection(e);if(null!==t&&(e.isAnEndpoint(t)||(r=t),!i.isAnEndpoint(t))){const e=this._splitSafely(i,t);for(let t=0,r=e.length;t<r;t++)n.push(e[t])}}let s=null;if(o){const t=o.getIntersection(e);if(null!==t&&(e.isAnEndpoint(t)||(s=t),!o.isAnEndpoint(t))){const e=this._splitSafely(o,t);for(let t=0,r=e.length;t<r;t++)n.push(e[t])}}if(null!==r||null!==s){let t=null;if(null===r)t=s;else if(null===s)t=r;else{t=q.comparePoints(r,s)<=0?r:s}this.queue.remove(e.rightSE),n.push(e.rightSE);const i=e.split(t);for(let t=0,e=i.length;t<e;t++)n.push(i[t])}n.length>0?(this.tree.remove(e),n.push(t)):(this.segments.push(e),e.prev=i)}else{if(i&&o){const t=i.getIntersection(o);if(null!==t){if(!i.isAnEndpoint(t)){const e=this._splitSafely(i,t);for(let t=0,r=e.length;t<r;t++)n.push(e[t])}if(!o.isAnEndpoint(t)){const e=this._splitSafely(o,t);for(let t=0,r=e.length;t<r;t++)n.push(e[t])}}}this.tree.remove(e)}return n}_splitSafely(t,e){this.tree.remove(t);const n=t.rightSE;this.queue.remove(n);const r=t.split(e);return r.push(n),void 0===t.consumedBy&&this.tree.add(t),r}}const Z="undefined"!=typeof process&&process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE||1e6,D="undefined"!=typeof process&&process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS||1e6;const H=new class{run(t,e,n){H.type=t,b.reset();const r=[new Y(e,!0)];for(let t=0,e=n.length;t<e;t++)r.push(new Y(n[t],!1));if(H.numMultiPolys=r.length,"difference"===H.type){const t=r[0];let e=1;for(;e<r.length;)null!==p(r[e].bbox,t.bbox)?e++:r.splice(e,1)}if("intersection"===H.type)for(let t=0,e=r.length;t<e;t++){const e=r[t];for(let n=t+1,i=r.length;n<i;n++)if(null===p(e.bbox,r[n].bbox))return[]}const i=new l(q.compare);for(let t=0,e=r.length;t<e;t++){const e=r[t].getSweepEvents();for(let t=0,n=e.length;t<n;t++)if(i.insert(e[t]),i.size>Z)throw new Error("Infinite loop when putting segment endpoints in a priority queue (queue size too big).")}const o=new W(i);let s=i.size,h=i.pop();for(;h;){const t=h.key;if(i.size===s){const e=t.segment;throw new Error(`Unable to pop() ${t.isLeft?"left":"right"} SweepEvent [${t.point.x}, ${t.point.y}] from segment #${e.id} [${e.leftSE.point.x}, ${e.leftSE.point.y}] -> [${e.rightSE.point.x}, ${e.rightSE.point.y}] from queue.`)}if(i.size>Z)throw new Error("Infinite loop when passing sweep line over endpoints (queue size too big).");if(o.segments.length>D)throw new Error("Infinite loop when passing sweep line over endpoints (too many sweep line segments).");const e=o.process(t);for(let t=0,n=e.length;t<n;t++){const n=e[t];void 0===n.consumedBy&&i.insert(n)}s=i.size,h=i.pop()}b.reset();const u=V.factory(o.segments);return new Q(u).getGeom()}};var J={union:function(t){for(var e=arguments.length,n=new Array(e>1?e-1:0),r=1;r<e;r++)n[r-1]=arguments[r];return H.run("union",t,n)},intersection:function(t){for(var e=arguments.length,n=new Array(e>1?e-1:0),r=1;r<e;r++)n[r-1]=arguments[r];return H.run("intersection",t,n)},xor:function(t){for(var e=arguments.length,n=new Array(e>1?e-1:0),r=1;r<e;r++)n[r-1]=arguments[r];return H.run("xor",t,n)},difference:function(t){for(var e=arguments.length,n=new Array(e>1?e-1:0),r=1;r<e;r++)n[r-1]=arguments[r];return H.run("difference",t,n)}};return J}));



/* ===== PBR-GIS edisi Supabase — lapisan data pengganti Google Sheets (dijalankan di iframe mesin) =====
 * Kode server .gs dipakai APA ADANYA untuk logika bisnis & perhitungan (identik dengan versi Sheets).
 * Bedanya: tabel dibaca dari memori (diisi penghubung dari Supabase) dan setiap perubahan dicatat
 * sebagai "ops" yang dikirim penghubung ke RPC pbr_apply (satu transaksi, diperiksa ulang database). */
var __T = {}, __OPS = [], __UNDO = {}, __MISSED = [], __SUPA = {}, __KNOWN = {};
function __snap(n) { if (__UNDO[n] === undefined) __UNDO[n] = __T[n] ? __T[n].slice() : null; }
function __clone(o) { var x = {}; Object.keys(o).forEach(function (k) { if (k !== '_row') x[k] = o[k]; }); return x; }
function __val(v) { if (v === undefined || v === null) return ''; if (v instanceof Date) return v.toISOString(); if (typeof v === 'object') return JSON.stringify(v); return v; }
ss_ = function () { return { getId: function () { return __SUPA.org || 'supabase'; }, getSheets: function () { return []; }, getSheetByName: function () { return null; } }; };
sh_ = function (n) { throw new Error('Lembar ' + n + ' tidak tersedia di edisi Supabase'); };
header_ = function (n) { return SCHEMA[n] || []; };
rows_ = function (n) {
  if (n === 'Users') return __T.Users || [];
  if (n === 'Sessions' || n === 'Chunks') return [];
  if (!__T[n]) { if (__KNOWN[n] && __MISSED.indexOf(n) < 0) __MISSED.push(n); return []; }
  return __T[n];
};
invalidate_ = function () { };
putBig_ = function (v) { return v === null || v === undefined ? '' : (typeof v === 'string' ? v : JSON.stringify(v)); };
getBig_ = function (v) { return v; };
dropBig_ = function () { };
txt_ = function (v) { return v; };
withLock_ = function (fn) { return fn(); };
function __norm(name, obj) { var o = {}; (SCHEMA[name] || Object.keys(obj)).forEach(function (c) { if (obj[c] !== undefined) o[c] = __val(obj[c]); }); return o; }
insert_ = function (name, obj, user) {
  obj = obj || {}; var t = now_(), cols = SCHEMA[name];
  if (cols.indexOf('id') >= 0 && !obj.id) obj.id = uuid_();
  if (cols.indexOf('created_at') >= 0) { obj.created_at = obj.created_at || t; obj.updated_at = t; }
  if (user && cols.indexOf('created_by') >= 0) { obj.created_by = user.username; obj.updated_by = user.username; }
  if (cols.indexOf('status') >= 0 && !obj.status) obj.status = 'ACTIVE';
  var row = __norm(name, obj);
  __snap(name); if (!__T[name]) __T[name] = []; __T[name].push(row);
  __OPS.push({ sheet: name, op: 'ins', row: row });
  return obj;
};
insertMany_ = function (name, list, user) { list.forEach(function (o) { insert_(name, o, user); }); return list; };
update_ = function (name, id, patch, user) {
  var cur = byId_(name, id); if (!cur) throw new Error('Data tidak ditemukan (' + name + ')');
  var next = __clone(cur), cols = SCHEMA[name];
  Object.keys(patch).forEach(function (k) { if (cols.indexOf(k) < 0 || k === 'id' || k === 'created_at' || k === 'created_by') return; next[k] = __val(patch[k]); });
  if (cols.indexOf('updated_at') >= 0) next.updated_at = now_();
  if (user && cols.indexOf('updated_by') >= 0) next.updated_by = user.username;
  __snap(name); var a = __T[name], i = a.indexOf(cur); if (i >= 0) a[i] = next; else a.push(next);
  __OPS.push({ sheet: name, op: 'upd', row: next, base: cur.updated_at || '' });
  return next;
};
hardDelete_ = function (name, id) {
  var cur = byId_(name, id); if (!cur) return;
  __snap(name); __T[name] = __T[name].filter(function (r) { return r !== cur; });
  __OPS.push({ sheet: name, op: 'del', row: { id: cur.id } });
};
setting_ = function (key, dflt) { var r = rows_('Settings'); for (var i = 0; i < r.length; i++) if (r[i].key === key) { var v = r[i].value; return v === '' || v === null || v === undefined ? dflt : v; } return dflt; };
setSetting_ = function (key, val, user) {
  var v = val === null || val === undefined ? '' : String(val); __snap('Settings'); if (!__T.Settings) __T.Settings = [];
  var r = __T.Settings.filter(function (x) { return x.key === key; })[0];
  if (r) { var i = __T.Settings.indexOf(r); __T.Settings[i] = { key: key, value: v, updated_at: now_(), updated_by: user ? user.username : '' }; }
  else __T.Settings.push({ key: key, value: v, updated_at: now_(), updated_by: user ? user.username : '' });
  __OPS.push({ sheet: 'Settings', op: 'set', row: { key: key, value: v } });
};
audit_ = function (u, action, entity, id, detail) {
  try { insert_('Audit', { id: uuid_(), ts: now_(), user_id: u ? (u.id || '') : '', username: u ? (u.username || '') : 'system', action: action, entity: entity || '', entity_id: id || '', detail: String(detail || '').substr(0, 4000) }); } catch (e) { }
};
session_ = function () {
  var u = byId_('Users', __SUPA.uid);
  if (!u || u.status !== 'ACTIVE') throw new Error('AUTH: Sesi berakhir atau akses dinonaktifkan, silakan masuk kembali');
  return u;
};
licenseStatus_ = function () { return __SUPA.lic || { valid: false, plan: 'NONE', label: 'Belum berlangganan', reason: 'Lisensi PBR-GIS belum aktif', users: 0, estates: 0, ha: 0, modules: [] }; };
licenseCompute_ = licenseStatus_;
installDate_ = function () { return now_(); };
capacity_ = function () { var used = 0, sh = Object.keys(__T).map(function (n) { used += __T[n].length; return { name: n, rows: __T[n].length, cells: 0 }; }); return { used: used, limit: 0, pct: 0, sheets: sh, supabase: true }; };
maintenance_ = function () { return { archived: 0, capacity: capacity_() }; };
(function () { var no = function () { throw new Error('Aksi ini ditangani Platform Inti (Supabase Auth)'); }; login_ = no; logout_ = no; changePassword_ = no; setPhoto_ = no; userSave_ = no; userReset_ = no; licenseSet_ = function () { throw new Error('Lisensi PBR-GIS dikelola di Platform Inti (tabel licenses).'); }; })();
/* ---- dipanggil penghubung (supa-api.js) ---- */
function __setKnown(json) { __KNOWN = {}; JSON.parse(json).forEach(function (n) { __KNOWN[n] = 1; }); }
function __setTable(name, json) { __T[name] = JSON.parse(json); }
function __merge(name, json) {
  var d = JSON.parse(json), t = __T[name]; if (!t) { __T[name] = d.rows; return; }
  var idx = {}; t.forEach(function (r, i) { idx[r.id] = i; });
  d.rows.forEach(function (r) { if (idx[r.id] !== undefined) t[idx[r.id]] = r; else { idx[r.id] = t.length; t.push(r); } });
  if (d.deleted && d.deleted.length) { var del = {}; d.deleted.forEach(function (x) { del[x] = 1; }); __T[name] = t.filter(function (r) { return !del[r.id]; }); }
}
function __setSession(json) { var s = JSON.parse(json); Object.keys(s).forEach(function (k) { __SUPA[k] = s[k]; }); if (s.users) __T.Users = s.users; }
function __stamp(json) { var m = JSON.parse(json); Object.keys(m).forEach(function (sh) { (__T[sh] || []).forEach(function (r) { if (m[sh][r.id]) r.updated_at = m[sh][r.id]; }); }); }
function __clearAll() { __T = {}; __SUPA = {}; __OPS = []; __UNDO = {}; }
function __loaded() { return JSON.stringify(Object.keys(__T)); }
function __undo() { Object.keys(__UNDO).forEach(function (n) { if (__UNDO[n]) __T[n] = __UNDO[n]; else delete __T[n]; }); __UNDO = {}; __OPS = []; }
function __commit() { __UNDO = {}; __OPS = []; }
function __run(action, payload) {
  __undo(); __MISSED = []; __MEMO = {}; __GEO = null;
  var s = api(action, 'supabase', payload ? JSON.parse(payload) : {});
  return JSON.stringify({ s: s, missed: __MISSED.slice(), ops: __OPS.slice() });
}
window.__engineReady = true;
