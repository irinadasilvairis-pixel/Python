
import { SocialChatbotClient } from "../src/chatbotClient";

const serverUrl = window.location.origin.replace(/:\d+$/, ":8080");
const chatbot = new SocialChatbotClient(serverUrl);

const chatMessages = document.getElementById("chatMessages");
const suggestionButtons = document.getElementById("suggestionButtons");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

const renderMessages = (messages) => {
  if (!chatMessages) return;
  chatMessages.innerHTML = "";
  messages.forEach((message) => {
    const bubble = document.createElement("div");
    bubble.className = `message ${message.from}`;
    bubble.textContent = message.text;
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  });
};

const renderSuggestions = (suggestions) => {
  if (!suggestionButtons) return;
  suggestionButtons.innerHTML = "";
  suggestions.forEach((suggestion) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "suggestion";
    button.textContent = suggestion;
    button.addEventListener("click", () => {
      chatbot.ask(suggestion);
      if (chatInput) {
        chatInput.value = suggestion;
      }
    });
    suggestionButtons.appendChild(button);
  });
};

chatbot.onUpdate((messages, suggestions) => {
  renderMessages(messages);
  renderSuggestions(suggestions);
});

chatForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!chatInput) return;
  chatbot.ask(chatInput.value);
  chatInput.value = "";
});
