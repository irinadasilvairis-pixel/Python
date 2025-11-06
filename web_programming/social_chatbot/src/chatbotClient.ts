
import { io, Socket } from "socket.io-client";

type Message = {
  from: "user" | "bot";
  text: string;
  timestamp: number;
};

type BotResponse = {
  from: "bot";
  text: string;
  suggested: string[];
};

export class SocialChatbotClient {
  private socket: Socket;
  private messages: Message[] = [];
  private listeners: Array<(messages: Message[], suggestions: string[]) => void> = [];
  private suggestions: string[] = [];

  constructor(serverUrl: string) {
    this.socket = io(serverUrl, {
      transports: ["websocket", "polling"],
    });

    this.socket.on("connect", () => {
      console.log("Connected to chatbot server");
    });

    this.socket.on("faqSuggestions", (suggestions: string[]) => {
      this.suggestions = suggestions;
      this.notify();
    });

    this.socket.on("botMessage", (payload: BotResponse) => {
      this.messages.push({ from: "bot", text: payload.text, timestamp: Date.now() });
      this.suggestions = payload.suggested;
      this.notify();
    });
  }

  ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed) {
      return;
    }
    this.messages.push({ from: "user", text: trimmed, timestamp: Date.now() });
    this.notify();
    this.socket.emit("message", { message: trimmed });
  }

  onUpdate(callback: (messages: Message[], suggestions: string[]) => void) {
    this.listeners.push(callback);
    callback(this.messages, this.suggestions);
  }

  private notify() {
    for (const listener of this.listeners) {
      listener(this.messages.slice(), [...this.suggestions]);
    }
  }
}
