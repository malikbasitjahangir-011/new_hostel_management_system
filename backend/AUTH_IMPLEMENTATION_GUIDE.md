# HostelHub Authentication

## Authentication behavior

- Passwords are hashed with bcryptjs cost 12.
- Login accepts email and password; the role is loaded from MongoDB, not trusted from the client.
- Login returns an HS256 access JWT valid for 15 minutes. There is no refresh token or refresh endpoint.
- The frontend keeps the token only in JavaScript memory. Reloading the page signs the user out.
- Protected API requests send `Authorization: Bearer <token>`. Backend middleware verifies the token and reloads the user before checking roles.
- Public registration is limited to `Student` and `Warden`. Create Admins through the CLI.

## Configure and run

Keep the existing Atlas URI in `backend/.env` and add a strong JWT secret. Generate one locally:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Add it as `JWT_SECRET=...` in `backend/.env`. Do not commit or share `.env`. The backend accepts either `MONGO_URI` or the existing `MONGO_URL` variable and uses the `HostelHub` database.

Run the backend and frontend in separate terminals:

```powershell
cd "C:\Users\HP\Desktop\hostel management system new\backend"
npm start
```

```powershell
cd "C:\Users\HP\Desktop\hostel management system new\frontend"
npm run dev
```

## Admin accounts

Create an Admin with hidden password prompts:

```powershell
npm run create:admin
```

Reset an existing Admin password:

```powershell
npm run reset:admin-password
```

Public registration cannot create Admin accounts.

## Roles and ownership

- Admins can manage all rooms.
- Wardens can add rooms and only view, update, or delete rooms assigned to their own user ID.
- Students can place bookings. New bookings are associated with the authenticated Student and only that Student can cancel them.
- Profile updates use the authenticated user ID; email and role are not editable through that endpoint.
- Public room browsing remains available. Owner IDs are excluded from room responses.

Existing ownerless rooms/bookings are not assigned automatically. Admins can manage ownerless rooms; Wardens will see only rooms assigned to them.

## Existing user data

Back up Atlas before running any migration. Startup never migrates data.

Inspect legacy counts without printing emails or passwords:

```powershell
npm run inspect:legacy-data
```

Password migration defaults to dry-run. Review the counts and resolve duplicate normalized emails first:

```powershell
npm run migrate:legacy-users
```

Only after a verified backup, explicitly apply:

```powershell
npm run migrate:legacy-users -- --apply-password-hash --confirm-backup
```

Legacy room and booking ownership requires verified ID mappings. Copy `scripts/legacy-ownership-mapping.example.json`, fill it with verified IDs, and review a dry-run:

```powershell
node scripts/mapLegacyOwnership.js --dry-run my-mappings.json
```

Only after reviewing the mapping and taking a backup, apply it explicitly:

```powershell
node scripts/mapLegacyOwnership.js --apply my-mappings.json --confirm-backup
```

## Tests

```powershell
npm test
```

These authentication tests do not connect to or modify Atlas.
