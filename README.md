# PressFile — Targeted Image & PDF Tools

100% client-side, static-exported Next.js application built for organic search (SEO), Google AdSense approval, and zero server processing costs.

## Tools Included
- **Compress Image to Exact KB** (`/compress-image-to-kb`, `/compress-to-50kb`, `/compress-to-20kb`) — binary-search quality tuning + proportional downscaling + batch ZIP export.
- **Passport & ID Photo Resizer** (`/passport-photo-resizer`) — 35×45mm (300 DPI), 2×2 inch (300 DPI), exam portal, signature strip, live framing sliders, and optional KB cap.
- **WebP, PNG & JPG Converter** (`/image-converter`) — batch conversion with quality slider and ZIP download.
- **Images to PDF Builder** (`/images-to-pdf`) — A4, US Letter, or exact-fit page sizing with page reordering.
- **Merge & Split PDF Suite** (`/merge-split-pdf`) — client-side PDF combining, range extraction (`1-3, 5`), and burst-to-ZIP.

## Local Development & Static Build
```bash
npm install
npm run dev
```

Build static export into `out/`:
```bash
npm run typecheck
npm run build
```

## Deploying & Enabling AdSense
1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to your custom domain.
2. Deploy the static `out/` directory to **Cloudflare Pages**, **Vercel**, or **Netlify**.
3. Submit `https://your-domain.com/sitemap.xml` in Google Search Console.
4. Once approved for Google AdSense, set `NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX` and update the `slotId` strings on `<AdSlot />` components with your AdSense unit IDs.
