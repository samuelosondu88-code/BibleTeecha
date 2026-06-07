exports.handler = async (event) => {
    try {
        const body = JSON.parse(event.body || "{}");
        const action = body.action;

        const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

        if (!OPENAI_API_KEY) {
            return jsonResponse(500, {
                error: "Missing OPENAI_API_KEY"
            });
        }

        // =========================
        // SYSTEM PROMPT
        // =========================
        const SYSTEM_PROMPT = `
You are BibleTeecha.

Return ONLY valid JSON:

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
        // EXPLAIN MODE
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
                        { role: "user", content: verse }
                    ],
                    temperature: 0.5
                })
            });

            const data = await response.json();

            const content = data?.choices?.[0]?.message?.content || "";

            const parsed = safeJSONParse(content);

            const result = parsed || {
                reference: verse,
                verseText: "",
                simpleMeaning: content,
                languageInsights: "",
                historicalContext: "",
                lifeApplication: ""
            };

            return jsonResponse(200, result);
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

            const answer = data?.choices?.[0]?.message?.content || "";

            return jsonResponse(200, { answer });
        }

        return jsonResponse(400, { error: "Invalid action" });

    } catch (error) {
        return jsonResponse(500, {
            error: error.message
        });
    }
};

// =========================
// SAFE JSON PARSER
// =========================
function safeJSONParse(text) {
    try {
        return JSON.parse(text);
    } catch (e) {
        const start = text.indexOf("{");
        const end = text.lastIndexOf("}");

        if (start !== -1 && end !== -1) {
            try {
                return JSON.parse(text.slice(start, end + 1));
            } catch (err) {
                return null;
            }
        }

        return null;
    }
}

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