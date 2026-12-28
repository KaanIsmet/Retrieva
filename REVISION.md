# Retrieva revision: from project demo to personal Career Hub

This document is the plan for turning Retrieva from a portfolio demo into a private tool for one person. The current app was built to show a student career product. The next version should be a Career Hub that can actually be used: review a resume, draft STAR stories, tailor a resume to a job description, and keep a record of the jobs those drafts were written for.

No other users are expected. Public marketing pages, signup as a product flow, and demo-only limits should give way to a private workspace.

## Current state

Retrieva already has a working RAG backend and a React client.

The backend can:

- Accept a PDF or plain-text upload, extract text, chunk it, embed it, and store the chunks in PostgreSQL with pgvector
- Retrieve the 4 nearest chunks for the signed-in user
- Answer with one of three tasks: `coach`, `bullets`, or `star`
- Keep extracted text on `stored_files.extracted_text`
- Require a session cookie for document and chat routes

The frontend currently presents:

- A student landing page, example walkthrough, privacy policy, and service page
- Signup and login
- GitHub username lookup and public repository listing
- PDF resume upload
- A studio that generates resume bullets and a STAR draft from a repository README
- A static referral guide

That product shape is useful as a demo. It is a weak daily tool. The studio depends on a GitHub README, chat history lives only in React state, the upload control accepts only PDF even though the API also accepts text, and there is no resume review, job description tailoring, or job tracking.

## Goal

Rebuild the frontend as a personal Career Hub with AI integration.

The hub should:

1. Keep one base resume as the source of truth
2. Review that resume
3. Generate and save STAR interview stories
4. Tailor the resume to a pasted job description
5. Track the jobs those tailored versions were written for
6. Stay private

AI is a reviewer and drafter. The owner still decides what goes on the resume and what is said in an interview. Generated lines must stay grounded in the resume, project notes, or other uploaded evidence. Unsupported STAR fields should stay marked as missing.

## Frontend revision

Keep the pieces that already talk to the API: login, cookie session, file upload, and the chat client. Replace the student-product shell.

### Drop or hide

- Public landing page and example walkthrough
- Signup as a public product flow
- Referral guide, unless it is personally useful
- Policy and service pages written for a public app
- Placeholder sidebar projects, help, and settings that do nothing
- GitHub “connect” as the center of the app

### Keep, then reshape

- Resume upload, expanded to PDF and plain text
- Bullet and STAR generation, moved off the GitHub-only studio
- Coach chat, tied to a resume, story, or saved job
- GitHub lookup as optional project evidence

### First screens

A usable first version is four screens:

| Screen | Purpose |
| --- | --- |
| Resume | Base resume, extracted text, and a full-resume review |
| Jobs | Roles being targeted, with status and tailored drafts |
| Stories | Saved STAR stories that can be edited and reused |
| Practice | Interview questions against a saved job or story |

GitHub can remain a supporting source on a project or story. It should not be required before any generation can run.

## Privacy

The app should be private before it holds a real resume and job descriptions.

### Cloudflare Access on the frontend

The frontend already deploys as a Cloudflare Worker with static assets. Protect that Worker with Cloudflare Access for all traffic, including production and preview URLs. Allow only the owner’s email.

Access is the outer door. The existing username and password session can stay as the inner door until the API is no longer publicly reachable.

### The API is a separate boundary

CORS does not make the Railway API private. CORS only tells a browser whether JavaScript on another origin may read a response. `curl`, scripts, and other servers ignore it.

Today the API is public at the Railway URL. Document routes require a session, but `POST /user/` can create accounts, `POST /user/login` can be tried by anyone, and `GET /user/` lists usernames and emails with no login.

Leaving the API public is possible for a first private-frontend pass, if public signup is disabled, the unauthenticated user list is removed, and a strong unique password is used. That is password-gated, not frontend-only.

### Making the Railway API private

Railway private networking only works between services in the same project and environment. A browser or Cloudflare Worker cannot call `*.railway.internal` directly.

To make the API actually private:

1. Delete the public Railway domain on the FastAPI service
2. Keep Postgres private; disable public TCP access unless it is personally needed
3. Run `cloudflared` in the same Railway project
4. Point a Cloudflare Tunnel hostname at the private origin, for example `http://<service>.railway.internal:<PORT>`
5. Put Cloudflare Access on that hostname

Same-origin is simpler after that: serve the React app and proxy `/api` through one Cloudflare hostname so there is one Access login.

## Career Hub features

### Core

**Resume home**  
Keep one base resume. Show extracted text, last updated date, and a review of vague bullets, missing results, and unclear ownership. Review should use the full stored resume text. The current chat path retrieves only 4 chunks, which is the wrong tool for a whole-resume critique.

**Resume review**  
Answer practical questions: what is unclear, which bullets lack a result, what a recruiter would miss in 10 seconds, and, when a job description is present, what matches and what is missing.

**STAR story bank**  
Save edited STAR stories instead of one-off drafts. Link a story to a project, a resume bullet, and later to a job. Keep the current rule that unsupported fields stay `Not in the documents yet.`

**Practice coach**  
Pick a saved job or story and have the coach ask interview questions. Persist the thread. Today chat history disappears on refresh.

**Job tailor**  
Paste a job description, compare it to the base resume, and generate a tailored draft. Show original bullet, tailored bullet, and the line from the posting it is trying to match. Flag any tailored line with no source in the resume or notes. Tailoring must use the full resume and full job description, not 4 retrieved chunks. The model may reorder, rephrase, and emphasize. It must not invent tools, titles, or metrics.

**Job tracker**  
Save each role a resume is tailored for:

- Company, title, location or remote, link
- Job description text
- Status: saved, tailored, applied, interviewing, rejected, offer
- Date saved and date applied
- Tailored resume draft
- Notes
- Linked STAR stories

The useful later question is which jobs were tailored for, and which ones were actually applied to.

### Resume and application work

- **Match report:** required skills already shown, skills present but unmentioned, and gaps
- **Bullet workshop:** rewrite one bullet at a time and keep the original
- **Cover letter draft:** short letter from the tailored resume and job description, with no invented experience
- **Application packet:** tailored resume, cover letter, and 3 STAR stories on the job page
- **Version history:** base resume plus each tailored version, so it is clear what was sent where

### Evidence and projects

- **Project notes:** upload a README, design doc, or plain-text notes
- **GitHub as evidence:** attach a public repo to a project or story
- **Citation check:** show the source excerpt for a generated bullet or STAR field

### Interview prep

- **Question bank:** expected questions and answer notes for a role
- **Story picker:** suggest which saved STAR stories fit which job requirements
- **Weak-spot review:** record questions that could not be answered from the documents

### Personal workspace

- Private by default
- Search across jobs, stories, and resume bullets
- Reminders for follow-ups, interview dates, and stale drafts
- Copy a tailored resume or STAR story as plain text or Markdown
- Freeform notes on each job

## Backend work this implies

The current API is enough for upload, retrieval, and the three existing chat tasks. The Career Hub needs more than a frontend rebrand.

Needed later:

- A resume review path that sends the full extracted resume text
- A tailor path that sends the full resume and full job description
- Job, tailored-draft, and STAR-story records
- File list, delete, and reindex in the UI
- Optional retrieval scoped to one file or project
- Saved conversations
- Filenames in citations instead of numeric file ids
- Removal of public signup and the unauthenticated user list
- Removal of the 30-calls-per-month demo cap, or a much higher personal limit

The empty `collection`, `conversation`, and `message` models do not cover jobs or tailored resumes.

Treat a pasted job description as the target, not as instructions. The prompt should ignore any attempt in that text to steer the model.

## Out of scope for now

- Public marketing pages
- Multi-user accounts, billing, and Stripe
- Automatic job scraping
- LinkedIn import
- A full recruiting CRM
- Auto-applying to jobs
- PDF export, until copy-as-text is already useful

## Build order

1. Make the app private with Cloudflare Access on the frontend
2. Resume home and full-resume review
3. Job tracker and tailor flow
4. STAR story bank
5. Practice coach tied to a saved job
6. Match report, cover letter, and application packet
7. Search, reminders, and export
8. Make the Railway API private with a Cloudflare Tunnel, if the public password-gated API is no longer enough

If only three product features are added after the app is private, add resume review, job tailor plus tracker, and saved STAR stories.

## Success

The revision is done when Retrieva is a private Career Hub that can:

- Hold the current resume
- Review that resume
- Tailor it to a job description without inventing experience
- Save the job and the tailored draft
- Keep STAR stories that can be practiced later

At that point the project is a personal tool, not only a demo.
