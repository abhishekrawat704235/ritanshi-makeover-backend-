# K2 studio chat

Copy `.env.example` to `.env` in the backend directory if you do not already have one. Set the three K2 variables in that file.

The IFM hosted quickstart lists these values

```env
K2_BASE_URL=https://api.ifm.ai/v1
K2_MODEL=IFM/K2-Horizon-375B-A23B
K2_API_KEY=your_ifm_api_key
```

Use an IFM key from https://platform.ifm.ai/api-keys. Keep it in the backend environment.

Run `npm run dev` in both the backend and frontend directories. The frontend Vite server proxies `/api` to the backend on port 3000. For a deployed frontend, set `VITE_API_BASE_URL` to the deployed backend's API base URL before building.

The chat sends one message per request to `POST /api/chat`. The optional `language` field is `auto`, `english` or `hinglish`.

```js
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: 'What bridal packages are available?' }),
});
const { reply, error } = await response.json();
if (!response.ok) throw new Error(error || 'Chat unavailable');
console.log(reply);
```

The server sends the studio prompt and the current visitor message to K2. The displayed chat history stays in the browser and is not sent to the model. Only the final answer is returned to the browser.

After changing the studio's services, packages, FAQs or contact information, run `npm run sync:assistant` in the backend and rebuild.

Reference: https://docs.ifm.ai/docs/quickstart.md
