This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Project setup

Use Node.js 22 and npm. Install dependencies with `npm ci`.

Copy the environment template before configuring integrations:

```bash
cp .env.example .env.local
```

The template documents server-only LLM credentials, Supabase storage, Resend email, the public app URL, and the LLM daily spend cap. No secrets are required to run the landing page and local foundation checks. Start the development server with `npm run dev`.

For report storage and email, run [supabase/schema.sql](supabase/schema.sql), configure Supabase and Resend variables, and follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md).

## Checks

Run the project checks locally with:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Tests run with Vitest. There are currently no test files; the CI test step is configured to pass until tests are added.

## Continuous integration

GitHub Actions runs on every push and pull request. The workflow uses Node.js 22, installs dependencies with `npm ci`, and runs linting, TypeScript typechecking, tests, and a production build. See the [CI workflow](.github/workflows/ci.yml) for details.
