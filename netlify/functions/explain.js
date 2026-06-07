exports.handler = async (event) => {

    try {

        const body = JSON.parse(event.body || "{}");

        const action = body.action;

        const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

        if (!OPENAI_API_KEY) {
            return jsonResponse(500, {
                error: "Missing OpenAI API key in environment variables"
            });
        }

        // =========================
        // SYSTEM PROMPT
        // =========================

        const SYSTEM_PROMPT = `
You are BibleTeecha, a biblical explanation AI.

Rules:
- Explain Bible verses in simple language
- Provide Greek/Hebrew/Aramaic word insights when relevant
- Provide historical context
- Provide life application
- Stay accurate and non-preachy

Return STRICT JSON ONLY:

{
  "reference": "",
  "verseText": "",
  "simpleMeaning": "",
  "languageInsights": "",
  "historicalContext": "",
  "lifeApplication": ""
}
`;

        // =========================
        // EXPLAIN VERSE
        // =========================

        if (action === "explain") {

            const verse = body.verse;

            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    messages: [
                        { role: "system", content: SYSTEM_PROMPT },
                        { role: "user", content: `Explain this verse: ${verse}` }
                    ],
                    temperature: 0.7
                })
            });

            const data = await response.json();

            const content = data.choices?.[0]?.message?.content;

            let parsed;

            try {
                parsed = JSON.parse(content);
            } catch (err) {
                return jsonResponse(500, {
                    error: "AI returned invalid JSON",
                    raw: content
                });
            }

            return jsonResponse(200, parsed);
        }

        // =========================
        // CHAT MODE
        // =========================

        if (action === "chat") {

            const verse = body.verse;
            const verseText = body.verseText;
            const question = body.question;

            const chatPrompt = `
You are BibleTeecha.

Verse: ${verse}
Text: ${verseText}

Answer clearly, simply, and stay faithful to meaning.
`;

            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    messages: [
                        { role: "system", content: chatPrompt },
                        { role: "user", content: question }
                    ],
                    temperature: 0.6
                })
            });

            const data = await response.json();

            const answer = data.choices?.[0]?.message?.content;

            return jsonResponse(200, {
                answer
            });
        }

        return jsonResponse(400, {
            error: "Invalid action"
        });

    } catch (error) {

        return jsonResponse(500, {
            error: error.message
        });

    }
};

// =========================
// RESPONSE HELPER
// =========================

function jsonResponse(statusCode, body) {
    return {
        statusCode,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    };
}