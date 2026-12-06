<p align="center">
  <img src="icon-square.svg" width="96" alt="Pit Lane logo">
</p>

<h1 align="center">Pit Lane</h1>

<p align="center">
  A simple, good-looking maintenance tracker for every vehicle you own.<br>
  Log every service, see what's coming up, and keep the whole history in your pocket.
</p>

<p align="center">
  <a href="https://pitlaneapp.pages.dev"><b>Open the app →</b></a>
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/garage.png" width="190" alt="Garage"><br><b>Garage</b></td>
    <td align="center" width="25%"><img src="docs/screenshots/service-bay.png" width="190" alt="Service Bay"><br><b>Service Bay</b></td>
    <td align="center" width="25%"><img src="docs/screenshots/ledger.png" width="190" alt="Ledger"><br><b>Ledger</b></td>
    <td align="center" width="25%"><img src="docs/screenshots/history.png" width="190" alt="History"><br><b>History</b></td>
  </tr>
</table>

---

## What it does

Pit Lane keeps track of when each part of your vehicle was last serviced and when it's due next, by miles and by time. It runs in your phone's browser and can be added to your home screen like a normal app. Everything is stored on your device, with no account and no sign-up.

Not sure yet? Tap **View example vehicle** in the garage to explore a fully filled-out vehicle.

## Features

**Garage**
- Keep as many vehicles as you like, each with its own records, odometer and units (miles or kilometres).
- Every vehicle card shows its mileage, what's coming up and any open issues at a glance.
- A guided setup builds a starter maintenance plan from the vehicle's type, engine and drivetrain.

**Service Bay**
- Open issues you're keeping an eye on, like a part on order or a noise to check.
- Items that are overdue or coming up, with a progress bar showing how much life is left.
- Upcoming renewals for documents such as registration and insurance.

**Ledger**
- Every tracked item grouped by area (engine, brakes, tyres and so on), each with its own icon and a dial showing how much life is left.
- Tap any item to see its details, log a service or edit its interval.

**History**
- Every service you've logged, newest first, filterable by item.
- Spend summary: total spent, number of visits, average per visit and cost per mile.
- Parts and labour costs recorded separately, with the shop and notes for each visit.
- **Printable service report**: a clean, paper-sized history you can print or save as PDF, handy when selling a vehicle.

**Also**
- **Fuel log** with fill-ups, cost and economy charts.
- **Mods** list for upgrades and aftermarket parts.
- **Documents** with renewal dates for registration, insurance, warranties and more.
- **Costs** breakdown across services, fuel and mods.
- **Quick log**: tap **+** to log several services in one go.
- **Smartcar odometer** (optional): link a connected car to pull its odometer reading instead of typing it in.
- **Backup and restore**: export everything to a JSON file and load it back on any device.
- Themes (Red, Black, Graphite, White) and a choice of accent colours.
- Works offline once loaded.

## Install it on your phone

1. Open [pitlaneapp.pages.dev](https://pitlaneapp.pages.dev) in Safari (iPhone) or Chrome (Android).
2. Use **Share → Add to Home Screen** (iPhone) or **⋮ → Install app** (Android).
3. Launch Pit Lane from your home screen. It opens full screen like any other app.

## Your data

All of your records live in your browser's local storage on that device. Nothing is sent to a server, except the optional Smartcar odometer read, which goes through the app's own small proxy. Because data stays on the device, export a backup from **Settings** now and then, and use **Restore from a backup** to move to a new phone.

## How it's built

Pit Lane is deliberately small and has no build step.

| File | What it is |
| --- | --- |
| `index.html` | The whole app: HTML, CSS and plain JavaScript in one file. |
| `sw.js` | Service worker that caches the app for offline use. |
| `manifest.json`, `icon*.png`, `icon*.svg` | Home-screen app name and icons. |
| `example/tacoma.json` | The example vehicle (sample data, no personal details). |
| `functions/api/` | Cloudflare Pages Functions that talk to Smartcar for odometer reads. |

It's hosted on **Cloudflare Pages**, which serves the static files and runs the three small functions in `functions/api/`. A static copy also runs on GitHub Pages, without the Smartcar feature.

## Run it locally

You only need a simple web server, since the service worker won't run from a `file://` page.

```sh
git clone https://github.com/TacoBez/Pit-Lane.git
cd Pit-Lane
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Everything works except Smartcar.

To test Smartcar locally as well, use Cloudflare's dev server:

```sh
npx wrangler pages dev .
```

and give it these environment variables (for example in a `.dev.vars` file, which should never be committed):

```
SMARTCAR_APP_ID=...
SMARTCAR_CLIENT_ID=...
SMARTCAR_CLIENT_SECRET=...
```

Your Smartcar app's redirect URI must be `<your site>/api/connected`.

## Deploying

Pushes to `main` deploy automatically to Cloudflare Pages, and each pull request gets its own preview link. When releasing a change, bump `APP_VER` and `APP_BUILD` in `index.html` and `CACHE` in `sw.js` together so phones pick up the new version.
