# Security Specification — Alexander G. Banton Portfolio (v2)

## 1. Data Invariants

1. **Global Default-Deny**: Any path not explicitly matched under `/databases/{database}/documents` is denied for all reads and writes.
2. **Verified Admin Boundary**: Owner mutations (`projects`, `milestones`, `settings/profile`, `inquiries` triage, `viewEvents` read/delete) require `request.auth != null && request.auth.token.email_verified == true` AND either a bootstrapped owner email (`alexanderbanton.dev@gmail.com` or `alexanderbanton850@gmail.com`) or a trusted `/admins/{uid}` document.
3. **Project Public & Monotonic Click Integrity**:
   - Visitors may read only published projects (`published == true`).
   - Visitors may increment `views`, `demoClicks`, or `repoClicks` by strictly `+1` on published projects, with `updatedAt == request.time`, and zero other mutated fields.
   - `galleryImages` is strictly bounded to at most 4 valid image strings (HTTP/HTTPS URLs, `/src/assets/images/...`, or size-capped base64 `data:image/` previews `<= 140000` chars).
   - `ownerId` and `createdAt` are immutable after creation.
4. **Milestones (Education, Certifications & Achievements)**:
   - Visitors may read only published milestones (`published == true`).
   - Only verified admins may create, update, or delete milestones, with strict schema validation and immutable `ownerId`/`createdAt`.
5. **Portfolio Settings (`/settings/profile`)**:
   - Publicly readable via single-document `get` (`list` disabled) so the portfolio can display Alexander's resume link and availability.
   - Writable only by verified admins with strict URL and length guards.
6. **Analytics & View Events**:
   - `/analytics/portfolio` allows monotonic `+1` increments for visits (`totalViews` + `desktopViews`/`mobileViews`), `projectOpens`, `demoClicks`, or `repoClicks`.
   - `/viewEvents/{eventId}` is append-only for visitors (`eventType in ['portfolio_visit', 'project_open', 'demo_click', 'repo_click']`) and readable/deletable only by the verified owner.
7. **PII Isolation (`/inquiries/{inquiryId}`)**:
   - Visitors may only `create` unread inquiries (`status == 'unread'`, `createdAt == request.time`).
   - Only the verified owner may `get`, `list`, toggle `status`, or `delete` inquiries.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Rejected)

1. **Ghost Field Shadow Update on Project**: `{ ...validProject, isVerified: true }` -> Rejected by `data.keys().hasOnly(...)`.
2. **Unverified Admin Email Spoof**: `{ auth: { email: 'alexanderbanton.dev@gmail.com', email_verified: false } }` -> Rejected by `isVerifiedUser()`.
3. **Oversized Document ID Poisoning**: `projectId = 'a'.repeat(200)` or `milestoneId = '../admin'` -> Rejected by `isValidId()`.
4. **Arbitrary Views / Clicks Jump**: Visitor sets `views: existing.views + 500` or `demoClicks: 999` -> Rejected by monotonic `+1` action gate.
5. **Cross-Field Piggyback on Public Click**: Visitor updates `demoClicks` AND `title` in one update -> Rejected by `affectedKeys().hasOnly(['demoClicks', 'updatedAt'])`.
6. **Unpublished Project / Milestone Scrape**: Visitor queries `/projects` or `/milestones` without `where('published', '==', true)` -> Rejected by `allow list: if resource.data.published == true || isBootstrappedAdmin()`.
7. **PII Inquiry Read by Non-Owner**: Authenticated visitor attempts `get` or `list` on `/inquiries/{id}` -> Rejected by `isAdmin()` / `isBootstrappedAdmin()`.
8. **XSS Protocol Injection in URLs**: `liveUrl: 'javascript:alert(1)'` or `resumeUrl: 'javascript:void(0)'` -> Rejected by `isValidOptionalUrl()`.
9. **Oversized Gallery Array**: `galleryImages` with 5+ entries or element `> 140000` chars -> Rejected by `isValidImageList()`.
10. **Non-Admin Settings Tampering**: Visitor attempts to overwrite `/settings/profile` `resumeUrl` -> Rejected by `isAdmin()`.
11. **Backdated Client Timestamp**: `createdAt` or `updatedAt` != `request.time` -> Rejected by strict temporal integrity checks.
12. **Immutable Owner Tampering**: Admin or attacker attempts to change `ownerId` or `createdAt` on an existing project or milestone -> Rejected by `incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt`.
