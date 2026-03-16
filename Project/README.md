# Media Storage Website

A simple web application for uploading, viewing, and downloading media files using Firebase Storage and Hosting.

## Features

- Upload images and videos from your device
- Display uploaded media in a gallery layout
- Show image previews and playable videos
- Download any uploaded file
- Automatic gallery updates after uploads

## Setup Instructions

1. **Create a Firebase Project:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or use an existing one

2. **Enable Firebase Storage:**
   - In your Firebase project, go to Storage
   - Click "Get started" to enable Cloud Storage
   - Set up the storage bucket (default rules should work for this demo)

3. **Get Firebase Configuration:**
   - Go to Project Settings (gear icon)
   - Scroll to "Your apps" section
   - If no web app exists, click "Add app" and select Web
   - Copy the config object

4. **Update Configuration:**
   - Open `index.html`
   - Replace the `firebaseConfig` object with your actual Firebase config

5. **Update Project ID:**
   - Open `.firebaserc`
   - Replace `"your-firebase-project-id"` with your actual Firebase project ID

6. **Install Firebase CLI (if not already installed):**
   - Install Node.js from [nodejs.org](https://nodejs.org/)
   - Run: `npm install -g firebase-tools`
   - Login: `firebase login`

7. **Deploy to Firebase Hosting:**
   - Run: `firebase deploy --only hosting`
   - Your site will be live at the provided URL

## Local Development

To run locally:
- Open `index.html` in a web browser
- Note: Firebase Storage requires the site to be served from a server (not file:// protocol) for uploads to work properly

## Project Structure

- `index.html` - Main HTML file
- `style.css` - CSS styles
- `script.js` - JavaScript for Firebase integration
- `firebase.json` - Firebase hosting configuration
- `.firebaserc` - Firebase project configuration

## Security Note

This demo uses Firebase Storage with default security rules. For production use, configure appropriate security rules to control access to your storage bucket.