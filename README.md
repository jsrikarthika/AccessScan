# AccessScan – Website Accessibility Auditor

AccessScan is a web-based accessibility auditing tool that helps developers identify common accessibility issues on websites. It scans webpages using Playwright and axe-core and provides clear explanations and suggested fixes.

## Features

- **Automated Accessibility Scanning:** Scan websites using Playwright and axe-core.
- **Violation Detection:** Identify accessibility issues and classify them by severity.
- **Accessibility Score:** View an estimated score based on detected violations.
- **Issue Explanations:** Understand what each accessibility issue means and why it matters.
- **Suggested Fixes:** Get practical recommendations and sample code to resolve issues.
- **Scan History:** View previous scans, with history saved in browser local storage.
- **Download Reports:** Export scan results as JSON reports.
- **User-Friendly Dashboard:** View scan results through a simple dashboard.

## Tech Stack

**Frontend**
- React.js
- Vite
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js

**Testing and Accessibility**
- Playwright
- axe-core

## Project Structure

```text
AccessScan/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── backend/
│   ├── index.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd AccessScan
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Start the Backend

```bash
node index.js
```

### 4. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 5. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## How It Works

1. Enter a website URL in AccessScan.
2. The backend opens the website using Playwright.
3. axe-core analyzes the webpage for accessibility violations.
4. Detected issues are categorized by severity.
5. AccessScan displays explanations, suggested fixes, and an estimated accessibility score.
6. Users can review previous scans and download JSON reports.

## Accessibility Score

AccessScan calculates an estimated score by deducting points for detected violations based on their severity.

This score is an internal project metric and is not an official WCAG compliance rating.

## Future Improvements

- PDF report generation.
- More detailed accessibility recommendations.
- Enhanced scan history management.
- Improved dashboard visualizations.
- Deployment for public access.

## Author

Developed as an academic project using React, Node.js, Playwright, and axe-core.