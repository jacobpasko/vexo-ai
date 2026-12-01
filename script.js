let geminiKey = "";
let conversation = [];
let savedChats = JSON.parse(localStorage.getItem("vexoChats") || "[]");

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

function resetChat() {
  conversation = [];
  chatMessages.innerHTML = "";

  addMessage(
    "Hey! I'm VEXO. What would you like to talk about?",
    "assistant"
  );

  userInput.focus();
}
}

function updateChatHistory(title) {
  const item = document.createElement("button");
  item.type = "button";
  item.className = "history-item";
  item.textContent = title;

  item.addEventListener("click", function() {
    addMessage("Conversation history will be available soon.", "assistant");
  });

  if (chatHistory.querySelector("p")) {
    chatHistory.innerHTML = "";
  }

  chatHistory.prepend(item);
}
  const key = apiKeyInput.value.trim();

  if (!key) {
    addMessage("Please enter your Gemini API key first.", "assistant");
    return;
  }

  geminiKey = key;
  apiKeyInput.value = "";
  addMessage("VEXO is connected! Ask me anything.", "assistant");
});

clearChatButton.addEventListener("click", resetChat);
newChatButton.addEventListener("click", function() {
  resetChat();
  userInput.focus();
});

chatForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const message = userInput.value.trim();
  if (!message) return;
if (conversation.length === 0) {
  updateChatHistory(message.slice(0, 28));
}
  if (!geminiKey) {
    addMessage("Please connect your Gemini API key first.", "assistant");
    return;
  }

  if (conversation.length === 0) {
    updateChatHistory(message.slice(0, 28));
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
savedChats.push({
  title: conversation[0].parts[0].text.slice(0, 28),
  messages: [...conversation]
});

localStorage.setItem("vexoChats", JSON.stringify(savedChats));
    addMessage(answer, "assistant");

  } catch (error) {
    conversation.pop();
    addMessage("Sorry, something went wrong: " + error.message, "assistant");
  }

  sendButton.disabled = false;
  sendButton.textContent = "Send";
});
newChatButton.onclick = function() {
  conversation = [];
  chatMessages.innerHTML = "";

  addMessage(
    "Hey! I'm VEXO. What would you like to talk about?",
    "assistant"
  );

  userInput.focus();
};
