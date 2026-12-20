# KOROX Digital Hub

A bilingual (English / Arabic), dark-themed link and resource hub with a Supabase-powered admin dashboard.

## Included
- Public homepage: AI prompts, Android games, apps and social links
- Search and category filters
- Copy-to-clipboard prompt viewer
- English / Arabic language switch
- Admin login, add/edit/delete content and social links
- Responsive layout for phones and computers
- GitHub Pages-ready static files

## 1. Create your free Supabase project
1. Go to https://supabase.com/ and create a project.
2. Open **Project Settings → API** (or **Data API / API Keys**, depending on the dashboard version).
3. Copy the **Project URL** and the **anon / publishable public key**.
4. Open `config.js` and paste them into `supabaseUrl` and `supabaseAnonKey`.
   - Only use the anon/publishable key in this public website.
   - NEVER put the `service_role` or secret key in website files.

## 2. Create the database
1. In Supabase, open **SQL Editor → New query**.
2. Copy all contents of `supabase.sql` into the editor and click **Run**.

## 3. Create your admin account
1. In Supabase, open **Authentication → Users → Add user**.
2. Create your email and a strong password. Confirm the user if Supabase asks.
3. Copy the email you used.
4. Open SQL Editor and run this query, replacing the email:
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
   ```
5. Open `admin.html` on your deployed site and sign in with that email/password.
6. Do not share your admin password. Do not add anyone else to `admin_users` unless you want them to have full admin access.

## 4. Test locally (optional)
You can open `index.html` to preview the design, but database features need the Supabase settings. For best results, use a local static server or GitHub Pages.

## 5. Publish online with GitHub Pages
1. Create a GitHub repository, for example `korox-links`.
2. Upload **all files and folders** from this project to the repository root. Keep `index.html` in the root.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your site URL will look like:
   `https://YOUR-USERNAME.github.io/korox-links/`
7. Use that URL in your Instagram bio.

## Adding content
- Open your site URL followed by `/admin.html`.
- Sign in.
- Choose AI Prompt, Android Game or Application.
- Fill in title, description, optional image URL and link URL.
- For AI Prompts, also fill in Prompt text. Visitors can open and copy it.
- Use the Social Profiles section to add your Instagram, YouTube, Discord and other links.

## Notes
- GitHub Pages hosts the public frontend; Supabase stores the content and handles login.
- This project does not include a paid domain or paid services.
- Free service plans have usage limits and terms that may change.
- Only add app/game links you trust. Prefer official Google Play Store links.
- Do not upload private API keys or passwords to GitHub.
