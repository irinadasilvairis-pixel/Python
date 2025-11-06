
import express from "express";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(",") ?? ["*"],
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

const PORT = parseInt(process.env.PORT ?? "8080", 10);

// Simple knowledge base for FAQ suggestions and answers.
const knowledgeBase = [
  {
    id: "pricing",
    question: "Quais são os planos de preços?",
    answer:
      "Oferecemos planos Básico, Profissional e Empresarial. Consulte nosso site para detalhes de valores e benefícios.",
    tags: ["preço", "planos"],
  },
  {
    id: "horarios",
    question: "Quais são os horários de atendimento?",
    answer: "Atendemos de segunda a sexta das 8h às 18h (horário de Brasília).",
    tags: ["atendimento", "horario"],
  },
  {
    id: "suporte",
    question: "Como entrar em contato com o suporte?",
    answer: "Você pode nos contatar via e-mail suporte@empresa.com ou WhatsApp pelo número (11) 99999-9999.",
    tags: ["suporte", "contato"],
  },
  {
    id: "parcerias",
    question: "Vocês fazem parcerias?",
    answer: "Sim, avaliamos parcerias estratégicas. Envie sua proposta pelo formulário em nosso site.",
    tags: ["parceria", "negocios"],
  },
];

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^\w\s]/g, "")
    .trim();

const findBestMatch = (message: string) => {
  const normalizedMessage = normalize(message);

  // Exact match
  const exact = knowledgeBase.find(
    (item) => normalize(item.question) === normalizedMessage,
  );
  if (exact) {
    return exact;
  }

  // Tag match or partial
  return knowledgeBase.find((item) => {
    const normalizedQuestion = normalize(item.question);
    if (normalizedMessage.includes(normalizedQuestion)) {
      return true;
    }
    return item.tags.some((tag) => normalizedMessage.includes(normalize(tag)));
  });
};

io.on("connection", (socket) => {
  socket.emit("faqSuggestions", knowledgeBase.map((item) => item.question));

  socket.on("message", async (payload: { message: string }) => {
    const { message } = payload;
    const match = findBestMatch(message);

    if (match) {
      socket.emit("botMessage", {
        from: "bot",
        text: match.answer,
        suggested: knowledgeBase.map((item) => item.question),
      });
      return;
    }

    // No match found, try external fallback (replace with actual NLP service)
    const fallbackEndpoint = process.env.FALLBACK_ENDPOINT;
    if (fallbackEndpoint) {
      try {
        const response = await fetch(fallbackEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        });
        const data = await response.json();
        socket.emit("botMessage", {
          from: "bot",
          text: data.reply ?? "Desculpe, ainda não sei responder isso.",
          suggested: knowledgeBase.map((item) => item.question),
        });
        return;
      } catch (error) {
        console.error("Fallback error", error);
      }
    }

    socket.emit("botMessage", {
      from: "bot",
      text: "Desculpe, ainda não sei responder isso. Nossa equipe entrará em contato em breve.",
      suggested: knowledgeBase.map((item) => item.question),
    });
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

server.listen(PORT, () => {
  console.log(`Chatbot server listening on port ${PORT}`);
});
