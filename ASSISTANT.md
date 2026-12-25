# Studio assistant

The floating Studio Assistant supports English, Roman-script Hinglish and automatic language selection. It uses the studio's services, packages, FAQs and contact details.

## Local setup

1. In the backend directory, copy `.env.example` to `.env` if you do not already have one.
2. Set `OPENAI_API_KEY` in the backend's `.env` to your OpenAI API key. Optionally set `OPENAI_MODEL` to a model available to your project. API usage is billed separately from ChatGPT.
3. Run `npm run dev` in the backend directory.
4. Run `npm run dev` in the frontend directory. Vite proxies `/api` to port 3000.

Keep the API key in the backend environment. Do not put it in a `VITE_` variable.

Without a key, or if the AI request fails, the endpoint uses a limited bilingual studio guide. The chat shows “Studio guide mode” for these replies. Messages sent to the AI service may be processed by OpenAI.

## Deployment

Deploy the backend with its environment variables. Set the frontend's `VITE_API_BASE_URL` to the deployed backend's API base URL, for example `https://your-backend.example/api`, before building the frontend. Set `FRONTEND_ORIGIN` on the backend to the frontend origin.

After editing frontend service, package, FAQ or contact data, run `npm run sync:assistant` from the backend directory and rebuild the backend.

OpenAI setup reference: https://developers.openai.com/api/docs/quickstart
