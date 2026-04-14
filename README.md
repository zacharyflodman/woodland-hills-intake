# Woodland Hills Intake App

This is a Vercel-ready React app for Woodland Hills staff requests.

## What is included
- Home page matching your intake structure
- Inventory Request form
- Maintenance Request form placeholder
- Ops / Safety / Suggestions form placeholder
- Upload placeholder
- Upcoming events placeholder
- Simple manager dashboard for demo/testing

## Deploy to Vercel
1. Create a Vercel account.
2. Click **Add New Project**.
3. Choose **Browse All Templates / Import** or drag this project folder in.
4. Vercel should detect it as a Vite app automatically.
5. Click **Deploy**.

## Connect Google Forms
Right now the app is set up with blank Google Form settings in `src/App.jsx`.

Search for:
`const formConfig = {`

For each form, replace:
- `actionUrl` with your Google Form `formResponse` URL
- the `entry.xxxxx` values with your real Google Form field entry IDs

### Example
```js
inventory: {
  actionUrl: 'https://docs.google.com/forms/d/e/FORM_ID/formResponse',
  entries: {
    name: 'entry.123456789',
    location: 'entry.987654321',
    item: 'entry.456789123',
    urgency: 'entry.741852963',
    notes: 'entry.159357258',
  },
},
```

## How to find Google Form entry IDs
1. Open the live Google Form.
2. Right click and choose **View Page Source**.
3. Search for a question title or search for `entry.`
4. Match each visible form field to its `entry.xxxxxxxx` ID.

## Email routing
Use the Google Sheet tied to each form and add a Google Apps Script trigger so new responses email the right people.

## Local development
```bash
npm install
npm run dev
```

## Build locally
```bash
npm install
npm run build
```
