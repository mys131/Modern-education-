/* عميل Supabase مبسّط (حسابات المدارس والباص). المفتاح هنا عام ومخصص للواجهات. */
(function () {
  var URL_ = "https://lndadvmvyvzltbafkzwc.supabase.co", KEY = "sb_publishable_dyrl6qR8c8H92PMDATaTAw_79LrylrZ";
  var DOM = "users.modern.local", SK = "mp_sb_session";
  function load() { try { return JSON.parse(localStorage.getItem(SK) || "null"); } catch (e) { return null; } }
  function save(s) { try { if (s) localStorage.setItem(SK, JSON.stringify(s)); else localStorage.removeItem(SK); } catch (e) {} }
  function msg(j, fb) {
    var m = (j && (j.error_description || j.msg || j.message || j.error)) || "";
    if (/invalid.*(credentials|login)/i.test(m)) return "اسم المستخدم أو كلمة المرور غير صحيحة";
    if (/should be different|same password/i.test(m)) return "اختر كلمة مرور مختلفة عن الحالية";
    if (/at least|weak|short/i.test(m)) return "كلمة المرور ضعيفة. استخدم ٨ أحرف على الأقل";
    return m || fb || "تعذّر التنفيذ";
  }
  /* انقطاع النت أو عطل الخادم: خطأ عليه علامة offline حتى لا نُخرج صاحب الحساب */
  function off() { var e = new Error("لا يوجد اتصال بالإنترنت. حاول مرة أخرى"); e.offline = true; return e; }
  async function net(u, o) { var r; try { r = await fetch(u, o); } catch (x) { throw off(); } if (r.status >= 500 || r.status === 429) throw off(); return r; }
  async function tok(grant, body) {
    var r = await net(URL_ + "/auth/v1/token?grant_type=" + grant, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(msg(j, "تعذّر تسجيل الدخول"));
    var s = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 30) * 1000 };
    save(s); return s;
  }
  async function session() {
    var s = load(); if (!s) return null;
    if (Date.now() > s.exp) { try { s = await tok("refresh_token", { refresh_token: s.refresh }); } catch (e) { if (e.offline) throw e; save(null); return null; } }
    return s;
  }
  async function call(method, path, body) {
    var s = await session(); if (!s) throw new Error("انتهت الجلسة. سجّل الدخول من جديد");
    var h = { apikey: KEY, Authorization: "Bearer " + s.access };
    if (body !== undefined) { h["Content-Type"] = "application/json"; h.Prefer = "return=representation"; }
    var r = await net(URL_ + "/rest/v1/" + path, { method: method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined });
    var j = await r.json().catch(function () { return []; });
    if (!r.ok) throw new Error(msg(j, "تعذّر تنفيذ الطلب")); return j;
  }
  function rest(path) { return call("GET", path); }
  window.SB = {
    ready: true,
    has: function () { return !!load(); },
    login: function (u, p) { var e = String(u).trim().toLowerCase(); return tok("password", { email: e.indexOf("@") >= 0 ? e : e + "@" + DOM, password: p }); },
    logout: function () { var s = load(); save(null); if (s) fetch(URL_ + "/auth/v1/logout", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + s.access } }).catch(function () {}); },
    me: async function () { var a = await rest("my_access?select=*"); return a[0] || null; },
    team: function () { return rest("profiles?select=id,username,display_name,role,active&order=role.asc,username.asc"); },
    schools: function () { return rest("schools?select=*&order=created_at.desc"); },
    principals: function () { return rest("profiles?select=id,username,display_name,school_id,active&role=eq.principal"); },
    allProfiles: function () { return rest("profiles?select=school_id,role,active"); },
    get: rest,
    /* آخر دخول لكل حساب في المدرسة (للمدير فقط، والخادم هو من يتحقق) */
    seen: function () { return call("POST", "rpc/school_seen", {}); },
    /* شعار المدرسة: "" لو لا يوجد، وundefined لو تعذّرت القراءة */
    logo: async function () { try { var a = await rest("school_logo?select=img"); return a[0] ? a[0].img : ""; } catch (e) { return undefined; } },
    setLogo: async function (id, img) {
      if (!img) return call("DELETE", "school_logo?school_id=eq." + id);
      var a = await rest("school_logo?select=school_id&school_id=eq." + id);
      return a[0] ? call("PATCH", "school_logo?school_id=eq." + id, { img: img, updated_at: new Date().toISOString() }) : call("POST", "school_logo", { school_id: id, img: img });
    },
    insert: function (table, row) { return call("POST", table, row); },
    update: function (pathWithFilter, row) { return call("PATCH", pathWithFilter, row); },
    fn: async function (body) {
      var s = await session(); if (!s) throw new Error("انتهت الجلسة. سجّل الدخول من جديد");
      var r = await fetch(URL_ + "/functions/v1/manage-user", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + s.access, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok || j.error) throw new Error(msg(j, "تعذّر التنفيذ")); return j;
    },
    remove: async function (ids) {
      var s = await session(); if (!s) throw new Error("انتهت الجلسة. سجّل الدخول من جديد");
      var r = await fetch(URL_ + "/functions/v1/delete-user", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + s.access, "Content-Type": "application/json" }, body: JSON.stringify({ user_ids: [].concat(ids) }) });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok || j.error) throw new Error(msg(j, "تعذّر الحذف")); return j;
    },
    myPassword: async function (p) {
      var s = await session(); if (!s) throw new Error("انتهت الجلسة. سجّل الدخول من جديد");
      var r = await fetch(URL_ + "/auth/v1/user", { method: "PUT", headers: { apikey: KEY, Authorization: "Bearer " + s.access, "Content-Type": "application/json" }, body: JSON.stringify({ password: p }) });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok) throw new Error(msg(j, "تعذّر تغيير كلمة المرور")); return true;
    }
  };
})();
