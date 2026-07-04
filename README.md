# Task 10 — Uploads, Docker & Socket.IO Chat

Express app with local + Cloudinary file uploads, Docker (Node + MongoDB), and a real-time chat using Socket.IO.

---

## Environment Variables

Create a `.env` file in the project root (use `.env.example` as a template). Ensure these variables are populated before starting the application:

| Variable | Description | Example / Default |
|----------|-------------|-------------------|
| `PORT` | Server port | `3000` |
| `MONGODB_URL` | MongoDB connection URI | `mongodb://localhost:27017/task10` |
| `JWT_SECRET_KEY` | Secret for signing JWT access tokens | `your_super_secret_access_key` |
| `REFRESH_JWT_SECRET_KEY` | Secret for signing refresh tokens | `your_super_secret_refresh_key` |
| `CLOUD_NAME` | Cloudinary Cloud Name (from Cloudinary dashboard) | `your_cloudinary_name` |
| `API_KEY_CLOUD` | Cloudinary API Key (from Cloudinary dashboard) | `your_cloudinary_api_key` |
| `API_SECRET_CLOUD` | Cloudinary API Secret (from Cloudinary dashboard) | `your_cloudinary_api_secret` |

---

## Running Locally (Without Docker)

### Prerequisites

- Node.js 18+
- MongoDB running locally on `mongodb://localhost:27017`

### Install & Start

```bash
npm install
npm start          # node src/app.js
# or
npm run watch      # nodemon (auto-restart on changes)
```

The server starts on `http://localhost:3000`.

---

## Running with Docker

Build and start both services (API + MongoDB):

```bash
docker compose up --build
```

What happens:
1. Builds the Node.js image from `Dockerfile` (node:18-alpine).
2. Pulls the official `mongo:8.0` image.
3. Creates a named volume `mongo_data` to persist MongoDB data on your host.
4. Injects environment variables — `MONGODB_URL` is configured to `mongodb://mongo:27017/task10` inside the docker-compose network so that the API container can connect to the MongoDB container.
5. Exposes the API on `http://localhost:3000` and MongoDB on `http://localhost:27017`.

### Stop Services

```bash
docker compose down        # stop & remove containers
docker compose down -v     # also delete the database volume (resets DB)
```

---

## API Endpoints

### Health Check

```
GET /api/health
Response: "API is Healthy"
```

### File Uploads

Both endpoints accept `multipart/form-data` with a file attachment.

* **Allowed image MIME types:** `image/jpeg`, `image/png`, `image/webp`
* **Max file size:** 5 MB
* **Field name:** `file`

#### 1. Upload Locally

```
POST /api/v1/upload/local
```

Saves the file to `uploads/images/` (auto-sorted by MIME type).

##### How to test with `curl`:
```bash
curl -X POST http://localhost:3000/api/v1/upload/local \
  -F "file=@/path/to/your/image.png"
```

##### Success response (`201`):
```json
{
  "path": "uploads/images/image-1748900000000-123456789.png"
}
```

Uploaded files are served statically at `http://localhost:3000/uploads/images/<filename>`.

#### 2. Upload to Cloudinary

```
POST /api/v1/upload/cloud
```

Uploads the file buffer to Cloudinary and returns the secure URL.

##### How to test with `curl`:
```bash
curl -X POST http://localhost:3000/api/v1/upload/cloud \
  -F "file=@/path/to/your/image.png"
```

##### Success response (`201`):
```json
{
  "path": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/sample.jpg"
}
```

##### Error response (`500` or `400`):
```json
{
  "message": "Failed to upload files to cloud storage"
}
```

### Auth Routes

```
POST /api/v1/auth/signup     — Create a new account
POST /api/v1/auth/login      — Log in
POST /api/v1/auth/logout     — Log out (requires auth)
GET  /api/v1/auth/profile    — Get current user profile (requires auth)
```

### Items CRUD

```
GET    /api/v1/items          — List all items
GET    /api/v1/items/:id      — Get one item
POST   /api/v1/items          — Create an item
PUT    /api/v1/items/:id      — Update an item
DELETE /api/v1/items/:id      — Delete an item
```

---

## Socket.IO Chat Events

Socket.IO is mounted on the same HTTP server at `http://localhost:3000`.

### Client → Server (Client Emits)

| Event | Payload | Description |
|-------|---------|-------------|
| `chat:join` | `{ username: string }` | Join the chat room |
| `chat:message` | `{ username: string, text: string }` | Send a message |
| `chat:typing` | `{ username: string }` | Notify others that you are typing |

### Server → Client (Client Listens)

| Event | Payload | Description |
|-------|---------|-------------|
| `chat:message` | `{ username, text, timestamp }` | Receive a message (broadcast to all) |
| `chat:join` | `{ username }` | A new user joined (broadcast to others) |
| `chat:typing` | `{ username }` | Another user is typing (broadcast to others) |
| `chat:leave` | `{ username, message }` | A user disconnected |
| `chat:users_list` | `string[]` | Updated list of online usernames |
| `chat:history` | `Message[]` | Last messages on join (from MongoDB) |
| `chat:error` | `{ message: string }` | Error feedback (e.g. failed message send) |

### Testing in Browser Console

Open two browser tabs, press `F12` and run:

**Tab 1 (Ali):**
```js
const socket = io("http://localhost:3000");
socket.emit("chat:join", { username: "Ali" });
socket.emit("chat:message", { username: "Ali", text: "Hello everyone!" });
```

**Tab 2 (Sara):**
```js
const socket = io("http://localhost:3000");
socket.on("chat:message", (data) => console.log("New message:", data));
socket.on("chat:typing", (data) => console.log(data.username, "is typing..."));
socket.emit("chat:join", { username: "Sara" });
socket.emit("chat:typing", { username: "Sara" });
```

Messages are persisted in MongoDB and sent to new joiners via `chat:history`.

---

## Project Structure

```
.
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example
├── package.json
├── README.md
├── uploads/
│   └── images/
└── src/
    ├── app.js                    # Entry point — Express + HTTP + Socket.IO
    ├── routes/
    │   ├── auth.route.js
    │   ├── item.route.js
    │   └── upload.route.js
    ├── controllers/
    │   ├── auth.controller.js
    │   ├── item.controller.js
    │   └── upload.controller.js
    ├── middlewares/
    │   ├── auth.js
    │   ├── errorHandler.js
    │   ├── limiter.js
    │   ├── multer.js             # Multer config (local + cloud)
    │   ├── notFound.js
    │   ├── validate.js
    │   └── xss.js
    ├── models/
    │   ├── Item.js
    │   ├── Message.js            # Chat message schema
    │   └── User.js
    ├── socket/
    │   └── chat.js               # Socket.IO event handlers
    ├── utils/
    │   ├── asyncHandler.js
    │   ├── cookiesService.js
    │   ├── jwtService.js
    │   ├── passwordService.js
    │   ├── refreshTokenService.js
    │   ├── tmp/                  # Temp files for Cloudinary upload
    │   └── uploadToCloudinary.js
    └── validators/
        ├── auth.validate.js
        └── item.validate.js
```

## 📝 API Usage Examples (Postman)

### Signup a New User
```json
{   
    "name": "Ammar",
    "email": "ammar@gmail.com",
    "password": "Abokaram@$98"
}
```

### Login User
```json
{   
    "email": "ammar@gmail.com",
    "password": "Abokaram@$98"
}
```
### Add Item
```json
{
    "title": "img",
    "image": "http://localhost:3000/uploads/images/img-1783170717094-893242501.PNG"
}
```
### Update Item
```json
{
    "title": "update img",
    "image": "http://localhost:3000/uploads\\images\\new_img_1783170717094-893242501.PNG"
}
```

## Documentation
- [Postman Documentation](https://documenter.getpostman.com/view/49267230/2sBY4HUjR4)