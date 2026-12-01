# YelpCamp

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/RiteshVanaparthi/YelpCamp)

Discover memorable places to camp, share your own finds, and plan your next outdoor escape.

YelpCamp is a full-stack campground discovery and review app built with Express, MongoDB, and server-rendered EJS. Browse a global directory, search and sort camps, view location previews, and contribute listings and reviews.

> **Sample data:** Seeded campgrounds are fictional demo listings near real destinations. They are not verified businesses, reservations, or claims of campsite availability.

## Features

- Browse, search, and sort campground listings; the default discovery view shuffles results.
- See a lightweight, coordinate-based map sketch on each campground's detail page.
- Register, sign in, and manage campground listings and reviews.
- Upload campground photos to Cloudinary and geocode new listings with Mapbox.
- View an interactive Mapbox map when a token is configured, or a local map sketch without one, on campground detail pages.
- Use responsive pages with Helmet security headers, MongoDB-backed sessions, and input validation.
- Check application/database availability at `GET /health`.

## Tech stack

- **Server:** Node.js, Express
- **Views:** EJS, EJS-Mate, Bootstrap
- **Database and sessions:** MongoDB, Mongoose, connect-mongo
- **Authentication:** Passport Local, passport-local-mongoose
- **Location and maps:** Mapbox Geocoding / GL JS, locally generated SVG map sketches, OpenStreetMap links
- **Image uploads:** Multer, Cloudinary

## Requirements

- Node.js 18 or newer
- MongoDB (local or hosted)
- A Mapbox access token for creating listings and enabling interactive maps
- Cloudinary credentials for uploading campground photos

Browsing seeded listings and their local map sketches does not require Mapbox or Cloudinary credentials.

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
| `MAPBOX_TOKEN` | For geocoding and interactive maps | Mapbox access token. Local schematic previews remain available without it. |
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

To add 500 global demo campgrounds to an empty database without deleting existing records:

```sh
node seeds/seedWorldCampgrounds.js
```

This command skips without writing if the `campgrounds` collection already contains documents.

## Deploy to Render

The included [`render.yaml`](./render.yaml) configures a Render web service using the free compute plan and your existing MongoDB Atlas database:

1. Select **Deploy to Render** above and sign in to Render.
2. Connect this GitHub repository and provide your Atlas connection string as `DB_URL` when prompted. Render generates `SECRET`; `NODE_ENV` is set to `production`.
3. Configure Atlas network access to allow connections from the Render service, following the current guidance from both providers.
4. After the first deploy, add `MAPBOX_TOKEN` and the `CLOUDINARY_*` variables in Render's environment settings if you want geocoding, interactive maps, and photo uploads.
5. Verify the deployment at `/health`; it should report a connected database.

Render's [free web services](https://render.com/docs/free) spin down after 15 minutes without traffic and can take about a minute to start again. Render documents free instances as suitable for hobby projects and previews, not production applications. The app stores application data in MongoDB and uploaded photos in Cloudinary rather than relying on the web service's ephemeral local filesystem. Review [Render pricing](https://render.com/pricing) before upgrading to paid compute.

On the service's first successful deploy, the configured one-time hook runs `seeds/seedWorldCampgrounds.js`. It inserts 500 global demo campgrounds only when the Atlas `campgrounds` collection is empty; if any campground documents exist, it logs that seeding was skipped and leaves them unchanged. It never runs the destructive 300-to-500 refresh against Atlas. Keep `DB_URL`, `SECRET`, and provider credentials in Render's environment settings; never commit them or send them in chat.

## Map and image attribution

Campground detail pages use lightweight illustrative SVG map sketches generated from listing coordinates, avoiding third-party tile requests. The **Open in OpenStreetMap** link opens the exact coordinates on OpenStreetMap. Campground photos use Unsplash-hosted images. User-uploaded images are stored in the configured Cloudinary account.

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
