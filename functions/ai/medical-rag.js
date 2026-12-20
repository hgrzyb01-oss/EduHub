export async function searchApprovedSources(db, brandId, query, limit = 4) {
  const snap = await db
    .collection("content_sources")
    .where("brandId", "==", brandId)
    .where("status", "==", "approved")
    .limit(30)
    .get();

  if (snap.empty) return [];

  const tokens = String(query || "")
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  const scored = snap.docs.map((doc) => {
    const data = doc.data();
    const haystack = `${data.title || ""} ${data.author || ""} ${data.summary || ""}`.toLowerCase();
    const score = tokens.reduce((acc, tok) => acc + (haystack.includes(tok) ? 1 : 0), 0);
    return {
      id: doc.id,
      title: data.title || "Bez tytułu",
      author: data.author || "Nieznany autor",
      version: data.version || "1.0",
      verifiedAt: data.verifiedAt || "brak daty",
      sourceUrl: data.sourceUrl || "",
      score
    };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function buildRagContextBlock(sources) {
  if (!sources.length) {
    return "BRAK ZATWIERDZONYCH ŹRÓDEŁ W BAZIE dla tego zapytania. Poinformuj ucznia, że odpowiedź wymaga weryfikacji w oficjalnych wytycznych.";
  }
  return sources
    .map(
      (s, i) =>
        `[Źródło ${i + 1}] ${s.title} | Autor/Instytucja: ${s.author} | Wersja: ${s.version} | Zweryfikowano: ${s.verifiedAt}${s.sourceUrl ? ` | URL: ${s.sourceUrl}` : ""}`
    )
    .join("\n");
}
