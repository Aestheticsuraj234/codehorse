<div align="center">
  <img src="public/banner.png" alt="CodeHorse Banner" width="100%"/>
  
  # CodeHorse

  **AI-Powered Code Review Platform**

  Cut code review time & bugs in half. Instantly.

  [![Next.js](https://img.shields.io/badge/Next.js-16.0.7-black)](https://nextjs.org/)
  [![React](https://img.shields.io/badge/React-19.2.0-blue)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
  [![Prisma](https://img.shields.io/badge/Prisma-7.1.0-2D3748)](https://www.prisma.io/)
</div>

---

## 🚀 Overview

CodeHorse is an advanced AI-powered code review platform that automatically reviews your GitHub pull requests using RAG (Retrieval-Augmented Generation) technology. It provides intelligent, context-aware code reviews that help developers ship faster with fewer bugs.

### Key Features

- 🤖 **AI-Powered Code Reviews** - Automated code reviews using Google Gemini with RAG for context-aware analysis
- 🔍 **RAG-Enhanced Reviews** - Uses Pinecone vector database to retrieve relevant codebase context for better reviews
- 📊 **Dashboard Analytics** - Track your coding activity, commits, PRs, and reviews with beautiful visualizations
- 🔗 **GitHub Integration** - Seamlessly connect your repositories and receive automatic PR reviews
- 📈 **Contribution Graphs** - Visualize your coding frequency and activity over time
- 💳 **Subscription Management** - Free and Pro tiers with Polar.sh integration
- 🎨 **Modern UI** - Built with shadcn/ui, Tailwind CSS, and dark mode support
- ⚡ **Background Processing** - Uses Inngest for reliable async job processing
- 🔐 **Secure Authentication** - Better Auth with GitHub OAuth integration

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **shadcn/ui** - UI component library
- **TanStack Query** - Data fetching and caching
- **Recharts** - Data visualization
- **Lucide React** - Icons

### Backend
- **Better Auth** - Authentication system
- **Prisma** - ORM with PostgreSQL
- **Inngest** - Background job processing
- **Pinecone** - Vector database for RAG
- **Google AI SDK** - Gemini models for code review
- **Octokit** - GitHub API client

### Infrastructure
- **PostgreSQL** - Primary database
- **Pinecone** - Vector embeddings storage
- **Polar.sh** - Subscription management
- **Inngest** - Event-driven background jobs

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ (or Bun)
- **PostgreSQL** database
- **Git** for version control
- **GitHub Account** for OAuth setup
- **Pinecone Account** for vector database
- **Polar.sh Account** (optional, for subscriptions)
- **Inngest Account** (optional, can use local dev server)

---

## 🔧 Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/codehorse?schema=public"

# GitHub OAuth
GITHUB_CLIENT_ID="your_github_client_id"
GITHUB_CLIENT_SECRET="your_github_client_secret"

# Better Auth
BETTER_AUTH_URL="http://localhost:3000"
BETTER_AUTH_SECRET="your_random_secret_key"

# Application URLs
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_BASE_URL="http://localhost:3000"

# Pinecone Vector Database
PINECONE_DB_API_KEY="your_pinecone_api_key"

# Google AI (Gemini)
GOOGLE_GENERATIVE_AI_API_KEY="your_google_ai_api_key"

# Polar.sh (Subscription Management - Optional)
POLAR_ACCESS_TOKEN="your_polar_access_token"
POLAR_WEBHOOK_SECRET="your_polar_webhook_secret"
POLAR_SUCCESS_URL="http://localhost:3000/dashboard/subscription?success=true"

# Inngest (Background Jobs - Optional)
INNGEST_EVENT_KEY="your_inngest_event_key"
INNGEST_SIGNING_KEY="your_inngest_signing_key"
```

### Getting API Keys

1. **GitHub OAuth**: 
   - Go to GitHub Settings → Developer settings → OAuth Apps
   - Create a new OAuth App
   - Set Authorization callback URL to `http://localhost:3000/api/auth/callback/github`

2. **Pinecone**:
   - Sign up at [pinecone.io](https://www.pinecone.io)
   - Create an index named `coderabbit`
   - Copy your API key

3. **Google AI**:
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create an API key for Gemini models

4. **Polar.sh** (Optional):
   - Sign up at [polar.sh](https://polar.sh)
   - Create a product and get your access token
   - Set up webhook endpoint

---

## 🚀 Local Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd codehorse
```

### 2. Install Dependencies

Using npm:
```bash
npm install
```

Using bun (recommended):
```bash
bun install
```

### 3. Set Up Database

1. Create a PostgreSQL database:
```bash
createdb codehorse
# or using psql
psql -U postgres -c "CREATE DATABASE codehorse;"
```

2. Run Prisma migrations:
```bash
npx prisma migrate dev
# or
bunx prisma migrate dev
```

3. Generate Prisma Client:
```bash
npx prisma generate
# or
bunx prisma generate
```

### 4. Configure Environment Variables

Copy the example environment variables above and fill in your values in a `.env` file.

### 5. Set Up GitHub Webhook (Optional)

For automatic PR reviews, set up a GitHub webhook:
- Go to your repository settings → Webhooks
- Add webhook URL: `http://localhost:3000/api/webhooks/github`
- Set content type to `application/json`
- Select events: `Pull requests`

> **Note**: For local development, use a tool like [ngrok](https://ngrok.com) to expose your local server:
> ```bash
> ngrok http 3000
> ```
> Then use the ngrok URL in your webhook configuration.

### 6. Start Development Server

```bash
npm run dev
# or
bun dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### 7. Start Inngest Dev Server (Optional)

For background job processing, start Inngest dev server in a separate terminal:

```bash
npx inngest-cli dev
```

---

## 📁 Project Structure

```
codehorse/
├── app/                      # Next.js App Router
│   ├── (auth)/              # Authentication routes
│   ├── api/                 # API routes
│   │   ├── auth/           # Better Auth endpoints
│   │   ├── inngest/        # Inngest webhook
│   │   └── webhooks/       # GitHub webhooks
│   └── dashboard/          # Dashboard pages
│       ├── repository/     # Repository management
│       ├── reviews/        # Review history
│       ├── settings/       # User settings
│       └── subscription/   # Subscription management
├── components/             # React components
│   ├── ui/                # shadcn/ui components
│   └── providers/         # Context providers
├── lib/                   # Utility libraries
│   ├── auth.ts           # Better Auth configuration
│   ├── auth-client.ts    # Client-side auth
│   ├── db.ts             # Prisma client
│   └── pinecone.ts       # Pinecone client
├── module/                # Feature modules
│   ├── ai/               # AI/RAG functionality
│   ├── auth/             # Authentication logic
│   ├── dashboard/        # Dashboard features
│   ├── github/           # GitHub integration
│   ├── payment/           # Subscription management
│   ├── repository/       # Repository management
│   └── review/           # Review functionality
├── inngest/              # Background jobs
│   ├── functions/        # Inngest functions
│   └── client.ts         # Inngest client
├── prisma/               # Database schema
│   ├── schema.prisma     # Prisma schema
│   └── migrations/       # Database migrations
└── public/               # Static assets
```

---

## 🎯 Key Features Explained

### AI Code Reviews

When a pull request is opened or updated, CodeHorse:
1. Fetches the PR diff and metadata from GitHub
2. Retrieves relevant codebase context using RAG (vector search)
3. Generates a comprehensive AI review using Google Gemini
4. Posts the review as a comment on the PR
5. Stores the review in the database for history

### Repository Indexing

When you connect a repository:
1. CodeHorse fetches all relevant files from the repository
2. Generates embeddings for each file using Google's text-embedding model
3. Stores embeddings in Pinecone for fast retrieval
4. Uses these embeddings to provide context-aware reviews

### Dashboard Analytics

- **Statistics Cards**: Total repositories, commits, PRs, and reviews
- **Contribution Graph**: GitHub-style activity calendar
- **Monthly Activity**: Bar chart showing commits, PRs, and reviews over time

### Subscription Tiers

- **Free Tier**: Up to 5 repositories, 5 reviews per repository
- **Pro Tier**: Unlimited repositories and reviews

---

## 🧪 Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Prisma commands
npx prisma studio          # Open Prisma Studio
npx prisma migrate dev     # Create and apply migration
npx prisma generate        # Generate Prisma Client
```

### Database Management

```bash
# View database in Prisma Studio
npx prisma studio

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Create a new migration
npx prisma migrate dev --name migration_name
```

---

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

### Environment Variables for Production

Make sure to update:
- `NEXT_PUBLIC_APP_URL` - Your production URL
- `NEXT_PUBLIC_APP_BASE_URL` - Your production URL
- `BETTER_AUTH_URL` - Your production URL
- `DATABASE_URL` - Production database URL
- Update `trustedOrigins` in `lib/auth.ts` with production URL

### Database

Use a managed PostgreSQL service like:
- Vercel Postgres
- Supabase
- Neon
- Railway

### Inngest

Set up Inngest cloud or use their hosted service for production background jobs.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is private and proprietary.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Better Auth](https://www.better-auth.com/) - Authentication
- [shadcn/ui](https://ui.shadcn.com/) - UI Components
- [Pinecone](https://www.pinecone.io/) - Vector Database
- [Inngest](https://www.inngest.com/) - Background Jobs
- [Google AI](https://ai.google.dev/) - AI Models

---

<div align="center">
  Made with ❤️ by the CodeHorse team
</div>
