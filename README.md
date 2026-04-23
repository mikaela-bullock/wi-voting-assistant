# Wisconsin Voting Assistant

An AI-powered chatbot that answers Wisconsin residents' questions about voter registration, ID requirements, absentee voting, and polling locations.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Add your Anthropic API key**
   ```bash
   cp .env.local.example .env.local
   # Then edit .env.local and add your key from https://console.anthropic.com
   ```

3. **Run locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add `ANTHROPIC_API_KEY` as an environment variable in your Vercel project settings.

## Project Structure

```
app/
  api/
    chat/
      route.js      ← API route (server-side, holds system prompt + API key)
  page.js           ← Chat UI component
  page.module.css   ← Styles
  layout.js         ← Fonts and metadata
  globals.css       ← CSS reset
```

## Key Design Decisions

- **System prompt lives server-side** (`route.js`) — the API key and knowledge base are never exposed to the client
- **Stateless API** — full conversation history is sent with each request; no database needed for MVP
- **Nonpartisan by design** — system prompt explicitly prohibits opinions on candidates, parties, or ballot measures

## Next Steps (V2)

- [ ] Connect to Wisconsin Elections Commission API for live election dates
- [ ] Add embeddable `<iframe>` / web component for politician websites
- [ ] Add admin dashboard to customize the knowledge base per district
- [ ] Email digest / newsletter output
