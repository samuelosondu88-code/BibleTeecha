// =========================
// ELEMENTS
// =========================

const explainBtn = document.getElementById("explainBtn");
const askBtn = document.getElementById("askBtn");

const verseInput = document.getElementById("verseInput");
const questionInput = document.getElementById("questionInput");

const loading = document.getElementById("loading");

const resultsSection = document.getElementById("resultsSection");
const chatSection = document.getElementById("chatSection");

const verseReference = document.getElementById("verseReference");
const verseText = document.getElementById("verseText");

const simpleMeaning = document.getElementById("simpleMeaning");
const languageInsights = document.getElementById("languageInsights");
const historicalContext = document.getElementById("historicalContext");
const lifeApplication = document.getElementById("lifeApplication");

const chatMessages = document.getElementById("chatMessages");

// =========================
// GLOBAL STATE
// =========================

let currentVerse = "";
let currentVerseText = "";

// =========================
// EXPLAIN VERSE
// =========================

explainBtn.addEventListener("click", explainVerse);

async function explainVerse() {

    const verse = verseInput.value.trim();

    if (!verse) {
        alert("Please enter a Bible verse.");
        return;
    }

    loading.classList.remove("hidden");
    resultsSection.classList.add("hidden");
    chatSection.classList.add("hidden");

    try {

        const response = await fetch("/.netlify/functions/explain", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "explain",
                verse: verse
            })
        });

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        currentVerse = data.reference;
        currentVerseText = data.verseText;

        verseReference.textContent = data.reference;
        verseText.textContent = data.verseText;

        simpleMeaning.innerHTML = data.simpleMeaning;
        languageInsights.innerHTML = data.languageInsights;
        historicalContext.innerHTML = data.historicalContext;
        lifeApplication.innerHTML = data.lifeApplication;

        resultsSection.classList.remove("hidden");
        chatSection.classList.remove("hidden");

        chatMessages.innerHTML = `
            <div class="ai-message">
                Ask any question about ${data.reference}.
            </div>
        `;

    } catch (error) {

        alert("Error: " + error.message);

        console.error(error);

    } finally {

        loading.classList.add("hidden");

    }
}

// =========================
// ASK ABOUT THIS VERSE
// =========================

askBtn.addEventListener("click", askQuestion);

questionInput.addEventListener("keypress", function(e){

    if(e.key === "Enter"){
        askQuestion();
    }

});

async function askQuestion() {

    const question = questionInput.value.trim();

    if (!question) return;

    if (!currentVerse) {
        alert("Explain a Bible verse first.");
        return;
    }

    addUserMessage(question);

    questionInput.value = "";

    try {

        const response = await fetch("/.netlify/functions/explain", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "chat",
                verse: currentVerse,
                verseText: currentVerseText,
                question: question
            })
        });

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        addAIMessage(data.answer);

    } catch (error) {

        addAIMessage(
            "Sorry, an error occurred while processing your question."
        );

        console.error(error);
    }
}

// =========================
// CHAT HELPERS
// =========================

function addUserMessage(message){

    const div = document.createElement("div");

    div.className = "user-message";

    div.textContent = message;

    chatMessages.appendChild(div);

    scrollChat();
}

function addAIMessage(message){

    const div = document.createElement("div");

    div.className = "ai-message";

    div.innerHTML = message;

    chatMessages.appendChild(div);

    scrollChat();
}

function scrollChat(){

    chatMessages.scrollTop = chatMessages.scrollHeight;

}