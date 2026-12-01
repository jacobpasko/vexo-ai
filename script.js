
let geminiKey = localStorage.getItem("vexoGeminiKey") || "";
let conversation = [];
let savedChats = JSON.parse(localStorage.getItem("vexoChats") || "[]");
let currentChatId = null;

const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatMessages = document.getElementById("chatMessages");
const sendButton = document.getElementById("sendButton");

const apiKeyInput = document.getElementById("apiKey");
const connectButton = document.getElementById("saveApiKey");
const clearChatButton = document.getElementById("clearChat");
const newChatButton = document.getElementById("newChatButton");
const chatHistory = document.getElementById("chatHistory");

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = `message ${sender}`;

  if (sender === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "V";
    message.appendChild(avatar);
  }

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  message.appendChild(bubble);
  chatMessages.appendChild(message);
  message.scrollIntoView({ behavior: "smooth", block: "end" });
}

function saveChats() {
  localStorage.setItem("vexoChats", JSON.stringify(savedChats));
}

function renderHistory() {
  chatHistory.innerHTML = "";

  if (savedChats.length === 0) {
    chatHistory.innerHTML = "<p>Your conversations will appear here.</p>";
    return;
  }

  savedChats.forEach(chat => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "history-item";
    item.textContent = chat.title;
    item.addEventListener("click", () => loadChat(chat.id));
    chatHistory.appendChild(item);
  });
}

function saveCurrentChat() {
  if (conversation.length === 0) return;

  if (!currentChatId) {
    currentChatId = Date.now().toString();

    savedChats.unshift({
      id: currentChatId,
      title: conversation[0].parts[0].text.slice(0, 28),
      messages: []
    });
  }

  const chat = savedChats.find(item => item.id === currentChatId);

  if (chat) {
    chat.messages = [...conversation];
    saveChats();
    renderHistory();
  }
}

function loadChat(id) {
  const chat = savedChats.find(item => item.id === id);
  if (!chat) return;

  currentChatId = id;
  conversation = [...chat.messages];
  chatMessages.innerHTML = "";

  conversation.forEach(message => {
    const sender = message.role === "user" ? "user" : "assistant";
    const text = message.parts.map(part => part.text || "").join("");
    addMessage(text, sender);
  });

  userInput.focus();
}

function resetChat() {
  saveCurrentChat();
  conversation = [];
  currentChatId = null;
  chatMessages.innerHTML = "";

  addMessage(
    "Hey! I'm VEXO. What would you like to talk about?",
    "assistant"
  );

  userInput.focus();
}

connectButton.addEventListener("click", function() {
  const key = apiKeyInput.value.trim();

  if (!key) {
    addMessage("Please enter your Gemini API key first.", "assistant");
    return;
  }

  geminiKey = key;
  localStorage.setItem("vexoGeminiKey", key);
  apiKeyInput.value = "";

  apiKeyInput.style.display = "none";
  connectButton.style.display = "none";

  addMessage("VEXO is connected! Ask me anything.", "assistant");
});

newChatButton.addEventListener("click", resetChat);
clearChatButton.addEventListener("click", resetChat);

chatForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const message = userInput.value.trim();
  if (!message) return;

  if (!geminiKey) {
    addMessage("Please connect your Gemini API key first.", "assistant");
    return;
  }

  addMessage(message, "user");

  conversation.push({
    role: "user",
    parts: [{ text: message }]
  });

  userInput.value = "";
  sendButton.disabled = true;
  sendButton.textContent = "Thinking...";

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiKey
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{
              text: "You are VEXO, a helpful, intelligent, friendly AI assistant. Your slogan is Your AI. Your World."
            }]
          },
          contents: conversation
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Gemini request failed.");
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!answer) {
      throw new Error("Gemini returned an empty response.");
    }

    conversation.push({
      role: "model",
      parts: [{ text: answer }]
    });

    saveCurrentChat();
    addMessage(answer, "assistant");

  } catch (error) {
    conversation.pop();
    addMessage("Sorry, something went wrong: " + error.message, "assistant");
  }

  sendButton.disabled = false;
  sendButton.textContent = "Send";
});

if (geminiKey) {
  apiKeyInput.style.display = "none";
  connectButton.style.display = "none";
}

renderHistory();
  connectButton.style.display = "none";
}

renderHistory();
