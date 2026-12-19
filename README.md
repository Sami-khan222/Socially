# Socially

A mini social network built for the 3W Full Stack Internship assignment. Users can sign up, post text and/or images, like and unlike, comment, and manage a profile.

## Features
- Sign up and log in with validation, a password strength meter, show/hide password, and JWT in an HTTP-only cookie
- Post composer: text, image, or both, with preview, character count, and Cloudinary upload (JPG/PNG/WEBP, 5 MB max)
- Public feed (all users, newest first) with infinite-scroll pagination, skeletons, empty and error/retry states
- Like/unlike with optimistic UI and rollback; duplicate likes are impossible (atomic Mongo update). Click the count to see who liked
- Comments with avatar, username and timestamp; Enter to submit
- Profiles with post count, likes received, edit name/username/photo; edit and delete your own posts
- Explore page and header search (searches post text)
- Responsive layout: sidebar + feed + right rail on desktop, bottom navigation on mobile

## Stack
React 19 + Vite, JavaScript, Material UI + custom CSS, React Router, Axios, Context API, react-hot-toast, lucide-react, date-fns.
Node, Express 4, MongoDB (Mongoose), JWT, bcryptjs, Multer, Cloudinary, Helmet, CORS, express-rate-limit. No Tailwind, no TypeScript.

## Database (exactly two collections)
- `users`: fullName, username (unique), email (unique), password (bcrypt hash), profileImage, timestamps
- `posts`: userId, text, image, likes `[{userId, username}]`, comments `[{userId, username, text, createdAt}]`, timestamps
- Indexes: `createdAt -1`, `userId + createdAt`, `likes.userId`

## Folder structure
```
socially/
├── backend/   server.js, app.js, config/, models/, controllers/, routes/, middleware/, utils/
├── frontend/  src/{components,pages,layouts,context,hooks,services,utils,assets,styles}
├── README.md
└── .gitignore
```

## Local setup
Requires Node 18+ and a MongoDB Atlas (or local) database plus a free Cloudinary account.

```bash
# backend
cd backend
cp .env.example .env      # fill in values
npm install
npm run dev               # http://localhost:5000

# frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

### Environment variables
Backend: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (comma-separated allowed origins), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NODE_ENV`.
Frontend: `VITE_API_URL` (backend origin, no `/api`).

## Deployment
**Backend on Render:** Web Service, root `backend`, build `npm install`, start `npm start`. Add all backend env vars, set `NODE_ENV=production` and `CLIENT_URL` to your Vercel URL. In Atlas, allow Render's IPs (or `0.0.0.0/0`).
**Frontend on Vercel:** root `frontend`, framework Vite, env `VITE_API_URL=https://<your-render-app>.onrender.com`. `vercel.json` already contains the SPA fallback.

Note: in production the cookie is `SameSite=None; Secure` because the two apps live on different domains. Some browsers (Safari, Chrome with third-party cookies blocked) refuse cross-site cookies. If that affects you, serve both apps under one parent domain (for example `app.example.com` and `api.example.com`) with custom domains.

## API
All responses look like `{ success, data }` or `{ success: false, message }`. Everything except register/login/logout needs the auth cookie (or `Authorization: Bearer <token>`).

| Method | Endpoint | Notes |
|---|---|---|
| POST | /api/auth/register | fullName, username, email, password |
| POST | /api/auth/login | email, password (rate limited) |
| POST | /api/auth/logout | clears cookie |
| GET | /api/auth/me | current user |
| POST | /api/posts | multipart: `text`, `image` (either required) |
| GET | /api/posts?page=1&limit=10&q= | newest first, `hasMore` for pagination |
| GET | /api/posts/:id | |
| PUT | /api/posts/:id | owner only, body `{ text }` |
| DELETE | /api/posts/:id | owner only |
| POST / DELETE | /api/posts/:id/like | like / unlike |
| POST | /api/posts/:id/comments | body `{ text }` |
| GET | /api/posts/:id/comments | newest first |
| GET | /api/users/:id | profile + stats (email only for yourself) |
| PUT | /api/users/profile | multipart: fullName, username, profileImage |
| GET | /api/users/:id/posts | paginated |

## Screenshots
Add screenshots here after running the app.
- `docs/feed.png`
- `docs/profile.png`
- `docs/mobile.png`

## Testing status
See the checklist you ran yourself in `docs/` or your notes. Items that need a live MongoDB and Cloudinary (posting, likes, comments, uploads, profile edits) must be verified against your own credentials.
