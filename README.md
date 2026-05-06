# Pally — plan outings with your people

Pally is a friend-group calendar for proposing outings, finding a date that
works for everyone, and chatting about the plan. Inspired by howbout, built
to feel a little nicer.

## Features

- **Groups** — create a group, share a 7-character invite code, see members.
- **Outing polls** — propose an outing with multiple date options. Members
  vote yes / maybe / no on each one. Top pick is highlighted; proposer or
  group owner locks one in.
- **Confirmed plans** — once a date is locked, the outing shows up on the
  shared calendar with the rest of the group.
- **Per-outing chat** — each outing has its own thread.
- **Cross-group calendar** — month view of confirmed outings (solid) and
  open poll options (dashed) across every group you're in.
- **Personalization** — pick your emoji and color so friends see the same
  avatar everywhere.
- **Email + password auth** with cookie-backed sessions.

## Stack

- Next.js 16 (App Router, Server Actions, Turbopack)
- React 19
- TypeScript
- Tailwind CSS v4
- Prisma 6 + SQLite (file-based, zero-config dev)
- bcryptjs for password hashing

## Run it

```bash
npm install
npx prisma migrate dev      # apply migrations + generate client
npm run db:seed             # optional: load demo groups, polls, chat
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo accounts

After running `npm run db:seed`, sign in as any of:

| email | password |
| --- | --- |
| `alex@demo.app` | `password` |
| `riley@demo.app` | `password` |
| `jordan@demo.app` | `password` |
| `sam@demo.app` | `password` |
| `casey@demo.app` | `password` |

Alex owns *Sunday Cinema Club* (with an open poll). Riley owns *Wall
Crushers* (with a confirmed climbing session).

## Project layout

```
prisma/
  schema.prisma           # User, Group, Membership, Outing, DateOption, Vote, Message, Session
  seed.ts                 # demo data
src/
  lib/
    prisma.ts             # singleton client
    auth.ts               # session cookie + bcrypt helpers
    dates.ts              # date-fns wrappers
  components/
    Avatar.tsx
    Sidebar.tsx
  app/
    page.tsx              # landing
    (auth)/                signin / signup / shared form
    app/                   authenticated shell
      layout.tsx          # sidebar + auth guard
      page.tsx            # dashboard
      calendar/           # cross-group month view
      profile/            # personalization
      groups/
        new/              # create group
        [groupId]/        # group page + invite + outings list
          outings/new/    # propose outing form
      outings/
        [outingId]/       # poll, controls, chat
        actions.ts        # createOuting, castVote, confirm, cancel, postMessage
      join/               # join with invite code
```

Server actions live next to the routes that use them
(`(auth)/actions.ts`, `app/groups/actions.ts`,
`app/outings/actions.ts`, `app/profile/actions.ts`).

## Scripts

- `npm run dev` — dev server with Turbopack
- `npm run build` — production build (typechecks)
- `npm run db:migrate` — run / create Prisma migrations
- `npm run db:seed` — wipe and seed demo data
- `npm run db:reset` — reset the DB without seeding
