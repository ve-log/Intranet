/*
 * VE-Log – Benachrichtigung im Portal (zusätzlich zur E-Mail)
 *
 *  • Genehmiger:  Zähler am Menüpunkt „Genehmigungen“ + Hinweis „N Anträge warten auf deine Entscheidung“
 *  • Antragsteller (Mitarbeiter und Gäste): Hinweis, sobald ein Antrag genehmigt oder abgelehnt wurde
 *                (bei Ablehnung mit der Begründung des Genehmigers)
 *
 * Einbindung auf Seiten mit Menü:  <script type="module" src="../../assets/js/approval-badge.js"></script>
 * Nur Anzeige – die eigentliche Berechtigung prüfen die Firebase-Regeln.
 */
import { init, watchApprovals, canDecide } from "./approvals.js";

const TARGET = new URL("../../pages/personal/genehmigungen.html", import.meta.url).href;
const onApprovalPage = /genehmigungen\.html$/.test(location.pathname);

function css() {
  if (document.getElementById("velog-badge-css")) return;
  const st = document.createElement("style"); st.id = "velog-badge-css";
  st.textContent = `
  .velog-badge{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;margin-left:8px;border-radius:999px;background:#d64545;color:#fff;font:700 12px/1 Arial,sans-serif}
  #velogNotice{position:fixed;right:18px;bottom:18px;z-index:9999;max-width:380px;display:grid;gap:10px}
  #velogNotice .card{background:#fff;border:1px solid #e3e5ea;border-left:5px solid #8e2f2b;border-radius:12px;box-shadow:0 8px 28px rgba(20,25,40,.18);padding:14px 16px;font:14px/1.45 Arial,sans-serif;color:#232735}
  #velogNotice .card.ok{border-left-color:#2e7d46}#velogNotice .card.no{border-left-color:#c0392b}
  #velogNotice strong{display:block;margin-bottom:2px}
  #velogNotice .why{margin-top:4px;color:#555;font-size:13px}
  #velogNotice .act{display:flex;gap:8px;margin-top:10px}
  #velogNotice a,#velogNotice button{font:700 13px Arial,sans-serif;border-radius:8px;padding:7px 12px;cursor:pointer;text-decoration:none;border:1px solid #d9dce2;background:#fff;color:#232735}
  #velogNotice a.primary{background:#8e2f2b;border-color:#8e2f2b;color:#fff}`;
  document.head.append(st);
}

function setBadges(n) {
  document.querySelectorAll('a[href*="genehmigungen.html"]').forEach((a) => {
    if (a.closest("#velogNotice")) return;
    a.querySelectorAll(".velog-badge").forEach((b) => b.remove());
    if (n > 0) {
      const b = document.createElement("span"); b.className = "velog-badge";
      b.textContent = String(n); b.title = n + " offen"; b.setAttribute("aria-label", n + " offene Anträge");
      a.append(b);
    }
  });
}

function notice(items) {
  let box = document.getElementById("velogNotice");
  if (!items.length) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement("div"); box.id = "velogNotice"; box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite"); document.body.append(box); }
  box.replaceChildren();
  items.forEach((it) => {
    const card = document.createElement("div"); card.className = "card " + (it.kind || "");
    const t = document.createElement("strong"); t.textContent = it.title; card.append(t);
    if (it.text) { const p = document.createElement("div"); p.textContent = it.text; card.append(p); }
    if (it.why) { const w = document.createElement("div"); w.className = "why"; w.textContent = "Begründung: " + it.why; card.append(w); }
    const act = document.createElement("div"); act.className = "act";
    const go = document.createElement("a"); go.className = "primary"; go.href = TARGET; go.textContent = it.button || "Ansehen"; act.append(go);
    const x = document.createElement("button"); x.type = "button"; x.textContent = "Später";
    x.onclick = () => { if (it.onDismiss) it.onDismiss(); card.remove(); if (!box.children.length) box.remove(); };
    act.append(x); card.append(act); box.append(card);
  });
}

if (window.VELOG_FIREBASE_CONFIG) init({
  redirect: false, allowGuest: true, onDenied: () => {},
  onReady: (ctx) => {
    css();
    const key = "velog:approvalSeen:" + ctx.user.uid;
    let seen = 0;
    try { seen = Number(localStorage.getItem(key) || 0); } catch (e) { /* ohne Speicher: nur Zähler */ }
    if (!seen) { seen = Date.now(); try { localStorage.setItem(key, String(seen)); } catch (e) { /* egal */ } }
    const markSeen = () => { seen = Date.now(); try { localStorage.setItem(key, String(seen)); } catch (e) { /* egal */ } };
    if (onApprovalPage) markSeen();

    watchApprovals(ctx, (list) => {
      const open = list.filter((a) => canDecide(ctx, a));
      setBadges(open.length);
      if (onApprovalPage) { notice([]); markSeen(); return; }

      const items = [];
      if (open.length) {
        const first = open[0];
        items.push({
          title: open.length === 1 ? "1 Antrag wartet auf deine Entscheidung" : open.length + " Anträge warten auf deine Entscheidung",
          text: (first.person || "Mitarbeiter") + ": " + (first.title || first.type || "") + (open.length > 1 ? " und weitere" : ""),
          button: "Jetzt prüfen",
        });
      }
      list.filter((a) => a.createdBy === ctx.user.uid && (a.status === "approved" || a.status === "rejected")
          && ((a.decision && a.decision.at) || a.updatedAt || 0) > seen)
        .slice(0, 3).forEach((a) => {
          const ok = a.status === "approved", dec = a.decision || {};
          items.push({
            kind: ok ? "ok" : "no",
            title: ok ? "Genehmigt: " + (a.title || a.type) : "Abgelehnt: " + (a.title || a.type),
            text: dec.byName ? "Entschieden von " + dec.byName : "",
            why: ok ? "" : dec.reason, button: "Ansehen", onDismiss: markSeen,
          });
        });
      notice(items);
    }, () => { /* keine Rechte oder offline: stillschweigend ignorieren */ });
  },
});
