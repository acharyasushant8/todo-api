# Database & Environment Setup

This API uses **MongoDB** as its persistent store, accessed through **Mongoose**.

## 1. Prerequisites

- Node.js 18+ and npm
- A MongoDB instance — either:
  - **Local MongoDB** (installed on your machine), or
  - **MongoDB Atlas** (free-tier cloud cluster)

## 2. Install dependencies

```bash
cd todo-api
npm install
```

## 3. Configure environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

`.env` contents:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/todo_api
CORS_ORIGIN=*
```

### Option A — Local MongoDB

1. Install MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Start the daemon:
   ```bash
   mongod --dbpath /path/to/your/data/dir
   ```
3. Leave `MONGODB_URI` as:
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/todo_api
   ```
   Mongoose will create the `todo_api` database and `tasks` collection automatically the first time a document is written.

### Option B — MongoDB Atlas (cloud)

1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Under **Database Access**, create a database user with a username/password.
3. Under **Network Access**, add your current IP (or `0.0.0.0/0` for testing).
4. Click **Connect → Drivers**, copy the connection string, and set it in `.env`:
   ```
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster-url>/todo_api?retryWrites=true&w=majority
   ```
   Replace `<user>`, `<password>`, and `<cluster-url>` with your own values. URL-encode any special characters in the password.

## 4. Run the server

```bash
npm run dev     # nodemon, auto-restarts on file changes
# or
npm start        # plain node
```

On success you should see:

```
[db] MongoDB connected: <host>/todo_api
[server] Todo API running in development mode on port 5000
```

## 5. (Optional) Seed sample data

```bash
npm run seed
```

This clears the `tasks` collection and inserts 3 sample tasks, useful for quickly exercising the GET endpoints.

## 6. Verify it's alive

```bash
curl http://localhost:5000/health
# {"success":true,"message":"API is healthy"}
```

## 7. Testing the endpoints

- Import `postman_collection.json` into Postman (**File → Import**), or
- Open `api.http` in VS Code with the **REST Client** extension and click "Send Request" above each block.

Both include ready-to-run requests for all five operations: Create, Read All, Read One, Update, Delete — plus a couple of negative-path examples (missing title → 400, unknown id → 404).

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `[db] Initial connection failed` | Wrong `MONGODB_URI`, MongoDB not running, or IP not whitelisted (Atlas) |
| `ECONNREFUSED 127.0.0.1:27017` | Local `mongod` isn't running |
| `MongoServerError: bad auth` | Wrong Atlas username/password |
| API returns 500 on every request | Check server logs — the global error handler masks details from clients on purpose |
