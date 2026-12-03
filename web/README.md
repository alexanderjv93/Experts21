# Dog App Experts: web app

A website for talking to your 22 AI experts.

- **Sidebar:** every expert's name, personality, and model
- **Chat:** talk to one expert
- **Ask the whole team:** the Orchestrator picks up to five experts, has them check each other, and gives one answer

Your API key stays on Netlify's server. It is never sent to the browser.

## Before you start

You need:

- a Claude API account with credit: https://platform.claude.com
- a Netlify account: https://app.netlify.com

A Claude.ai subscription is not the same as API credit.

## Deploy, step by step

1. **Make an API key.** In the Claude Console, open **API keys** and create one. Copy it. Do not put it in GitHub, a chat, or an email.
2. **Set a spending limit.** In the Claude Console, open the limits or billing page and set a low monthly limit. This protects your money if something goes wrong.
3. **Open Netlify.** Choose **Add new project**, then **Import an existing project**.
4. **Choose GitHub.** Let Netlify see `Experts21`, then pick it. Pick the `main` branch.
5. **Leave the build settings alone.** `netlify.toml` sets them.
6. **Add the API key.** In the environment variables area, add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your API key
7. **Add a site password. Do not skip this.** Add one more variable:
   - Key: `APP_PASSWORD`
   - Value: a long password using plain letters, numbers, and symbols
   Without it, anyone who finds your site can use it and spend your API credit.
8. **Deploy.** Press the deploy button and wait for "Published".
9. **Try it.** Open your site, pick the Finance Advisor, and say hello. It asks for your site password the first time. Type the password, press **Unlock**, then press **Send**.

Already deployed and forgot a variable? Open **Project configuration**, then **Environment variables**. Add it, then go to **Deploys** and choose **Trigger deploy**. New values only work after a new deploy.

## Using Netlify's Claude access instead of your own key

Leave `ANTHROPIC_API_KEY` out. Netlify then sets it for you in the function and pays with your Netlify credits. Keep `APP_PASSWORD`. If your credits run out, Netlify pauses the whole site.

## Changing your experts

Edit the files on GitHub. Netlify builds again by itself.

| To change | Edit |
|---|---|
| Name, job, or rules | `.claude/agents/<expert>.md` |
| Personality | the `personality:` line in that file |
| Model | the `model:` line: `inherit`, `opus`, `sonnet`, `haiku`, or `fable` |
| Knowledge | `docs/` files under "Read first", and the folders in `skills:` |
| Extra knowledge for one expert | add `.md` files in `knowledge/<expert>/` |

`inherit` means Claude Opus 5.5 here. Change `DEFAULT_MODEL` in `web/scripts/build-agents.mjs` to use another.

## Good to know

- **No tools.** Experts here cannot search the web, change files, or run code. They use only what is in this repo. In Claude Code they can do more.
- **Chats are not saved.** Refreshing the page clears them.
- **Time limit.** Netlify stops each call at 60 seconds. If an answer is cut off, send "continue".
- **Cost.** A team question can use up to 12 Claude calls. A question to one expert uses one.
- **The repo is public.** Anyone can read the experts' files. Never put secrets in them.

## Run it on your computer

Needs Node.js 22.12 or newer. In the `web` folder:

```bash
npm ci
npm test
npm run build
```

`npm run dev` shows the page but cannot answer questions. To answer questions on your computer, use Netlify's own tool, `netlify dev`.

## If something goes wrong

| Message | Fix |
|---|---|
| No Claude access found | Add `ANTHROPIC_API_KEY`, or turn on Netlify AI features. Then deploy again |
| Claude rejected the API key | Make a new key and replace the old one |
| Check that your Claude or Netlify account has credit | Check your credit, then try again |
| Enter the site password | Type your `APP_PASSWORD` value |
| Too many requests | Wait one minute |
| The build fails with "has no personality line" | Add a `personality:` line to the named agent |
