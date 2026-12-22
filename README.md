# Cognora (client)

Online course enrollment. Students find a course, pay online and follow their status until completion.

## Problem
Small training providers often track enrollments and payments by hand. Students cannot see
whether they are accepted, and instructors have no clear list of who has paid.

## Roles
| Role | Can do |
|------|--------|
| Student | Browse, enroll and pay, see history and receipts, review courses |
| Instructor | Create, edit and delete own courses, see students, approve and complete |
| Admin | See stats, users and payments, change roles, block users, delete courses |

## Features
- Email/password and Google login
- Course search, filter, sort and pagination (done on the server)
- SSLCommerz sandbox checkout (bKash, cards, internet banking), verified on the server
- Status flow: Pending, Paid, Approved, Completed (or Cancelled)
- Dashboard with stats and a bar chart for each role
- Printable receipt and course reviews

Full create, read, update and delete: courses (instructor) and reviews (student).

## Tech stack
Next.js (App Router, JavaScript, plain CSS). API: Express, Prisma, PostgreSQL.

## Run locally
    npm install
    cp .env.example .env
    npm run dev

`NEXT_PUBLIC_*` values are fixed at build time. Set them before building, and redeploy after a change.

## Live links
- Client: _add after deployment_
- Server: _add after deployment_

## Demo logins
`admin@cognora.test`, `instructor@cognora.test`, `student@cognora.test`.
The password is the `SEED_PASSWORD` used when seeding. _Write it here before submitting._

## Where the token is stored and why
The JWT is kept in `localStorage` and sent in the `Authorization` header.
The client and server run on different domains, where browsers often block cookies.
The risk: a script injected into the page (XSS) could read it. React escapes text by default,
the app never renders raw HTML, and the token expires after one day.

## One design decision
The server reads the user from the database on every private request instead of trusting
the role inside the token. It costs one small query, but blocking a user or changing a role
takes effect at once.
