
# Social Chatbot

Chatbot em Node.js + Socket.IO com motor de FAQ embutido e fallback opcional para provedores externos de NLP. Inclui interface web adaptável com sugestões de perguntas frequentes e cliente reutilizável para integração em sites ou aplicações de redes sociais.

## Recursos

- API em tempo real via WebSocket com `socket.io`.
- Base de conhecimento local com correspondência por similaridade básica.
- Sugestões automáticas de perguntas frequentes atualizadas a cada resposta.
- Fallback opcional para serviços externos (configure `FALLBACK_ENDPOINT`).
- Front-end pronto (`public/`) que pode ser incorporado por iframe ou hospedado em subdomínio.

## Como executar localmente

```bash
cd web_programming/social_chatbot
npm install
npm run dev
```

Abra `http://localhost:8080` em seu navegador. O arquivo `public/index.html` pode ser servido por qualquer CDN/host; basta apontar o `main.js` para o domínio onde o servidor está hospedado.

## Integração com redes sociais

- **WhatsApp / Messenger / Instagram:** utilize `SocialChatbotClient` como middleware. Converta as mensagens recebidas do webhook da plataforma em chamadas `chatbot.ask(mensagem)` e envie a resposta de `botMessage` de volta ao usuário.
- **Site / Landing page:** incorpore `public/index.html` diretamente ou utilize o cliente (`src/chatbotClient.ts`) dentro de sua aplicação React/Vue/Next.
- **Fallback externo:** defina `FALLBACK_ENDPOINT` no `.env` apontando para um serviço que receba `{ message: string }` e retorne `{ reply: string }`.

## Estrutura de pastas

```
web_programming/social_chatbot/
├── package.json
├── tsconfig.json
├── public/
│   ├── index.html
│   ├── main.js
│   └── styles.css
└── src/
    ├── chatbotClient.ts
    └── server.ts
```

## Deploy

- **Servidor Node:** `npm run build && npm start`
- Configure variáveis: `PORT` (padrão 8080), `ALLOWED_ORIGINS`, `FALLBACK_ENDPOINT` (opcional).

## Próximos passos sugeridos

- Adicionar autenticação/JWT para redes sociais.
- Persistir histórico em banco de dados (Redis, MongoDB).
- Implementar NLP mais robusto (Dialogflow, Rasa, Azure OpenAI, etc.).
```
