# Switching the site from Dado (dadofood.com) to Daddolo (www.daddolo.com)

Paste this into Claude in Chrome. Do the steps in order. Stop and ask me whenever a step needs a login,
a two-step verification code, a payment, or a confirmation that deletes something.

The new site files are already built (`daddolo-website.zip`). Main address: **https://www.daddolo.com**.
Old domain **dadofood.com stays registered** and must redirect to the new one.

---

## 1. Cloudflare (dash.cloudflare.com)

1. **Upload the new site**: Workers & Pages → project **dado** → upload `daddolo-website.zip` as a new deployment.
2. **Connect the new domain**: in the **dado** project → Custom domains (or Settings → Domains & Routes) → add
   `www.daddolo.com` and `daddolo.com`. Keep `www.dadofood.com` / `dadofood.com` attached too.
3. **Bare domain → www**: open the **daddolo.com** site → Rules → Redirect Rules → Create rule →
   template "Redirect from root to WWW" (or: hostname equals `daddolo.com` → dynamic redirect to
   `concat("https://www.daddolo.com", http.request.uri.path)`, status **301**, preserve query string) → Deploy.
4. **Old domain → new domain**: open the **dadofood.com** site → Rules → Redirect Rules → Create rule:
   - When: hostname is in {`dadofood.com`, `www.dadofood.com`}
   - Then: Dynamic redirect, expression `concat("https://www.daddolo.com", http.request.uri.path)`,
     status **301**, preserve query string → Deploy.
5. **Sign-in helper**: Workers & Pages → Worker **dado-auth** → Settings → Domains & Routes → add routes
   `www.daddolo.com/__/*` and `daddolo.com/__/*` (zone daddolo.com). Keep the old routes.
6. **Email**: open the **daddolo.com** site → Email → Email Routing → enable (accept the DNS records it adds) →
   Routing rules → Create address `hello@daddolo.com` → forward to my personal inbox → verify the
   confirmation email I receive.
7. **Faster search updates**: daddolo.com site → Caching → Configuration → **Crawler Hints: On**.
8. Check: `https://www.daddolo.com` shows Daddolo; `https://dadofood.com/recipes/cacio-e-pepe/` lands on
   `https://www.daddolo.com/recipes/cacio-e-pepe/`; `https://www.daddolo.com/ads.txt` shows one line;
   `https://www.daddolo.com/__/auth/iframe.js` shows code (not the homepage).

## 2. Firebase (console.firebase.google.com → project dadofood-11d07)

1. Authentication → Settings → **Authorized domains** → add `www.daddolo.com` and `daddolo.com`.
2. Project settings → General → **Public-facing name**: `Daddolo`.
3. Authentication → Sign-in method → Google → public name `Daddolo` (leave the support email as it is
   unless hello@daddolo.com is set up as a Google account).

## 3. Google Cloud (console.cloud.google.com → project dadofood-11d07)

1. APIs & Services → Credentials → OAuth 2.0 Client "Web client (auto created by Google Service)":
   - Authorized JavaScript origins: add `https://www.daddolo.com` and `https://daddolo.com`
   - Authorized redirect URIs: add `https://www.daddolo.com/__/auth/handler` and `https://daddolo.com/__/auth/handler`
   - Save. Keep the dadofood.com entries for now.
2. Google Auth Platform → Branding: app name `Daddolo`, home page `https://www.daddolo.com`,
   privacy policy `https://www.daddolo.com/privacy/`, terms `https://www.daddolo.com/terms/`,
   authorised domains: add `daddolo.com`. Upload the new logo if asked (a square logo: the chef hat icon,
   https://www.daddolo.com/icon-512.png).

## 4. Google Search Console (search.google.com/search-console)

1. Add property → **Domain** → `daddolo.com` → verify (Cloudflare can add the DNS record automatically).
2. In the new property → Sitemaps → submit `https://www.daddolo.com/sitemap.xml`.
3. Open the old **dadofood.com** property → Settings → **Change of address** → choose daddolo.com →
   validate and confirm. (Needs step 1.4, the 301 redirects, to be live.)

## 5. Bing Webmaster Tools (bing.com/webmasters)

1. Add site `https://www.daddolo.com` (import from Google Search Console is fine) → verify.
2. Sitemaps → submit `https://www.daddolo.com/sitemap.xml`.
3. In the old dadofood.com site → Configuration → **Site Move** → move to `https://www.daddolo.com`.

## 6. Google AdSense (adsense.google.com)

1. Sites → **Add site** → `daddolo.com` → it will find the code already on the site → **Request review**.
2. Ads → By site → daddolo.com → Edit → **Auto ads: off** → Apply.
3. Privacy & messaging → European regulations → open the published message → Your sites → add
   `daddolo.com` → in Styling, replace the logo with the new one if possible → Publish.
4. If offered, also do Privacy & messaging → US state regulations for daddolo.com.

## 7. Pinterest (pinterest.com, business account)

1. Settings → Profile: display name `Daddolo`, website `https://www.daddolo.com`; change the username
   to `daddolo` if it's free.
2. Rename the 7 boards from "Dado – …" to "Daddolo – …" (exactly: Daddolo – Italian recipes,
   Daddolo – Desserts & baking, Daddolo – Japanese recipes, Daddolo – Middle Eastern recipes,
   Daddolo – Everyday recipes, Daddolo – Mexican recipes, Daddolo – Indian recipes).
3. Settings → Claimed accounts → Websites → Claim `www.daddolo.com` → choose **Add HTML tag** →
   **copy the tag and give it to me (Claude Code)** so it can be added to the site; don't press Verify yet.
4. Do NOT upload the part 2 CSV yet; that's planned for 10 December (use `daddolo-pins-part2.csv`).

## 8. Social handles

Check and, if free, claim `daddolo` on Instagram, TikTok, YouTube and X. Use https://www.daddolo.com as the link.

---

Report back: which steps were completed, which need me, and anything that looked different from these instructions.
