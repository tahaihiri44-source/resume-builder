# AI Resume Builder

A professional, ATS-friendly resume builder powered by React and AI.

## Easy Setup

Follow these steps to get the project running locally.

### 1. Prerequisites

- **Node.js** (v14 or higher)
- **npm** (v6 or higher)

### 2. Installation

Clone the repository and install the dependencies:

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory and copy the contents from `.env.example`:

```bash
cp .env.example .env
```

Make sure to add your **OpenRouter API Key** in the `.env` file to enable AI features:
`REACT_APP_OPENROUTER_API_KEY=your_key_here`

### 4. Running the Project

You can start both the frontend and the mock backend server concurrently using:

```bash
npm run dev
```

- **Frontend:** [http://localhost:3000](http://localhost:3000)
- **Backend (JSON Server):** [http://localhost:3001](http://localhost:3001)

### 5. Other Commands

- `npm start`: Runs the frontend only.
- `npm run server`: Runs the mock backend only.
- `npm run build`: Builds the app for production.
- `npm run deploy`: Deploys the app to GitHub Pages.

## Tech Stack

- **Frontend:** React, Redux Toolkit, Tailwind CSS, Framer Motion
- **AI:** OpenRouter (OpenAI SDK)
- **Internationalization:** i18next
- **Backend (Mock):** JSON Server
