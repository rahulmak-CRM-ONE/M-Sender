# Gmail Draft App

A React + Vite app that opens Gmail with a pre-filled compose draft. It does not send email automatically.

## Behavior

- Collects `From`, `To`, `Subject`, `Body`, and attachment references.
- Validates that `To`, `Subject`, and `Body` are required.
- Opens Gmail in a new tab with `To`, `Subject`, and `Body` pre-filled via a Gmail compose URL.
- Does not attach files automatically or send email programmatically.
- Displays selected file names and informs the user to attach files manually in Gmail.
- Shows that the `From` field is reference only and Gmail sends from the currently signed-in account.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```
3. Open the app at `http://localhost:5173`.
