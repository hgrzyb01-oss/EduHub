export function renderMedicalAiPanel(container, { endpointUrl = "" } = {}) {
  if (!container) return;

  const isConfigured = Boolean(endpointUrl);

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
      <h2 style="margin-bottom:0;">🤖 Medical AI (MED.14)</h2>
      <span style="font-size:0.74rem;font-weight:800;padding:3px 10px;border-radius:999px;background:var(--primary-soft);color:var(--primary);">
        ${isConfigured ? "POŁĄCZONO Z BACKENDEM" : "WYMAGA BACKENDU (BLAZE)"}
      </span>
    </div>
    <p class="sub">
      Nauczyciel AI oparty na zatwierdzonych źródłach (RAG). Materiał ma charakter wyłącznie edukacyjny i nie zastępuje porady klinicznej.
    </p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
      <button type="button" class="pill active" data-mode="explain">Wyjaśnij zagadnienie</button>
      <button type="button" class="pill" data-mode="quiz">Wygeneruj test</button>
      <button type="button" class="pill" data-mode="flashcards">Utwórz fiszki</button>
      <button type="button" class="pill" data-mode="simulation">Symulacja</button>
    </div>
    <textarea id="aiPromptInput" class="search-input" rows="3" style="width:100%;border-radius:12px;resize:vertical;" placeholder="Np. Wyjaśnij różnicę między aseptyką a antyseptyką na egzamin MED.14..."></textarea>
    <div style="margin-top:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
      <button type="button" id="aiSendBtn" class="btn btn-primary" style="flex:0;" ${isConfigured ? "" : "disabled"}>
        Zapytaj Medical AI →
      </button>
      ${!isConfigured ? `<small style="color:var(--muted);">Endpoint Cloud Functions nie jest jeszcze wdrożony (zero kluczy API w przeglądarce).</small>` : ""}
    </div>
    <div id="aiResponseBox" style="margin-top:16px;"></div>
  `;
}
