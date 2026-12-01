# YelpCamp

Discover memorable places to camp, share your own finds, and plan your next outdoor escape.

YelpCamp is a full-stack campground discovery and review app built with Express, MongoDB, and server-rendered EJS. Browse a global directory, search and sort camps, view location previews, and contribute listings and reviews.

> **Sample data:** Seeded campgrounds are fictional demo listings near real destinations. They are not verified businesses, reservations, or claims of campsite availability.

## Features

- Browse, search, and sort campground listings; the default discovery view shuffles results.
- See location-aware photos and approximate OpenStreetMap previews for each campground.
- Register, sign in, and manage campground listings and reviews.
- Upload campground photos to Cloudinary and geocode new listings with Mapbox.
- View interactive Mapbox maps when a token is configured; OpenStreetMap previews work without one.
- Use responsive pages with Helmet security headers, MongoDB-backed sessions, and input validation.
- Check application/database availability at `GET /health`.

## Tech stack

- **Server:** Node.js, Express
- **Views:** EJS, EJS-Mate, Bootstrap
- **Database and sessions:** MongoDB, Mongoose, connect-mongo
- **Authentication:** Passport Local, passport-local-mongoose
- **Location and maps:** Mapbox Geocoding / GL JS, OpenStreetMap tiles
- **Image uploads:** Multer, Cloudinary

## Requirements

- Node.js 18 or newer
- MongoDB (local or hosted)
- A Mapbox access token for creating listings and enabling interactive maps
- Cloudinary credentials for uploading campground photos

Browsing seeded listings and their approximate map previews does not require Mapbox or Cloudinary credentials.

## Run locally

1. Clone the repository and enter the project directory:

   ```sh
   git clone https://github.com/RiteshVanaparthi/YelpCamp.git
   cd YelpCamp
   ```

2. Install the locked dependencies:

   ```sh
   npm ci
   ```

3. Copy `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell) and set the values you need.

4. Start MongoDB, then start the app:

   ```sh
   npm start
   ```

5. Open [http://localhost:3000](http://localhost:3000). Check the server and database with [http://localhost:3000/health](http://localhost:3000/health).

## Configuration

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | HTTP port; defaults to `3000`. |
| `DB_URL` | Yes for hosted deployments | MongoDB connection string; defaults locally to `mongodb://localhost:27017/yelp-camp`. |
| `SECRET` | Yes in production | Strong secret used to sign sessions. The app refuses to start in production without it. |
| `MAPBOX_TOKEN` | For geocoding and interactive maps | Mapbox access token. OpenStreetMap previews remain available without it. |
| `CLOUDINARY_CLOUD_NAME` | For photo uploads | Cloudinary cloud name. |
| `CLOUDINARY_KEY` | For photo uploads | Cloudinary API key. |
| `CLOUDINARY_SECRET` | For photo uploads | Cloudinary API secret. |
| `NODE_ENV` | No | Set to `production` when hosted. |

Never commit `.env` or real credentials. Use the hosting provider's secret/environment-variable settings for deployment.

## Sample data

On an empty database, seed 300 US demo campgrounds:

```sh
node seeds/index.js
```

The seed command skips a database that already contains campgrounds. To convert that specific 300-record demo dataset into 500 global demo campgrounds, run this one-time refresh:

```sh
node seeds/refreshWorldCampgrounds.js
```

**The global refresh removes 200 randomly selected unowned demo records before adding 400 global samples.** It checks that the database matches the expected 300-record starting state and skips if the refresh has already run. Do not use it to modify a database containing data you need to preserve.

To refresh the generated descriptions and photos on unowned sample listings:

```sh
node seeds/refreshCampgroundContent.js
```

## Deployment

YelpCamp is a long-running Node.js web app, not a static site. Deploy it to a Node-capable host and configure:

1. A reachable MongoDB database in `DB_URL`.
2. A strong `SECRET` and `NODE_ENV=production`.
3. `PORT` as provided by the hosting platform.
4. Mapbox and Cloudinary credentials if users need to create geocoded listings and upload photos.
5. HTTPS and the platform's proxy settings; the app enables Express proxy trust in production.

Start the production server with:

```sh
npm ci --omit=dev
npm start
```

After deployment, verify `/health` reports a connected database. Database provisioning, environment secrets, and hosting costs depend on the provider; configure these in that provider's dashboard rather than committing them to GitHub.

## Map and image attribution

Approximate map previews use OpenStreetMap tiles and include OpenStreetMap attribution. Campground photos use Unsplash-hosted images. User-uploaded images are stored in the configured Cloudinary account.

## Project layout

```text
controllers/   Request handlers
models/        Mongoose models
routes/        Express routes
views/         EJS pages, layouts, and partials
public/        Stylesheets, browser scripts, and logo assets
seeds/         Demo data and one-time sample-data refresh scripts
utils/         Shared helpers and error utilities
```

## Tests

Automated tests are not configured yet. The `npm test` script is currently a placeholder.
