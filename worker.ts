export interface Env {
  ASSETS: Fetcher;
  GEMINI_API_KEY?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (!env.GEMINI_API_KEY) {
        return new Response(
          JSON.stringify({ error: "GEMINI_API_KEY is not configured" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }

      try {
        const body = (await request.json()) as {
          message?: string;
          subject?: string;
          history?: Array<{ role: string; text: string }>;
        };

        const promptText = [
          body.subject ? `Предмет: ${body.subject}` : "",
          ...(body.history ?? []).map((m) => `${m.role}: ${m.text}`),
          body.message ? `user: ${body.message}` : "",
        ]
          .filter(Boolean)
          .join("\n");

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            env.GEMINI_API_KEY
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: {
                parts: [
                  {
                    text: "Ты ИИ-репетитор проекта «Точка Опоры» (Казахстан, 9–11 классы, СОР/СОЧ, экзамены). Объясняй понятно, по шагам, с формулами и проверкой.",
                  },
                ],
              },
              contents: [
                {
                  role: "user",
                  parts: [{ text: promptText || "Привет" }],
                },
              ],
            }),
          }
        );

        const data = (await geminiRes.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
          error?: { message?: string };
        };

        if (!geminiRes.ok) {
          return new Response(
            JSON.stringify({
              error: data.error?.message || "Gemini API error",
            }),
            {
              status: geminiRes.status,
              headers: { "Content-Type": "application/json" },
            }
          );
        }

        const reply =
          data.candidates?.[0]?.content?.parts
            ?.map((p) => p.text ?? "")
            .join("")
            .trim() || "Не удалось получить ответ.";

        return new Response(JSON.stringify({ reply }), {
          headers: { "Content-Type": "application/json" },
        });
      } catch (err) {
        return new Response(
          JSON.stringify({
            error: err instanceof Error ? err.message : "Server error",
          }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};

