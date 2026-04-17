# AI-Powered GitHub PR Reviewer

A production-ready MVP that listens to GitHub Pull Request events, analyzes code diffs using OpenRouter (AI), and posts structured review comments back to the PR.

## 🚀 Features
- **Webhook Integration**: Listens for `pull_request` (opened, synchronize) events.
- **AI Analysis**: Uses OpenRouter (e.g., GPT-4o-mini) to identify bugs, performance issues, and security risks.
- **Automated Feedback**: Posts markdown-formatted comments directly to the PR.
- **Security**: Verifies GitHub webhook signatures and handles secrets securely via environment variables.
- **Docker Ready**: Includes a lightweight Dockerfile for easy deployment.

---

## 🛠️ Setup Instructions

### 1. GitHub App Setup
1. Go to your GitHub account/organization settings -> **Developer settings** -> **GitHub Apps** -> **New GitHub App**.
2. Set **Webhook URL** to your server's public URL (e.g., `https://your-domain.com/webhook`).
3. Set **Webhook secret** (copy this for later).
4. Permissions required:
   - **Repository permissions**:
     - Pull requests: **Read & write**
     - Contents: **Read-only** (to fetch files)
     - Metadata: **Read-only**
5. **Subscribe to events**:
   - Pull request
6. Create the App, then:
   - Note the **App ID**.
   - Generate a **Private key** and download it.
7. Install the App on your target repository.

### 2. Environment Variables
Create a `.env` file in the root directory (using `.env.example` as a template):

```env
PORT=3000
GITHUB_APP_ID=your_app_id
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"
GITHUB_WEBHOOK_SECRET=your_webhook_secret
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=openai/gpt-4o-mini
```

> **Note**: `GITHUB_PRIVATE_KEY` should be the entire content of the `.pem` file. If using a `.env` file, ensure newlines are represented as `\n`.

---

## 🏃 Running Locally

### Without Docker
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```

### With Docker
1. Build the image:
   ```bash
   docker build -t pr-reviewer .
   ```
2. Run the container:
   ```bash
   docker run -p 3000:3000 --env-file .env pr-reviewer
   ```

---

## 🌐 Testing with ngrok
To test webhooks locally:
1. Start ngrok: `ngrok http 3000`
2. Update your GitHub App's **Webhook URL** to the ngrok URL (e.g., `https://xxxx.ngrok.io/webhook`).

---

## 🚢 Deployment (Render)
1. Push this repository to GitHub.
2. Create a new **Web Service** on Render.
3. Connect your repository.
4. Add all environment variables from your `.env` file in the Render dashboard.
5. Render will automatically detect the Dockerfile and deploy.

---

## 📁 Project Structure
- `/src`
  - `server.js`: Main entry point.
  - `github.js`: GitHub API integration (Octokit).
  - `openai.js`: OpenRouter (AI) integration.
  - `webhook.js`: Webhook processing logic.
- `/utils`
  - `verify-signature.js`: Security utility for webhooks.
- `Dockerfile`: Container configuration.
- `package.json`: Dependencies and scripts.
