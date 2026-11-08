# Security Review Summary

## Run status

**Incomplete; this is not a complete security audit.**

- Profile: standard; intended scope: full repository.
- Source reference: `7ec9905d527f257fdc20a4402bda0946f0950db8`.
- Prior compatible machine-readable coverage and findings ledgers were unavailable.
- No approved OS-enforced sandbox or safe artifact-promotion mechanism was available. The application, tests, builds, fixtures, and validators were not executed.
- No `.env` values were read. No external services were contacted. No application source was modified.
- A complete coverage ledger, independent candidate verification, and final validated report could not be produced. The remaining coverage gaps are listed below.

## Architecture and attack surface

The project is a Node.js/Express server-rendered Pug application. It uses MySQL and MongoDB, Keycloak for identity, SePay for payment, Cloudinary for images, and Nodemailer for OTP delivery. The principal trust boundaries are browser sessions to client/admin routes, authenticated principals to tenant- and housing-scoped records, the payment provider to invoice state, and uploaded/exported files to public static storage.

Key source starting points include `index.js`, `router/client/`, `router/admin/`, `middleware/`, `controller/`, `models/`, `config/`, `helper/`, and `view/`.

## Unvalidated source-grounded candidates

None of these candidates has a severity. Each needs independent validation in an approved isolated sandbox before it can be treated as a confirmed vulnerability.

### CANDIDATE-PAYMENT-WEBHOOK — Payment webhook provenance

- **Evidence:** `router/client/index.router.js:18` mounts the SePay router; `router/client/sepay.router.js:5` registers `POST /webhook`; `controller/client/sepay.controller.js:3-18` accepts payment-state fields and an invoice number from the request body; `models/HOA_DON.model.js:281-285` updates the invoice status by ID.
- **Boundary and potential impact:** An unauthenticated caller reaching the handler may be able to cause an invoice to be marked paid using caller-asserted status fields.
- **Unresolved facts:** No local dummy-invoice check was run. Authentication, signature verification, or request filtering at the deployed provider/ingress/proxy is unknown.
- **Smallest effective fix if confirmed:** Verify the provider signature and bind the authenticated event to the expected merchant, invoice, amount, and currency before changing invoice state.
- **Safe validation plan:** In an approved sandbox, compare forged and validly signed dummy events; separately have the deployment owner verify any ingress authentication without probing a live endpoint.

### CANDIDATE-CLIENT-INVOICE-OWNER — Invoice lookup not visibly bound to tenant

- **Evidence:** `router/client/index.router.js:16` mounts bill routes behind tenant authentication; `router/client/bill.router.js:6` exposes the payment route; `controller/client/bill.controller.js:53-57` loads the invoice using a request-supplied ID; `models/HOA_DON.model.js:259-271` filters by invoice ID without a tenant predicate. Invoice details are rendered in `view/client/page/bill/payment.pug:15-60`. The tenant invoice-list query has an owner predicate at `models/HOA_DON.model.js:189-191`.
- **Boundary and potential impact:** A tenant may be able to retrieve another tenant's invoice and itemized payment details by ID.
- **Unresolved facts:** No two-tenant local test was run.
- **Smallest effective fix if confirmed:** Scope the invoice query to the authenticated tenant and return no invoice when ownership does not match.
- **Safe validation plan:** In an approved sandbox with dummy tenants and invoices, request tenant B's invoice using tenant A's session and verify no invoice details are returned.

### CANDIDATE-CLIENT-RENTAL-OWNER — Rental-detail lookup not visibly bound to tenant

- **Evidence:** `router/client/index.router.js:14` mounts rental routes behind tenant authentication; `router/client/rental.router.js:8` registers the ID-based detail route; `controller/client/rental.controller.js:110-115` retrieves the rental by supplied ID; `models/THUE_PHONG.model.js:77-89` filters by the supplied key and ID without a tenant predicate. The result is rendered by `view/client/page/rental/detail-id.pug:12-101`.
- **Boundary and potential impact:** A tenant may be able to view another tenant's rental or associated housing details.
- **Unresolved facts:** No two-tenant local test was run.
- **Smallest effective fix if confirmed:** Require the rental to belong to the authenticated tenant in the query.
- **Safe validation plan:** In an approved sandbox with two dummy tenants and rentals, confirm tenant A cannot retrieve tenant B's rental.

### CANDIDATE-CLIENT-PROFILE-OWNER — Profile update trusts the path tenant ID

- **Evidence:** `router/client/index.router.js:15` applies tenant authentication; `router/client/user.router.js:13-19` exposes `PATCH /edit/:id`; `controller/client/user.controller.js:12-15,62` takes the target ID from the URL and passes it to the update; `models/KHACH_THUE.model.js:83-90` updates by that ID. `validation/info.validation.js:1-7` checks for an email but does not bind the target ID to the authenticated tenant.
- **Boundary and potential impact:** An authenticated tenant may be able to modify another tenant's profile data.
- **Unresolved facts:** No two-tenant local mutation test was run.
- **Smallest effective fix if confirmed:** Derive the target tenant ID from the authenticated identity and allowlist client-editable fields.
- **Safe validation plan:** In an approved sandbox with dummy tenants, submit tenant B's ID using tenant A's session and verify B's record is unchanged.

## Coverage ledger summary

No unit is marked `covered`: opening or mapping source files is not sufficient coverage evidence under the audit skill.

| Area | Status | Outstanding evidence |
|---|---|---|
| Client invoice, rental, and profile owner binding | Candidate | Safe two-tenant checks and independent verification |
| Payment webhook | Candidate | Safe local signed/forged dummy-event check and deployment ingress evidence |
| Admin authorization, role/housing scope, and remaining direct-ID routes | Incomplete | Systematic route/controller/model review and policy clarification |
| Session, OTP, CSRF, cookie behavior, and Keycloak | Incomplete | Source coverage plus browser/provider/proxy facts unavailable here |
| Uploads, exports, cleanup, and resource limits | Incomplete | File lifecycle review and safe local checks; effective runtime/proxy limits unknown |
| SQL/MongoDB injection and sensitive data flows | Incomplete | Full repository-wide source trace and any needed safe local validation |
| Pug/browser output and other entry points | Incomplete | Exhaustive source trace and safe validation where required |
| Deployment, supply chain, and external-service configuration | Incomplete | Deployment/CI policy and owner-provided configuration evidence |

## Next steps

1. Establish an approved OS-enforced sandbox and race-safe artifact handling before running any target-controlled code.
2. Complete deterministic coverage-led hunting for all unreviewed route and data-flow units, then run a fresh coverage critic.
3. Give each surviving candidate to an independent verifier using dummy principals and records only.
4. Collect owner-observed deployment evidence for ingress, TLS/proxy, Keycloak, and effective request/file limits; do not probe production.
5. Produce and validate the structured findings and coverage ledger before reporting a complete audit.
