import { AI_AGENTS } from "./agents.js";
import { searchApprovedSources, buildRagContextBlock } from "./medical-rag.js";

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export async function runAgentRequest({ db, uid, plan = "free", agentId, prompt, mode = "explain" }) {
  const agent = AI_AGENTS[agentId];
  if (!agent) {
    throw new Error(`Nieznany agent AI: ${agentId}`);
  }

  const today = getTodayKey();
  const usageRef = db.collection("ai_usage").doc(`${uid}_${agentId}_${today}`);
  const usageSnap = await usageRef.get();
  const currentCount = usageSnap.exists ? usageSnap.data().count || 0 : 0;
  const maxAllowed = agent.dailyLimits[plan] ?? agent.dailyLimits.free;

  if (currentCount >= maxAllowed) {
    const err = new Error(
      `Osiągnięto dzienny limit zapytań (${maxAllowed}) dla planu ${plan.toUpperCase()}.`
    );
    err.code = "resource-exhausted";
    throw err;
  }

  const sources = await searchApprovedSources(db, agent.brandId, prompt);
  const ragBlock = buildRagContextBlock(sources);

  const composedSystemPrompt = [
    agent.systemInstruction,
    `\nTryb pracy: ${mode}`,
    `\nZATWIERDZONE ŹRÓDŁA (RAG):\n${ragBlock}`
  ].join("\n");

  // Tutaj na planie Blaze podpinamy klucz z Secret Manager (process.env.GEMINI_API_KEY)
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Brak skonfigurowanego sekretu GEMINI_API_KEY w środowisku backendowym.");
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${agent.model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: composedSystemPrompt }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: agent.temperature,
          maxOutputTokens: agent.maxOutputTokens
        }
      })
    }
  );

  if (!res.ok) {
    throw new Error(`Błąd dostawcy AI (${res.status})`);
  }

  const json = await res.json();
  const answer =
    json?.candidates?.[0]?.content?.parts?.[0]?.text ||
    "Nie udało się wygenerować odpowiedzi.";

  await usageRef.set(
    {
      uid,
      agentId,
      date: today,
      count: currentCount + 1,
      updatedAt: new Date()
    },
    { merge: true }
  );

  return {
    answer,
    sources,
    usage: { used: currentCount + 1, limit: maxAllowed, plan }
  };
}
