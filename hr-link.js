/*
 * VE-Log – blendet den Link „HR-Übersicht“ nur für HR, Buchhaltung und Administratoren ein.
 * Einbindung auf Seiten mit Menü:  <script type="module" src="../../assets/js/hr-link.js"></script>
 * und im Menü:  <a href="../personal/hr-uebersicht.html" data-hr-only style="display:none">…</a>
 * WICHTIG: Das ist nur die Anzeige. Der echte Schutz sind die Firebase-Regeln (hrStaff).
 */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-database.js";

const config = window.VELOG_FIREBASE_CONFIG;
if (config) {
  const app = getApps().length ? getApps()[0] : initializeApp(config);
  const auth = getAuth(app), db = getDatabase(app);
  const stop = onAuthStateChanged(auth, async (user) => {
    if (stop) stop();
    if (!user) return;
    try {
      const role = (await get(ref(db, "roles/" + user.uid))).val();
      let show = role === "admin" || role === "superadmin";
      if (!show) show = (await get(ref(db, "hrStaff/" + user.uid))).val() === true;
      if (!show) show = (await get(ref(db, "accountingStaff/" + user.uid))).val() === true;
      if (show) document.querySelectorAll("[data-hr-only]").forEach((el) => { el.style.display = ""; });
    } catch (e) { /* Link bleibt ausgeblendet */ }
  });
}
