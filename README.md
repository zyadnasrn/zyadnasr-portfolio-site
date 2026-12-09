# ZYAD NASR — Developer Portfolio

A Next.js (App Router) + TypeScript + Tailwind CSS portfolio built for **ZYAD NASR**, featuring GSAP ScrollTrigger storytelling, Motion micro-interactions, Lenis smooth scroll, Phosphor Icons, and verified project metadata from [github.com/zyadnasr](https://github.com/zyadnasr).

## Where to Edit Content

All personal information, projects, capabilities, skills, and links live in a single typed file:

- **`src/data/portfolio.ts`**
  - **Personal details**: `name`, `monogram`, `role`, `location`, `shortBio`, `availability`
  - **Email**: Set `email: "you@domain.com"` to display a direct `mailto:` link and copy-to-clipboard button in the Contact section.
  - **Resume**: Place your PDF in `public/` (e.g. `public/zyad-nasr-resume.pdf`) and set `resumeUrl: "/zyad-nasr-resume.pdf"`. The download button appears automatically when `resumeUrl` is non-null.
  - **Portrait image**: Place your photo in `public/images/` and set `portraitUrl: "/images/your-photo.jpg"`. When `null`, an architectural monogram visual is displayed.
  - **Projects & Skills**: Edit the `projects`, `skills`, and `capabilities` arrays in `src/data/portfolio.ts`.
  - **Social links**: Add or update entries in `socials`.

## Contact Form Delivery

The form in `src/components/sections/ContactSection.tsx` posts to `src/app/api/contact/route.ts`:

- **With Resend configured**: Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (and optionally `CONTACT_FROM_EMAIL`) in `.env.local` to send emails via Resend.
- **Without external email credentials**: Validated submissions are recorded on the server in `.data/inquiries.ndjson`.

## Development & Verification

```bash
npm install
npm run dev
npm run build
npm run lint
```
