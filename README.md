# Mental Health Scheduler (Descope + Google Calendar)

A beginner-friendly hackathon project that schedules **focus / wellness breaks** into your Google Calendar using **Descope Outbound Apps** for secure OAuth. No hardcoded Google tokens.

## What this does
- Sign in with Descope Flow (passwordless by default).
- Click **Connect Google Calendar** → Descope launches Google's consent screen with the `https://www.googleapis.com/auth/calendar` scope.
- Press **Schedule my breaks** → backend fetches your Google access token from Descope and creates Focus Time (or normal) events on your calendar.

## One-time setup

1) **Descope**
- Create a project at Descope and note your **Project ID**.
- In **Outbound Apps**, create an app for **Google** (Calendar). Add the Redirect URL you’ll use in this app (e.g., `http://localhost:3000/outbound/callback`). Copy the **Outbound App ID**.
- Create a **Management Key** for the project.
- Make sure your login **Flow** exists (default `sign-up-or-in` works).

2) **Google Cloud**
- Create a Google Cloud project and configure **OAuth consent screen**.
- Create OAuth Client (Web). Add the **Callback URL shown by Descope** for the Outbound App and your app's redirect URL if required by Descope.
- Enable **Google Calendar API** in the API Library.

3) **Local env**
```bash
cp .env.example .env.local
# fill values
```

## Run locally
```bash
npm install
npm run dev
# open http://localhost:3000
```

## How it works (high level)
- Frontend uses `<Descope flowId="sign-up-or-in" />` for sign-in.
- After sign-in, click **Connect Google Calendar** → `sdk.outbound.connect(appId, { scopes: ['https://www.googleapis.com/auth/calendar'], redirectURL })`.
- Backend calls Descope's **Fetch Latest User Token** endpoint using your **Management Key** to obtain a Google **access_token** for that user.
- Backend uses that token to call Google Calendar `events.insert` to create Focus Time (`eventType: 'focusTime'`) or normal events as fallback.

## Notes
- Timezone defaults to `Asia/Kolkata`. Change `BASE_TIMEZONE` in `.env.local` if needed.
- If Focus Time is not available on the user's account tier, we automatically fall back to normal events titled "Wellness Break".

---

Happy hacking!
