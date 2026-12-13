# MediBook development seed

Run from the `backend` directory:

```bash
npm run seed
```

The script loads `backend/.env` and connects using `MONGO_URI` or
`MONGODB_URI`. It inserts/upserts development data and never deletes existing
records. Seeded rows use unique natural keys or deterministic IDs so rerunning
the script does not add duplicates.

## Demo logins

All demo accounts use `MediBookDev123!` by default. Override this for a local
development database with `DEMO_SEED_PASSWORD`.

| Role | Demo email |
| --- | --- |
| Admin | `admin@medibook.test` |
| Receptionist | `receptionist1@medibook.test` (`receptionist2` and `receptionist3` are also seeded) |
| Doctor | `doctor01@medibook.test` (accounts `doctor01` through `doctor10`) |
| Patient | `patient01@medibook.test` (accounts `patient01` through `patient20`) |

These credentials are for development and testing only. Passwords are stored
as bcrypt hashes in MongoDB.

The seed creates 5 hospitals, 8 specialties, 10 services, 10 doctor profiles,
20 patient profiles, weekday doctor schedules, and appointments in pending,
confirmed, cancelled, completed, and no-show states.
