# Supabase Setup

1. Create a new Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`.
3. Copy your project URL + anon key.
4. Update `app.json`:

```
"extra": {
  "supabaseUrl": "https://YOUR_PROJECT.supabase.co",
  "supabaseAnonKey": "YOUR_ANON_KEY"
}
```

5. Install dependencies:

```
npm install
```

6. Run the app:

```
npm run start
```

Notes:
- This demo uses anonymous access. In production, enable RLS policies.
- The app falls back to local seed data if Supabase isn?t configured.
