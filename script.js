
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>VEXO - Your AI. Your World.</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="app">

    <header class="header">
      <div class="logo">VEXO<span>.</span></div>
      <div class="tagline">YOUR AI. YOUR WORLD.</div>
    </header>

    <main class="chat-container">

      <div class="welcome">
        <h1>Welcome to VEXO</h1>
        <p>Your world. Your questions. One AI.</p>
      </div>

      <div id="chatMessages" class="chat-messages">
        <div class="message assistant">
          <div class="avatar">V</div>
          <div class="bubble">
            Hey! I'm VEXO. What would you like to talk about?
          </div>
        </div>
      </div>

      <button type="button" id="clearChat">Clear Chat</button>

      <div class="api-setup">
        <input
          type="password"
          id="apiKey"
          placeholder="Enter your Gemini API key"
          autocomplete="off"
        >
        <button type="button" id="saveApiKey">Connect AI</button>
      </div>

      <form id="chatForm" class="chat-form">
        <input
          type="text"
          id="userInput"
          placeholder="Message VEXO..."
          autocomplete="off"
          required
        >
        <button type="submit" id="sendButton">Send</button>
      </form>

      <p class="disclaimer">
        VEXO is an AI assistant. Always verify important information.
      </p>

    </main>
  </div>

  <script src="script.js"></script>
</body>
</html>
