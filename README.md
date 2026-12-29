# FableSEO Atlas | Website and Studio

## Local preview

Use Node 24 LTS and npm. Extract into an empty working folder. Run these commands from that folder.

    npm ci
    node setup.cjs
    npm run build -- --webpack
    npm run start -- -H 127.0.0.1 -p 43922

Open http://127.0.0.1:43922 and /admin. setup.cjs generates a private STUDIO_KEY in .env.local for this new copy. The local SQLite database is created on first use. The key supplied separately with the running preview only works for that instance. Never commit local environment files or database files. Back up the database before relocating a preview you have edited.

## Studio

Sign in, select Blog, then New entry. Enter a unique lowercase URL slug such as search-intent-guide. Use ## followed by a space for section headings, and a leading dash and space for list items. Separate paragraphs with blank lines. Uploaded JPEG, WebP or PNG images require alt text. The server converts them to WebP. Save a draft and reopen Edit to inspect the last saved version. Publishing a draft adds it to the blog and sitemap. Unpublishing a published entry removes it from public pages. Archive hides an entry and keeps it editable. Keep existing URL slugs stable.

Edit services, project entries, cases, testimonials and pricing with the same form. Portfolio and case entries appear below the interactive examples. Pricing appears on Services and testimonials on the homepage. No invented testimonials, prices or client results are seeded. The interactive demonstrations and About copy are maintained in the source.

Enquiries are stored in the private inbox. Mark them new, replied or closed. Reply from your email app. RESEND_API_KEY enables owner notifications to hi@fableseo.com from alerts@notify.fableseo.com after saving an enquiry. GA4 and Search Console open their own Google reports. No Google reporting credentials are stored.

## Production preparation

Preview mode disables Google Analytics and sets noindex. The supplied project has not been deployed. Production needs a managed PostgreSQL database, DATABASE_URL with TLS, and a separate random STUDIO_KEY of at least 32 characters in server environment variables. Leave FABLE_PREVIEW unset. Grant schema creation permissions for the initial tables, then configure backups and request limits. Run a staging integration test against PostgreSQL and check the domain, consent, forms and sitemap before promoting. This version uses a single owner login and 8 hour sessions. Rotate the key to invalidate sessions. Do not reuse local keys.

The first connection seeds the original articles and services. Local changes do not automatically sync to production. Review article copy, service scope, privacy wording and portfolio permissions before launch. Archive is not permanent data erasure. Plan a retention and removal process for private enquiries.


