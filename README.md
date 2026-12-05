# Retrieva

Turn uploaded documents and a public GitHub repository into cited resume bullets, STAR interview stories, and coaching answers.

The backend indexes each signed-in user's files and answers only from those chunks. The web app is a React client: sign up, upload a resume, look up a GitHub user, open a repository, and generate drafts from its README plus the indexed documents.

Version 0.1.0. Declared license: MIT (`backend/pyproject.toml`).

## Stack

- **API:** Python 3.11+, FastAPI, Pydantic, SQLAlchemy 2, Uvicorn
- **Database:** PostgreSQL with the `vector` extension (pgvector), accessed through `psycopg`
- **Models:** OpenAI embeddings (`OPENAI_EMBED_MODEL`, 1536 dimensions) and chat (`OPENAI_CHAT_MODEL`)
- **Parsing:** `pypdf` for PDFs; plain text is decoded from the file bytes
- **Auth:** Argon2 password hashes (`pwdlib`) and an HTTP-only `session` cookie
- **Web UI:** React 19, TypeScript, Vite, React Router, react-dropzone (`frontend/retrieva-app`)

`gradio` and `ollama` are listed in `backend/pyproject.toml`. No application module imports them.

## Layout

```
backend/src/main.py                 FastAPI app, CORS, startup
backend/src/api/v1/                 /user and /document routes
backend/src/services/               auth, upload, chunking, retrieval, prompts
backend/src/models/                 users, sessions, stored files, chunks
backend/src/schemas/                request and response models
frontend/retrieva-app/src/          React routes and API calls
backend/docker-compose.yaml         pgvector service and API container
backend/Dockerfile.web              image that installs the Python project
backend/boot/docker-run.sh          gunicorn entrypoint used by the image
```

Run the API with `backend/src` on `PYTHONPATH`. Imports are `api`, `services`, `models`, and `database`, not the `retrieva` package. That package only exposes `__version__`.

## Indexing

`POST /document/` accepts multipart form data: `file`, and optional `title` and `description`.

1. The file must be `application/pdf` or `text/plain`, non-empty, and at most 5 MB.
2. PDF bytes are read with `pypdf`. Anything else in the allow-list is decoded as text (`errors="ignore"`).
3. Empty extracts are rejected with 422.
4. Text is split into 800-character chunks with a 150-character overlap.
5. Chunks are embedded in batches of 32 and stored on `document_chunks` (`Vector(1536)`), tied to `stored_files`.
6. Indexing deletes that file's previous chunks first.

Extracted text is kept on `stored_files.extracted_text`. The raw bytes are not written to disk; `stored_name` is a unique id only.

## Answering

`POST /document/chat` takes JSON:

```json
{ "message": "What did I ship?", "task": "coach" }
```

`task` is `coach` (the default), `bullets`, or `star`. The route requires a session and only searches chunks whose file belongs to that user.

1. If the user has no chunks, the answer is `Upload and index some documents first`.
2. Otherwise the message is embedded and the 4 nearest chunks are loaded with pgvector cosine distance.
3. Those chunks are joined into the system prompt for the selected task:
   - **coach** — answer from the context, or say the documents do not contain the answer
   - **bullets** — 2 to 4 past-tense resume bullets, each followed by a `[1] path:line-range` citation drawn from the context
   - **star** — one Situation / Task / Action / Result story; unsupported fields stay `Not in the documents yet.`
4. The OpenAI chat call is streamed inside the server. The HTTP handler waits for the full text, appends a **Sources** section (stored-file id, chunk index, and a 120-character excerpt), and returns `{ "answer": "..." }`.

The service function accepts a history list. The route always passes `[]`. Nothing is written to a conversation table. `backend/src/models/message.py`, `conversation.py`, and `collection.py` are empty.

## Auth

| Method | Path | Session | Behavior |
| --- | --- | --- | --- |
| `POST` | `/user/` | no | Create a user. Username and email are unique. Password minimum length is 8. A duplicate returns 409. |
| `POST` | `/user/login` | no | Check username and password. On success, set an HTTP-only `session` cookie (`SameSite=Lax`) that expires in 30 days, and return the user. |
| `GET` | `/user/me` | yes | Return the user for the cookie. |
| `GET` | `/user/` | no | List usernames and emails. |
| `GET` | `/user/{id}` | no | Return one user, or 404. |

Passwords are stored as Argon2 hashes. A missing, unknown, or expired session returns 401 with `Session expired`.

On startup, if `users` is empty, the app inserts a `default` user (`default@retrieva.invalid`) with a random password. Document and chat routes still require a real login cookie; they do not fall back to that row.

CORS allows `http://localhost:5173` with credentials. The React client calls `http://localhost:8000` and sends cookies (`credentials: "include"`).

## Other routes

| Method | Path | Session | Behavior |
| --- | --- | --- | --- |
| `GET` | `/` | no | `{ "message": "application running successfully" }` |
| `GET` | `/health` | no | `{ "status": "OK" }` |
| `GET` | `/document/` | yes | The current user's files, oldest id first. |
| `POST` | `/document/` | yes | Save and index one file. Response uses `filename` for `original_name`. |
| `POST` | `/document/chat` | yes | Retrieve and answer, as above. |

`DocumentUpdate`, `DocumentResponse`, and `PasswordChange` are defined in the schemas and have no routes.

## Web app

| Path | What it does |
| --- | --- |
| `/` | Landing page. |
| `/login` | Posts to `/user/login`, stores the user in context, then opens `/your-work`. |
| `/signup` | Posts to `/user/`. A 201 response returns to `/`. |
| `/your-work` | Requires a session. Looks up a GitHub username on the public GitHub API and lists that user's repositories. Uploads a PDF resume to `/document/`. |
| `/studio` | Redirects to `/your-work`. |
| `/studio/:username/:repoName` | Requires a session. Loads that repository's README from `api.github.com` and sends the README text to `/document/chat` for bullets (`task: "bullets"`) and a STAR draft (`task: "star"`). The coach box posts the typed message with the default `coach` task. |
| `/refferal-guide` | Requires a session. Static referral guide; it does not call the API. |

The studio page also renders sample bullet copy in the source. Generation itself uses the live `/document/chat` response. GitHub access is a public username lookup. There is no OAuth connect flow. The landing-page links to `/github` and `/example` have no matching routes.

The upload control accepts a single PDF. The API also accepts `text/plain`.

## Data created at startup

`backend/src/main.py` runs this before serving:

1. `CREATE EXTENSION IF NOT EXISTS vector`
2. `Base.metadata.create_all` for `users`, `auth_sessions`, `stored_files`, and `document_chunks`
3. `ALTER TABLE stored_files ADD COLUMN IF NOT EXISTS extracted_text TEXT`
4. Seed the default user when the users table is empty

`DATABASE_URL` is required. `backend/src/database.py` loads `backend/.env`.

| Variable | Role |
| --- | --- |
| `DATABASE_URL` | SQLAlchemy URL. The process exits at import if this is missing. |
| `OPENAI_API_KEY` | Passed to the OpenAI client when the processing module loads. |
| `OPENAI_EMBED_MODEL` | Embeddings model. Calls request `dimensions=1536`. |
| `OPENAI_CHAT_MODEL` | Chat model used for every task. |

## Run locally

PostgreSQL needs the `vector` extension. From a virtualenv:

```bash
cd backend
pip install -e ".[dev]"
cd src
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Frontend (Vite's default port is 5173, which matches the API CORS origin):

```bash
cd frontend/retrieva-app
npm install
npm run dev
```

`frontend/retrieva-app` scripts are `dev`, `build` (`tsc -b && vite build`), `lint`, and `preview`. Tailwind is configured in `vite.config.ts` via `@tailwindcss/vite`.

## Docker

`backend/docker-compose.yaml` defines:

- `db` using the `pgvector` image (no tag or database settings in the file)
- `app` built from `backend/Dockerfile.web` as `retrieva:v1`, with `backend/.env`, `network_mode: host`, `DATABASE_URL` set to an empty string in the compose `environment` block, and the command `uvicorn main:app --host 0.0.0.0 --port 8000 --reload` with `./src` mounted at `/code`

The image's own command is `backend/boot/docker-run.sh`, which runs gunicorn with a Uvicorn worker on `0.0.0.0` and port `7860` unless `PORT` is set. Compose replaces that command. The image install (`pip install .`) does not list gunicorn.

## Tests and checks

Dev dependencies are mypy, pytest, pytest-cov, and ruff. Pytest is configured with `testpaths = ["tests"]` and `pythonpath = ["backend/src"]`. There is no `tests` directory in the repo. Ruff line length is 100, target Python 3.11, rules `E`, `F`, `I`, `UP`, `B`, and `SIM`.
