# SecureVault - Mobile Installation Guide

To use SecureVault as a native-like app on your Android phone:

## 1. Deploy the App
1. **GitHub Pages (Easiest):**
   - Create a GitHub repository.
   - Upload all files (`index.html`, `index.tsx`, `App.tsx`, etc.).
   - Go to **Settings > Pages** and enable GitHub Pages for your `main` branch.
   - Copy the provided URL.

## 2. Install on Android
1. Open the URL in **Google Chrome** on your Android phone.
2. Tap the **three-dot menu (⋮)** in the top right corner.
3. Select **"Install app"** or **"Add to Home screen"**.
4. The app will now appear in your app drawer with its own icon.
5. Open it from your home screen; it will run in a full-screen, standalone mode.

## 3. Security & Data
- **Local Storage:** Your passwords are encrypted using your Master Password and stored in your browser's `localStorage`.
- **Persistence:** Because this is a web app, clearing your browser's "Cached images and files" or "Cookies and site data" **will delete your vault**.
- **Backup:** Periodically export your data (you can add an export button to `App.tsx` to download a JSON file of your encrypted entries) to ensure you don't lose access.
