/* 14.12.2026 – the programs to download on kol-toda.co.il (user: a count of who downloads, no names; and a place to write
   comments, ideas and improvements, private to the owner).
   On a program's page:  <script src="/teacher-tools/app-feedback.js" data-app="screen-translate" data-name="תרגום המסך" defer></script>
   1. A click on a download link (.zip .exe .apk .msi, or GitHub releases) sends +1 to kol-bot /dl/<app> (count only, no details).
   2. A box "רעיון, תקלה או הצעה לשיפור?" is added before the signature box (.sig) / the footer. It posts to kol-bot /notes
      (game "apps", item = the app); C:\Users\User\torah-game\notes\apps_mail.py mails them to the owner every evening.
   The central page /teacher-tools/feedback/ uses the box with a program list (data-pick="1"). */
(function () {
  var me = document.currentScript, BASE = "https://kol-bot.kol-bot.workers.dev";
  var app = me.getAttribute("data-app") || "general", name = me.getAttribute("data-name") || "";
  var DL = /\.(zip|exe|apk|msi)(\?|#|$)|\/releases\/download\//i;

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || !DL.test(a.href)) return;
    var which = a.getAttribute("data-app") || app;
    try { navigator.sendBeacon(BASE + "/dl/" + which, ""); } catch (_) {}
  }, true);

  function box() {
    var css = "#kfb{position:relative;overflow:hidden;max-width:760px;margin:26px auto 18px;padding:18px 20px;border-radius:14px;background:#f3f7ff;border:1px solid #c9d8f5;" +
      "font-size:16px;line-height:1.6;direction:rtl;text-align:right;color:#1d2433}" +
      "#kfb h3{margin:0 0 6px;font-size:19px}#kfb p{margin:0 0 10px;color:#4a5468;font-size:14.5px}" +
      "#kfb textarea,#kfb input,#kfb select{width:100%;box-sizing:border-box;border:1px solid #b9c6de;border-radius:9px;padding:9px 11px;" +
      "font:inherit;background:#fff;color:#1d2433;margin:0 0 8px}#kfb textarea{min-height:96px;resize:vertical}" +
      "#kfb .row{display:flex;gap:8px;flex-wrap:wrap}#kfb .row input{flex:1 1 200px}" +
      "#kfb button{background:#2456c9;color:#fff;border:0;border-radius:9px;padding:9px 22px;font:inherit;font-weight:700;cursor:pointer}" +
      "#kfb button:disabled{opacity:.6;cursor:default}#kfb .msg{margin-inline-start:10px;font-weight:700}" +
      "@media (prefers-color-scheme:dark){#kfb{background:#1b2333;border-color:#34425e;color:#e6ebf5}#kfb p{color:#aab4c8}" +
      "#kfb textarea,#kfb input,#kfb select{background:#111827;color:#e6ebf5;border-color:#3b4a66}}";
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var pick = me.getAttribute("data-pick") === "1";
    var d = document.createElement("section"); d.id = "kfb";
    d.innerHTML = "<h3>💬 רעיון, תקלה או הצעה לשיפור?</h3>" +
      "<p>כתבו לנו מה עבד, מה לא עבד ומה הייתם רוצים שיהיה" + (name && !pick ? " ב" + name : "") +
      ". ההודעה מגיעה ישירות ליהודה ולא מתפרסמת.</p>" +
      (pick ? "<select id='kfb-app'></select>" : "") +
      "<textarea id='kfb-t' maxlength='2000' placeholder='מה תרצו לספר?'></textarea>" +
      "<div class='row'><input id='kfb-n' maxlength='40' placeholder='שם (לא חובה)'>" +
      "<input id='kfb-e' maxlength='60' type='email' dir='ltr' placeholder='מייל לתשובה (לא חובה)'></div>" +
      "<input id='kfb-hp' tabindex='-1' autocomplete='off' style='position:absolute;top:0;right:0;width:1px;height:1px;padding:0;border:0;margin:0;opacity:0;pointer-events:none' aria-hidden='true'>" +
      "<button id='kfb-b' type='button'>שליחה</button><span class='msg' id='kfb-m' role='status'></span>";
    var at = document.querySelector(".sig") || document.querySelector("footer");
    if (at) at.parentNode.insertBefore(d, at); else document.body.appendChild(d);
    if (pick) {
      var sel = d.querySelector("#kfb-app"), list = window.KFB_APPS || [];
      sel.innerHTML = "<option value=''>על איזו תוכנה? (לא חובה)</option>" + list.map(function (x) {
        return "<option value='" + x[0] + "'>" + x[1] + "</option>"; }).join("") + "<option value='general'>כללי / רעיון לתוכנה חדשה</option>";
    }
    d.querySelector("#kfb-b").onclick = function () {
      var t = d.querySelector("#kfb-t").value.trim(), m = d.querySelector("#kfb-m"), b = this;
      if (t.length < 2) { m.textContent = "כתבו כמה מילים 🙂"; return; }
      var a = app, an = name;
      if (pick) { var s = d.querySelector("#kfb-app"); a = s.value || "general"; an = s.value ? s.options[s.selectedIndex].text : ""; }
      var who = d.querySelector("#kfb-n").value.trim(), mail = d.querySelector("#kfb-e").value.trim();
      b.disabled = true; m.textContent = "שולח…";
      fetch(BASE + "/notes", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({
        game: "apps", item: a, item_text: an, page: location.href, text: t,
        name: (who + (mail ? " | " + mail : "")).slice(0, 80), hp: d.querySelector("#kfb-hp").value})})
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.ok) { m.textContent = "תודה! ההודעה נשלחה ✔"; d.querySelector("#kfb-t").value = ""; }
          else { m.textContent = "לא נשלח, נסו שוב מאוחר יותר"; b.disabled = false; }
        }).catch(function () { m.textContent = "אין חיבור, נסו שוב"; b.disabled = false; });
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", box); else box();
})();
