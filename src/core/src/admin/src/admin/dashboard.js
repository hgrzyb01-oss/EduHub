import { Logger } from "../core/logger.js";
import { showToast } from "../core/utils.js";
import { logAdminAction } from "./admin-guard.js";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

export async function renderAdminDashboard(container, { db, user, professions }) {
  if (!container) return;

  let sourcesCount = 0;
  let sourcesHtml = `<p class="sub">Brak zapisanych źródeł w bazie Firestore.</p>`;

  try {
    const snap = await getDocs(collection(db, "content_sources"));
    sourcesCount = snap.size;
    if (!snap.empty) {
      sourcesHtml = `<ul class="list">` + snap.docs.map(d => {
        const s = d.data();
        return `<li class="list-item">
          <div>
            <strong>${s.title || "Bez tytułu"}</strong>
            <div style="font-size:0.78rem;color:var(--muted);">
              ${s.author || "—"} • wersja ${s.version || "1.0"} • weryfikacja: ${s.verifiedAt || "—"}
            </div>
          </div>
          <span style="font-size:0.72rem;font-weight:800;padding:3px 8px;border-radius:999px;background:var(--primary-soft);color:var(--primary);">
            ${s.status || "szkic"}
          </span>
        </li>`;
      }).join("") + `</ul>`;
    }
  } catch (err) {
    Logger.error("admin", "Błąd pobierania content_sources", err);
  }

  const logsHtml = Logger.history.length
    ? `<ul class="list">` + Logger.history.slice(0, 8).map(l =>
        `<li class="list-item"><span><strong>[${l.level}]</strong> ${l.scope}: ${l.message}</span><small style="color:var(--muted);">${l.at.slice(11, 19)}</small></li>`
      ).join("") + `</ul>`
    : `<p class="sub">Brak wpisów w dzienniku sesji.</p>`;

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-box"><div class="val">${professions.length}</div><div class="lbl">Kierunki w katalogu</div></div>
      <div class="stat-box"><div class="val">${sourcesCount}</div><div class="lbl">Źródła wiedzy (RAG)</div></div>
      <div class="stat-box"><div class="val">v1</div><div class="lbl">AI Engine (szkic)</div></div>
      <div class="stat-box"><div class="val">${Logger.history.length}</div><div class="lbl">Logi sesji</div></div>
    </div>

    <div class="panel">
      <h2>Dodaj źródło wiedzy (metadane RAG)</h2>
      <p class="sub">Każdy materiał w EduHub Medical powinien mieć autora/instytucję, źródło, datę publikacji, weryfikacji i wersję.</p>
      <form id="adminSourceForm" style="display:grid;gap:10px;max-width:600px;">
        <input class="search-input" name="title" placeholder="Tytuł materiału / wytycznych *" required />
        <input class="search-input" name="author" placeholder="Autor lub instytucja *" required />
        <input class="search-input" name="url" placeholder="Link lub opis źródła" />
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
          <input class="search-input" name="publishedAt" placeholder="Data publikacji (RRRR-MM-DD)" style="min-width:0;" />
          <input class="search-input" name="verifiedAt" placeholder="Data weryfikacji" style="min-width:0;" />
          <input class="search-input" name="version" placeholder="Wersja (np. 1.0)" value="1.0" style="min-width:0;" />
        </div>
        <button type="submit" class="btn btn-primary" style="flex:0;justify-self:start;">+ Zapisz źródło</button>
      </form>
    </div>

    <div class="panel">
      <h2>Zarejestrowane źródła wiedzy (${sourcesCount})</h2>
      ${sourcesHtml}
    </div>

    <div class="panel">
      <h2>Logi systemowe (bieżąca sesja)</h2>
      ${logsHtml}
    </div>
  `;

  const form = container.querySelector("#adminSourceForm");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        brandId: "medical",
        title: String(fd.get("title") || "").trim(),
        author: String(fd.get("author") || "").trim(),
        sourceUrl: String(fd.get("url") || "").trim(),
        publishedAt: String(fd.get("publishedAt") || "").trim(),
        verifiedAt: String(fd.get("verifiedAt") || "").trim(),
        version: String(fd.get("version") || "1.0").trim(),
        status: "approved",
        createdAt: serverTimestamp()
      };
      try {
        await addDoc(collection(db, "content_sources"), payload);
        await logAdminAction(db, user, "CREATE_SOURCE", "content_sources", { title: payload.title });
        showToast("Źródło zapisane w Firestore!", "ok");
        renderAdminDashboard(container, { db, user, professions });
      } catch (err) {
        Logger.error("admin", "Brak uprawnień lub błąd zapisu źródła", err);
        showToast("Brak uprawnień administratora do zapisu", "err");
      }
    });
  }
}
