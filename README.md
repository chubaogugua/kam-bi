# Kam BI: Reports & Dashboards

Kam BI turns a spreadsheet into an interactive report. It runs on iPhone, on Mac, and in any web browser, so it works on Windows, Android and iPad too. Open a CSV or Excel file, drag fields onto charts, maps and tables, filter with slicers, and share or export the result as a PDF. It works without an account; signing in keeps your reports in sync.

- **Web app (any device):** https://kam-bi.netlify.app
- **iPhone:** Kam BI: Reports & Dashboards (App Store, in review)
- **Mac:** a desktop version built from the same code
- **Privacy:** https://kam-bi.netlify.app/privacy.html
- **Support:** https://kam-bi.netlify.app/support.html

![Home screen](screenshots/1-home.png)

## What is in this repository

| Folder | What it holds |
|---|---|
| `app/` | The iPhone app (Capacitor 7). Open `Kam BI.xcworkspace` in Xcode. The app's screens are in `app/www` and `app/ios/App/App/public`. |
| `website/` | The same app as a website, deployed to Netlify. |
| `server/` | Supabase database schema and the Stripe webhook function, with set-up notes in `SETUP.txt`. |
| `uber-analysis/` | A built-in sample report: New York Uber pickups, April to September 2014 and January to February 2015 (FiveThirtyEight data), with its four data files. |
| `screenshots/` | App Store screenshots. |
| `HOW-TO-UPDATE.txt` | Step-by-step notes for sending an update to Apple and to the website. |

## Building the iPhone app

```bash
cd app
npm install
open "Kam BI.xcworkspace"
```

Choose your iPhone in Xcode and press Run. To upload to App Store Connect, run `app/upload-to-app-store.sh`.

The app targets iOS 15 or later and uses the UIScene lifecycle required by the iOS 27 SDK.

One small change is made inside `node_modules` after `npm install`: in
`@capacitor/filesystem/ios/Sources/FilesystemPlugin/LegacyFilesystemImplementation.swift`, the unused
`let responseType = call.getString("responseType", "text")` line is commented out to clear an Xcode warning. The app builds either way.

## Configuration

`website/config.js` and `app/www/config.js` hold the Supabase project URL and its **publishable** key, which is safe to share. Secret keys (the Supabase service role key and the Stripe keys) are never stored here; they are set as Supabase secrets, as `server/SETUP.txt` explains.

## Author

Chuba Ogugua
