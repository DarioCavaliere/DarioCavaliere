# Daddolo — to-do list for Claude in Chrome

**How to use this:** open Claude in Chrome and say: *"Work through this list, one task at a time. Ask me before anything you're unsure about."* Then paste everything below the line.

---

You're helping set up Daddolo (the recipe website www.daddolo.com and its new iPhone/Android app). Work through the tasks below **in order**, one at a time, in the browser where I'm already signed in.

**Rules for you:**
- Never copy, show or paste a password, private key, secret or access token, not even into this chat. If a step shows one, stop and tell me.
- Don't delete, disable or change anything that isn't named in a task. Don't change billing, plans or payment details.
- Before clicking **Publish**, **Delete**, **Remove** or **Save** on anything, tell me what you're about to do and wait for my OK.
- If a page looks different from what's described, or you can't find something, stop and ask. Don't guess.
- At the end, give me the **report** described at the bottom.

## Task 1 — Firebase: turn on Apple and Anonymous sign-in
1. Open https://console.firebase.google.com/project/dadofood-11d07/authentication/providers
2. Check the list of sign-in providers. **Google** should already be enabled. Leave it alone.
3. If **Anonymous** isn't there or is disabled: *Add new provider* › **Anonymous** › Enable › Save.
4. If **Apple** isn't there or is disabled: *Add new provider* › **Apple** › Enable. Leave every optional field (Services ID, Apple team ID, Key ID, private key) **empty**. They aren't needed for the iPhone app. Save.
5. Report which providers are now enabled.

## Task 2 — Firebase: copy the Google **Web client ID**
1. On the same page, click **Google** to open its settings.
2. Expand **Web SDK configuration** and read the **Web client ID** (it ends in `.apps.googleusercontent.com`).
3. Write it down for the report. It's a public identifier, not a secret, so it's fine to share. **Don't** copy the "Web client secret".
4. Close the dialog without changing anything.

## Task 3 — Firebase: add the iOS app and copy the **iOS client ID**
1. Open https://console.firebase.google.com/project/dadofood-11d07/settings/general
2. Under **Your apps**, check whether an iOS app with bundle ID `com.daddolo.app` already exists.
   - If it doesn't: *Add app* › **iOS** (Apple icon) › Apple bundle ID `com.daddolo.app` › App nickname `Daddolo iOS` › leave the App Store ID empty › **Register app**. You can skip the remaining setup steps (download, SDK, initialisation code) with *Next* / *Continue to console*.
3. Find the iOS client ID: open https://console.cloud.google.com/apis/credentials?project=dadofood-11d07 and look under **OAuth 2.0 Client IDs** for an **iOS** client (usually named "iOS client for com.daddolo.app (auto created by Google Service)"). Read its **Client ID**, which ends in `.apps.googleusercontent.com`.
   - If there's no iOS client yet, wait a minute and reload. Firebase creates it after Task 3.2.
4. Write it down for the report (public identifier, fine to share).

## Task 4 — Firebase: publish the new security rules
1. Open https://console.firebase.google.com/project/dadofood-11d07/firestore/rules
2. Replace **all** the text in the editor with the rules below (select all, then paste). Copy them exactly, from `rules_version` to the last `}`.
3. Tell me, wait for my OK, then click **Publish**.
4. Report whether it published, and any error message shown, word for word.

```
rules_version = '2';
// Dado: each signed-in person can read and write only their own saved items (users/<their uid>).
// Anyone can send a contact message, but nobody can read, change or delete messages from the website;
// the owner reads them in the Firebase console. Signed-in people can send a recipe (submissions/) for review.
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, delete: if request.auth != null && request.auth.uid == uid;
      allow create, update: if request.auth != null && request.auth.uid == uid;
    }
    match /submissions/{id} {
      allow create: if request.auth != null
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.title is string && request.resource.data.title.size() > 0 && request.resource.data.title.size() <= 80
        && request.resource.data.ingredients is list && request.resource.data.ingredients.size() <= 80
        && request.resource.data.steps is list && request.resource.data.steps.size() <= 60
        && request.resource.data.keys().size() <= 12;
      allow read, update, delete: if false;
    }
    // Profile pictures from the app (a small JPEG as a data URI), kept apart from users/<uid> because the website
    // rewrites that record whole when it saves. Only the owner can read or change theirs.
    match /profiles/{uid} {
      allow read, delete: if request.auth != null && request.auth.uid == uid;
      allow create, update: if request.auth != null && request.auth.uid == uid
        && request.resource.data.keys().hasOnly(['photo', 'updatedAt'])
        && request.resource.data.photo is string && request.resource.data.photo.size() <= 300000;
    }
    // Family shopping lists from the app: families/<8-character code>. Phones sign in anonymously.
    // Only members can read a list or change its items. Anyone signed in who knows the code can add
    // themselves (and nothing else) to join; members can only remove themselves; the last one can delete it.
    match /families/{code} {
      function signedIn() { return request.auth != null; }
      function member() { return signedIn() && request.auth.uid in resource.data.members; }
      function shape(d) {
        return d.keys().hasOnly(['members', 'list', 'checked', 'createdAt', 'updatedAt'])
          && d.members is list && d.members.size() >= 1 && d.members.size() <= 12
          && d.list is map && d.list.size() <= 80
          && d.checked is list && d.checked.size() <= 3000;
      }
      allow create: if signedIn() && code.matches('^[A-HJKMNP-Z2-9]{8}$')
        && request.resource.data.members == [request.auth.uid] && shape(request.resource.data);
      allow read: if member();
      allow update: if shape(request.resource.data) && (
        (member() && (request.resource.data.members == resource.data.members
                      || request.resource.data.members == resource.data.members.removeAll([request.auth.uid])))
        || (signedIn() && !(request.auth.uid in resource.data.members)
            && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['members', 'updatedAt'])
            && request.resource.data.members == resource.data.members.concat([request.auth.uid])));
      allow delete: if member() && resource.data.members.size() <= 1;
    }
    match /messages/{id} {
      allow create: if request.resource.data.keys().hasOnly(['name', 'email', 'text', 'page', 'uid', 'at'])
        && request.resource.data.text is string
        && request.resource.data.text.size() > 1
        && request.resource.data.text.size() <= 3000
        && request.resource.data.name is string && request.resource.data.name.size() <= 80
        && request.resource.data.email is string && request.resource.data.email.size() <= 120
        && (request.resource.data.uid == null || (request.auth != null && request.resource.data.uid == request.auth.uid));
      allow read, update, delete: if false;
    }
  }
}
```

## Task 5 — AdSense: tidy up sites
1. Open https://adsense.google.com/ › **Sites**.
2. If **dadofood.com** is still listed: tell me and wait for my OK, then remove it. Don't touch **daddolo.com**.
3. Report the status shown for **daddolo.com** (for example "Getting ready", "Ready", "Needs attention") and the **ads.txt** status.
4. If ads.txt for daddolo.com shows **Authorised** and there's a **Request review** button, tell me. Don't click it until I say so.

## Task 6 — Check the website after my upload
*(Only do this once I tell you I've uploaded the new `daddolo-website.zip` to Cloudflare Pages.)*
1. Open https://www.daddolo.com/privacy/ (reload with Shift+Reload if needed).
2. Check that the top says **Last updated 9 December 2026** and that there is a section called **The Daddolo app**.
3. Open https://www.daddolo.com/ and check that recipes and photos load.
4. Report what you saw.

## Task 7 — Expo: check the account (don't create tokens)
1. Open https://expo.dev/ and check I'm signed in.
2. Report the account name and whether a project called **daddolo** (or similar) exists.
3. **Don't** create or copy an access token. I'll create one myself and add it through Claude Code's secure form.

## Task 8 — Apple: check the developer account
1. Open https://developer.apple.com/account
2. Report whether the **Apple Developer Program** membership is active and its renewal date. Don't change anything.
3. Open https://appstoreconnect.apple.com/apps and report whether an app called **Daddolo** already exists. Don't create one.

---

## Report (give me this at the end)
- **Task 1:** the sign-in providers now enabled.
- **Task 2:** Web client ID: `….apps.googleusercontent.com`
- **Task 3:** iOS client ID: `….apps.googleusercontent.com`
- **Task 4:** rules published? Yes/No (plus any error)
- **Task 5:** AdSense site status, ads.txt status, and whether dadofood.com was removed
- **Task 6:** what the privacy page and home page showed
- **Task 7:** Expo account name and project
- **Task 8:** Apple membership status and renewal date, and whether the Daddolo app exists in App Store Connect
- Anything that didn't match these instructions.

Then I'll paste the report into Claude Code, so it can put the two client IDs into the app.
