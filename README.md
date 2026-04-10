# Cinder

> Every crash leaves an ash trail. Cinder reads it.

![Open Source](https://img.shields.io/badge/Open--Source-Yes-brightgreen)
![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue)
![Tests Passing](https://img.shields.io/badge/Tests-100%25_Passing-brightgreen)

Cinder watches your web app while it runs — it catches errors, records what users did before a crash, and tells you how fast your pages load. Instead of shipping your user data off to a third-party service, Cinder lives entirely on your own infrastructure. You keep the data, you keep the privacy, and you gain full visibility into your frontend health. 

After setup, you will:
- See exactly what user interactions triggered an error in your web application.
- Watch a visual replay of the user's screen leading up to a crash or bug.
- Track real-world page load speeds across all your users' devices and internet connections.
- Receive alerts in your team's Slack channel whenever an error spike occurs.

### Who this is for

If you are a complete beginner to observability, this platform is built to be a safe learning environment. You don't need a DevOps background to run Cinder. The server uses a robust internal database that works out of the box without complex cloud setups, allowing you to focus completely on improving your frontend code. 

If you are an experienced developer, Cinder offers a high-performance alternative to massive logging platforms. The ingest endpoint is tuned for extreme throughput via Write-Ahead Logging. The SDK is heavily optimized to remain under 18 kilobytes, ensuring zero performance penalty on your application.

### Prerequisites

| Tool | Minimum Version | How to check |
| :--- | :--- | :--- |
| **Node.js** | 18.0.0+ | `node -v` |
| **pnpm** | 8.0.0+ | `pnpm -v` |
| **Git** | Any | `git --version` |

### Repository Structure

This project uses a monorepo approach, meaning all three pieces of the system live in this one repository.

- `packages/sdk/` — a tiny JavaScript tool developers add to their web app to track errors.
- `packages/ingest/` — a Node.js server that receives telemetry data directly from the SDK.
- `packages/dashboard/` — a React application where developers can visually inspect their data.

---

## Local Setup

### Step 1 — Clone the repository
This step downloads the entire Cinder codebase to your local computer. We will use Git to copy the files directly from the source repository.

```bash
git clone https://github.com/my-org/cinder.git
cd cinder
```

**How do I know it worked?** 
If the clone is successful, the `cd cinder` command will move your terminal path into the new folder. You will not see any red error text.

You have successfully downloaded the Cinder platform to your machine!

### Step 2 — Install everything
This step downloads all the open-source libraries that Cinder needs to run. We use a package manager called `pnpm` because it is incredibly fast and saves hard drive space by sharing packages across the monorepo.

```bash
pnpm install
```

**How do I know it worked?**
Your terminal will print progress bars, and finish with a success message like `Done in 15s using pnpm`. Note: It is completely normal to see a few yellow `WARN` lines about peer dependencies. 

Your codebase is now populated with all required dependencies!

### Step 3 — Set up your environment variables
Cinder needs configuration variables to know where to store databases and which ports to use. We configure these using a `.env` file. You need to create this file by copying our example template.

```bash
cp .env.example .env
```

Here is exactly what that `.env` file should look like. Open it in your text editor and review these defaults:

```bash
# The port the ingest API runs on
PORT=3001

# Where the SQLite database files and session replays are saved locally
DATA_DIR=./data

# Which domains are allowed to send data (CORS). '*' means any domain.
ALLOWED_ORIGINS=*
```

**How do I know it worked?**
If you open your file browser or code editor, you will see a new file named exactly `.env` in the root folder of the project.

Your application configuration is locked in and ready!

### Step 4 — Start the platform
Now we turn everything on. This exact command will simultaneously boot the data collection server, the user dashboard, and the SDK builder. 

```bash
pnpm run dev
```

**How do I know it worked?**
Your terminal will show split text streams from all three packages. Look for the following lines to confirm success: 
- `packages/ingest: [DB] Schema initialized`
- `packages/dashboard: VITE v5.4.21 ready`
- `packages/sdk: waiting for changes...`

Go to your web browser and navigate to `http://localhost:5173`. You should see the Cinder Dashboard loading on your screen.

You are now running a full-stack observability platform on your personal machine!

### Step 5 — The Docker Alternative
If you prefer to keep your computer's native environment entirely isolated, you can run Cinder entirely inside Docker containers instead of doing the steps above. Choose this path if you are deploying to a production server.

```bash
docker-compose up -d
```

**How do I know it worked?**
Your terminal will print `Started ingest_1` and `Started dashboard_1`. You can run `docker ps` to verify that both containers report a status of `Up`. 

---

<details>
<summary><b>Troubleshooting: Setup & Installation Errors</b></summary>
<br>

> **Error 1: Port 3001 already in use**
> You might see `EADDRINUSE: address already in use :::3001`. This means another application on your computer is occupying the port Cinder needs. 
> **Fix:** Open your `.env` file, change `PORT=3001` to `PORT=3005`, save the file, and run `pnpm run dev` again.

> **Error 2: SQLite permission error**
> You might see `Error: EACCES: permission denied, mkdir './data'`. Your user account lacks permission to create the database folder in this directory.
> **Fix:** Check the folder permissions or run your terminal as an Administrator. Alternatively, change `DATA_DIR=/tmp/cinder-data` inside your `.env` file.

> **Error 3: pnpm command not found**
> You might see `Command 'pnpm' not found`. This means the pnpm package manager is not installed globally on your machine.
> **Fix:** Run the following command exactly: `npm install -g pnpm`. Then retry step 2.

> **Error 4: Dashboard loads but "Cannot connect to ingest"**
> The dashboard opens in the browser, but displays a connection failure to the `/v1` endpoint. 
> **Fix:** This happens if the ingest server crashed in the background. Scroll up in your terminal output to find the red error block from `packages/ingest` and investigate the stack trace. 

> **Error 5: SDK changes not reflecting in browser**
> You make code changes to `packages/sdk/src`, but the demo application doesn't adopt the changes.
> **Fix:** Ensure the rollup watcher is actually running. Sometimes terminal processes crash silently. Stop your terminal using `Ctrl+C` and restart it with `pnpm run dev`.

</details>

---

## SDK Usage

This section covers how to hook the Cinder SDK into a frontend application so that errors and performance metrics flow into your new dashboard.

### PATH A — Test with our included demo application

If you want to see Cinder in action immediately without touching your own code, we included a pre-configured playground.

1. Open a second, new terminal window.
2. Navigate to the example project and start it:

```bash
cd examples/demo-app
pnpm install
pnpm run dev
```

**How do I know it worked?**
Open `http://localhost:5174` in your browser. Click the large red "Trigger Test Error" button on the screen. Switch back to your Cinder dashboard at `http://localhost:5173` — within 5 seconds, you will see a new error appear on your Overview page. 

You have successfully tested the data ingestion pipeline!

### PATH B — Add Cinder to your own application

When you are ready to monitor your real application, you need to install the SDK into your project's `package.json`.

```bash
pnpm add cinder-sdk
```

Next, import the SDK into the very first file that loads in your application (like `main.js`, `index.js`, or `App.tsx`). You must call the installation function exactly like this. Note that a **DSN** (Data Source Name) is a URL that tells the SDK exactly what server address to send all the collected data to.

```javascript
import { init } from 'cinder-sdk';

init({
  dsn: 'http://localhost:3001/v1',
  appId: 'my-frontend',
  environment: 'production',
  release: '1.0.0'
});
```

#### Wrapping your React components

If you are using React, we highly recommend wrapping your application in our `ErrorBoundary`. This guarantees that if a component crashes, the application won't break the entire page, and the error will always be caught.

```tsx
import { CinderErrorBoundary } from 'cinder-sdk/react';

function App() {
  return (
    <CinderErrorBoundary fallback={<p>Something broken!</p>}>
      <MyRouter />
    </CinderErrorBoundary>
  );
}
```

#### Next.js client-side execution guard

Cinder relies on browser APIs like `window` and `document` to function properly. If you use a server-side framework like Next.js, ensure you initialize the SDK strictly on the client.

```tsx
if (typeof window !== 'undefined') {
  init({
    dsn: 'http://localhost:3001/v1',
    appId: 'my-frontend'
  });
}
```

#### Tracking custom events

Sometimes you want to measure when a user successfully takes a business action. These three exact examples demonstrate different ways to log custom events into Cinder.

```javascript
import cinder from 'cinder-sdk';

// 1. Log a user's subscription upgrade
cinder.track('Plan Upgrade', { plan: 'Enterprise', mrr: 150 });

// 2. Identify the specific user currently logged in
cinder.setUser({ id: 'usr_892', email: 'alex@acme.com' });

// 3. Mark significant UI events for later debugging context
cinder.addTag('checkout_state', 'payment_pending');
```

**How do I know it worked?**
Open your browser's Developer Tools, navigate to the Network tab, and refresh your application. Filter the network traffic by typing `v1/events`. You should see `POST` requests being sent successfully (with a 202 status code) every few seconds.

You have successfully instrumented your own application for deep observability!

### SDK Configuration Reference

When calling the `init()` function, you can provide several options to customize behavior.

| Option | What it does | Default |
| :--- | :--- | :--- |
| `dsn` | The full HTTP URL of your Cinder ingest server. | *Required* |
| `appId` | A unique string identifying this specific project. | *Required* |
| `environment` | Helps you separate 'staging' from 'production' errors. | `'development'` |
| `release` | Your current app version. Used to map stack traces. | `undefined` |
| `sampleRate` | Decimal between 0.0 and 1.0. Lower it to save database space. | `1.0` |
| `sessionReplay` | Boolean to enable recording the user's screen interactions. | `false` |
| `maskInputs` | Replaces user-typed text in passwords with `***` for privacy. | `true` |
| `debug` | Prints detailed logs directly inside your browser console. | `false` |

---

<details>
<summary><b>Troubleshooting: SDK Usage Errors</b></summary>
<br>

> **Error 1: Network requests to /v1/events are failing with 404**
> Your `dsn` configuration does not include the `/v1` suffix at the end of the URL.
> **Fix:** Ensure your SDK initialization looks exactly like `dsn: 'http://localhost:3001/v1'`.

> **Error 2: window is not defined**
> You are trying to initialize Cinder inside a Node.js context (like Next.js Server Components).
> **Fix:** Move the `init()` call into a `useEffect` hook, or wrap the initialization block in an `if (typeof window !== 'undefined')` condition.

> **Error 3: React imports are missing**
> Importing `cinder-sdk/react` throws a module resolution error in TypeScript.
> **Fix:** Ensure you have compiled the SDK using `pnpm build` in the monorepo root at least once, so that the nested package exports are constructed.

> **Error 4: Rate limit exceeded**
> Your browser receives HTTP 429 errors in the network tab when sending data.
> **Fix:** Your application is sending more than 1,000 events per minute. Identify infinite loops in your code, or increase the ingest rate-limit in `packages/ingest/src/db/rateLimit.ts`.

> **Error 5: CORS policy blocked the request**
> The browser refuses to send data to Cinder due to Cross-Origin Resource Sharing rules.
> **Fix:** Ensure your `.env` file for the ingest server possesses an explicit `ALLOWED_ORIGINS=*` setting and that the ingest server was restarted.

</details>

---

## Dashboard Navigation

The Cinder dashboard is your central command center. It turns noisy raw data into highly actionable insights. 

### Overview Page
The Overview page is for getting an immediate pulse on your application health. It shows aggregate numbers for total users, overall system uptime, and a high-level chart of error spikes over the last 24 hours. Good numbers here look like flat error lines and high uptime percentages. If you see a massive spike in the area chart, you know a critical outage is currently happening.

[ADD SCREENSHOT: Overview page showing the main charts and metrics row]

### Errors Page
The Errors page lists every single exception caught by the SDK. A list of **breadcrumbs** (a chronological timeline of exactly what buttons the user clicked and what API calls happened right before the crash) is available when you click an error. Good error management means keeping the "Unhandled" list empty. If the list is full of red badges, your application requires immediate patching.

[ADD SCREENSHOT: Errors page with a detail drawer open]

### Session Replay
The Session Replay page allows you to watch a direct reconstruction of a user's browser tab. **Session replay** is a feature that captures DOM mutations, allowing you to see exactly what the user saw without recording actual video files. A good workflow here involves skipping directly to the red markings on the timeline scrubber, as those indicate when the friction or errors occurred.

[ADD SCREENSHOT: Replay page showing the video scrubber and sidebar timeline]

### Performance Page
The Performance page tracks how fast your application loads for users across the world. It measures Web Vitals utilizing **p75** percentiles. A percentile like p75 means that 75 percent of your users experience a loading time faster than the listed number. 

You will encounter several **Apdex** parameters here. Apdex is an industry standard score from 0 to 1 that measures overall user satisfaction with response times. A score above 0.90 is fantastic, while a score below 0.70 means users are extremely frustrated.

This page tracks four core vitals:
- **LCP** (Largest Contentful Paint): How long it takes the biggest image or text block to become visible.
- **INP** (Interaction to Next Paint): How fast the application responds when a user clicks a button.
- **CLS** (Cumulative Layout Shift): How much the screen jumps around while loading.
- **TTFB** (Time to First Byte): How long the browser waits before receiving the first piece of data from the web server.

[ADD SCREENSHOT: Performance waterfall chart inside the glass panel]

### Settings Page
The Settings page manages your integration data and retention policies. This is where you upload **Source maps** — specialized files that translate messy, minified production code back into readable files with exact formatting and line numbers. Good maintenance here means ensuring your source maps are uploaded after every production deployment.

[ADD SCREENSHOT: Settings page showing the drag-and-drop source map zone]

### The Daily Action Plan

What should you do when you first log in for the day? Follow this 6-step loop:
1. Open the **Overview** to check if there are newly formed error spikes.
2. Navigate to the **Errors** page and open the most frequent unhandled exception.
3. Read the **breadcrumbs** timeline to see the context leading up to the issue.
4. Watch the **Session Replay** to visually confirm the user behavior that triggered the bug.
5. Fix the bug in your code, push an update, and mark the error as "Resolved" in Cinder.
6. Check your dashboard tomorrow to confirm the error rate drops!

---

## Tests & Benchmarks

Cinder is built to be extremely robust. We include extensive automated testing and throughput benchmarks.

### 1. Run all tests
To execute the entire test suite across all three monorepo packages, run the following exact command from the root directory.

```bash
pnpm test
```

**How do I know it worked?**
Your terminal will print output from the Vitest test runner. You should look for a bright green confirmation message similar to `Test Files  12 passed (12)`. 

You have successfully verified the integrity of the platform!

### 2. Run tests by package
Sometimes you only want to test the portion of the codebase you are actively modifying. Use these exact commands to focus your testing efforts:

```bash
# Test only the browser SDK logic
pnpm --filter cinder-sdk run test

# Test only the database and API routes
pnpm --filter cinder-ingest run test

# Test only the React dashboard components
pnpm --filter cinder-dashboard run test
```

### 3. What the tests cover

| Test Area | What it verifies | Why it matters |
| :--- | :--- | :--- |
| **Error fingerprinting** | Ensures identical errors are correctly grouped together by hashing the stack trace. | Prevents one repeated error from flooding your dashboard with thousands of individual rows. |
| **Breadcrumb capture** | Verifies that user clicks and `console.log` statements are properly intercepted. | Guarantees you always have accurate context when investigating an issue. |
| **Ingest rate limiting** | Spams the API with thousands of events and ensures rejection kicks in. | Protects your server database from denial-of-service attacks or malfunctioning SDK loops. |
| **Source map resolution** | Simulates uploading a compiled map and verifies stack trace translations. | Ensures developers can actually read the code lines where bugs originated. |
| **Beacon transport** | Replaces the browser's `navigator.sendBeacon` and tests queue dispatch logic. | Guarantees that data leaves the browser successfully even if the user closes the internet tab. |

### 4. Benchmarks
Cinder relies on the SQLite Write-Ahead-Log format to handle massive traffic. You can run our benchmark script to verify your computer's capability.

```bash
pnpm --filter cinder-ingest run benchmark
```

**How do I know it worked?**
The script will output a table of throughput results. Here is what an excellent, passing benchmark looks like on standard hardware. Notice how the database successfully writes thousands of events per second with an exceptionally low error percentage.

| Metric | Passing Criteria | 
| :--- | :--- | 
| **Throughput** | > 2000 requests per second |
| **Average Latency**| < 10 milliseconds |
| **P99 Latency** | < 50 milliseconds |
| **Failed Requests**| 0% |

You have successfully validated your server performance boundaries!

### 5. SDK Bundle Size Check
We have strict requirements that the frontend SDK does not bloat your users' internet downloads. The compiled SDK format must always stay under 18 kilobytes.

```bash
pnpm --filter cinder-sdk run size
```

**How do I know it worked?**
The terminal will print a formatted file size measurement. If it reads `dist/cinder-sdk.esm.js: 16.4kb (gzipped)`, then your SDK has successfully met the strict payload boundaries.

### 6. Coverage Report
To view a detailed analysis of what specific lines of code are missing test coverage, run this command to generate an HTML website report.

```bash
pnpm test:coverage
```

**How do I know it worked?**
A new folder named `coverage/` will appear in your project. You can open `coverage/index.html` in your web browser to see the complete visualization. 

### 7. Continuous Integration Note
You don't need to remember to run these tests manually! Whenever you push code to GitHub, the tests execute automatically via GitHub Actions. You can inspect this configuration inside the `.github/workflows/ci.yml` file.

---

<details>
<summary><b>Troubleshooting: Testing Errors</b></summary>
<br>

> **Error 1: Tests timeout after 5000ms**
> Vitest cancels tests if asynchronous code hangs indefinitely.
> **Fix:** Check your database transaction blocks in the ingest tests to ensure connections are being explicitly closed.

> **Error 2: Benchmark script fails to run**
> `autocannon` or `artillery` command not found internally.
> **Fix:** Run `pnpm install` in the root explicitly to ensure development dependencies for benchmarking have been fulfilled.

> **Error 3: SDK size exceeds 18KB**
> The `size` script throws an exit code 1 because the bundle exceeds the boundary limit.
> **Fix:** Check the imports in `packages/sdk/src/index.ts`. Ensure you have not accidentally imported an unoptimized library like `lodash`.

> **Error 4: Rate limit tests flap or fail intermittently**
> Tests expecting a 429 status code are accidentally receiving a 202 Success.
> **Fix:** Ensure tests execute sequentially or use uniquely isolated `appId` strings per test runner, otherwise parallel windows manipulate the same rate-limit bucket.

> **Error 5: Coverage HTML not generating**
> The `test:coverage` script succeeds, but the `coverage/` folder is empty.
> **Fix:** Vitest requires the `@vitest/coverage-v8` extension for proper instrumentation. Ensure it exists within your `package.json` devDependencies.

</details>
