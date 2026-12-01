
let geminiKey = "";
const conversation = [];

const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatMessages = document.getElementById("chatMessages");
const sendButton = document.getElementById("sendButton");

const apiKeyInput = document.getElementById("apiKey");
const connectButton = document.getElementById("saveApiKey");
const clearChatButton = document.getElementById("clearChat");

clearChatButton.addEventListener("click", function() {
  conversation.length = 0;
  chatMessages.innerHTML = `
    <div class="message assistant">
      <div class="avatar">V</div>
      <div class="bubble">Hey! I'm VEXO. What would you like to talk about?</div>
    </div>
  `;
});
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

connectButton.addEventListener("click", function() {
  const key = apiKeyInput.value.trim();

  if (!key) {
    addMessage("Please enter your Gemini API key first.", "assistant");
    return;
  }

  geminiKey = key;
  apiKeyInput.value = "";
  addMessage("VEXO is connected to Gemini! Ask me anything.", "assistant");
});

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

    addMessage(answer, "assistant");

  } catch (error) {
    conversation.pop();
    addMessage("Sorry, something went wrong: " + error.message, "assistant");
  }

  sendButton.disabled = false;
  sendButton.textContent = "Send";
});
