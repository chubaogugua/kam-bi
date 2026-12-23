# Kam BI: Reports & Dashboards

Kam BI turns a spreadsheet into an interactive report. It runs on iPhone, on Mac and Windows, and in any web browser. Open a CSV or Excel file, or paste a Google Sheets link, and Kam BI builds a first dashboard for you. Then drag fields onto charts, maps and tables, filter with slicers, and share or export the result as a PDF. It works without an account; signing in is optional.

- **iPhone:** [Kam BI: Reports & Dashboards on the App Store](https://apps.apple.com/app/kam-bi-reports-dashboards/id6850376670) (version 1.0 is live; 1.1 is with Apple for review)
- **Web app (any device):** https://kam-bi.netlify.app
- **Mac and Windows:** desktop apps built from the same code
- **Privacy:** https://kam-bi.netlify.app/privacy.html
- **Support:** https://kam-bi.netlify.app/support.html

## What is new in 1.1

- A new look and app icon, with a Home screen that shows your main number, its trend, insights in plain English and your goals
- **Talk to Kam BI:** type “sales by region as a pie chart” or “make a dashboard”, tap Go, and Kam BI builds it with simple rules on the device
- Your own colours for charts, values and words
- A back arrow on every screen, and Light or dark: Follow my phone, Light always or Dark always
- Saved reports keep their data on the device, Google Sheets links stay live, and files with hundreds of thousands of rows load in seconds
- New templates (Uber data analysis, Uber 2027 forecast, marketing and coffee shop sales) and a 30-chapter built-in guide

| Home | Dashboard | Talk to Kam BI | 2027 forecast | Guide |
|---|---|---|---|---|
| ![Home](screenshots/1-home.png) | ![Dashboard](screenshots/2-report.png) | ![Talk to Kam BI](screenshots/3-talk.png) | ![2027 forecast](screenshots/4-forecast.png) | ![Guide](screenshots/5-guide.png) |

## What is in this repository

| Folder | What it holds |
|---|---|
| `app/` | The iPhone app (Capacitor 7). Open `Kam BI.xcworkspace` in Xcode. The app's screens are in `app/www` and `app/ios/App/App/public`. |
| `website/` | The same app as a website, deployed to Netlify. |
| `server/` | Supabase database schema and the Stripe webhook function, with set-up notes in `SETUP.txt`. |
| `uber-analysis/` | A built-in sample report: New York Uber pickups, April to September 2014 and January to February 2015 (FiveThirtyEight data), with its four data files. |
| `screenshots/` | Screenshots of version 1.1. |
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
