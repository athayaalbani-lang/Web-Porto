# Web-Porto

React portfolio for Athaya Ra'uf Al - Albani.

- `npm ci` installs dependencies.
- `npm run dev` starts the development server.
- `npm run build` builds the site into `dist/`.
- `npm run preview` serves the production build locally.

## Supabase media storage

Portfolio images, video, audio, and the favicon are loaded through `src/media.js`. Without Supabase settings, the site uses the matching files under `public/assets`. To serve these files from Supabase Storage:

1. Create a **public** Storage bucket in the Supabase project.
2. Copy `.env.example` to `.env.local` and set the project URL and bucket name in both the `VITE_` and server-side fields.
3. Set `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`. Keep this key private; do not add a `VITE_` prefix or commit `.env.local`.
4. Run `npm run assets:upload` to upload or update all files from `public/assets`, preserving their directory paths.
5. Run `npm run build` and deploy the site.

The upload script checks that the configured bucket exists and is public before copying assets. The public bucket URL and name are included in the client build; the service-role key is only read by the local upload script.
