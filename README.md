# Local Treasure API

Express 5 + MongoDB API for the Local Treasure frontend.

## Run locally

1. Use Node.js 20 or newer.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and fill in your MongoDB, JWT and Cloudinary values.
4. Start development server: `npm run dev`
5. API health check: `GET http://localhost:5000/health`

## Render deployment

- Root directory: repository root
- Build command: `npm install`
- Start command: `npm start`
- Required environment variables: `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Set `FRONTEND_URLS` to comma-separated allowed frontend origins, including the production Vercel URL. Do not include a trailing slash.

## API routes

| Method | Route | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/places` | Public |
| GET | `/api/places/:id` | Public |
| POST | `/api/places` | Bearer token; multipart form, images field supports up to 5 images |
| GET | `/api/reviews/:placeId` | Public |
| POST | `/api/reviews/:placeId` | Bearer token |
| POST | `/api/contact` | Public |
| GET | `/health` | Public |

Place list query parameters: `page`, `limit` (maximum 50), `category`, `city`, and `sort=newest|rating`.

Never commit the real `.env` file or production credentials.
