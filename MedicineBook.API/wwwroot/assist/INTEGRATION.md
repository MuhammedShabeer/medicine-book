# Hulool 360° Assist: integration guide (edition 8)

This package is the complete application: all seven modules, all data, the admin console, analytics and the activity log. Nothing has been removed since earlier editions; `developer/tests/qa-inventory.js` proves the size of every dataset on every build.

## 1. What to deploy

| File | Use |
|---|---|
| `index.html` + `css/` + `js/` + `icons/` | **Deploy this on the Hulool server**, served over HTTPS |
| `index-csp.html` | The same app with a strict Content-Security-Policy, for hosts that require one |
| `standalone/hulool-assist.html` | A single file that works anywhere (e-mail, offline review); same behaviour |
| `js/config.js` | **The only file you edit** |
| `developer/` | Source, build script, the 18 test suites, renal source files, notes |

## 2. Embedding it in the Hulool app

**Web (iframe):**
```html
<iframe src="/tools/hulool-assist/index.html" title="Hulool 360° Assist"
        allow="microphone" style="width:100%;height:90vh;border:0"></iframe>
```
`allow="microphone"` enables voice search. Set `analytics.parentOrigin` in `js/config.js` to the Hulool origin, for example `https://hulool.hmc.org.qa`.

**Mobile app (WebView):** load `index.html` as a local asset, or from the server. Ready-made examples are in `examples/`: `react-native-webview.jsx`, `flutter_webview.dart`, `iframe.html` and `react-component.jsx`. For voice inside a native WebView, see `developer/README-VOICE.md` (native bridge `HuloolNativeVoice`).

## 3. Telling the app who the user is

At sign-in the Hulool app passes the user's identity. This drives the greeting, the analytics and the admin activity log:

```js
// js/config.js (or set window.SPECTRA_CONFIG before the scripts load)
user:      { name: "Dr Sara" },
analytics: { userId: "E10234", role: "pharmacist", site: "HGH",
             endpoint: "https://hulool.example/api/spectra/events",     // POST: every event
             logUrl:   "https://hulool.example/api/spectra/events?all=1", // GET: admin activity log (admins only)
             parentOrigin: "https://hulool.example" },
admin:     { roles: ["sysadmin"] },
content:   { url: "https://hulool.example/api/spectra/content",          // GET: newest published content pack
             saveUrl: "https://hulool.example/api/spectra/content" }     // POST: publish (sysadmin sessions only)
```

You can also set the identity at run time:
- `Hulool360.setUserName("Dr Sara")`
- `Spectra.analytics.setUser("E10234", {role:"pharmacist", site:"HGH"})`
- an iframe message: `{source:"hulool", type:"spectra:setUser", userId:"E10234", displayName:"Dr Sara"}`

## 4. Administrators (add / edit / remove data)

To make a user an administrator, the Hulool app calls `Spectra.admin.grant({role:"sysadmin", user:"E10234", token})` or sends the iframe message `spectra:grantAdmin`. Any other role is refused. An **Admin** button then appears for that user.

| Admin tab | Add | Edit | Remove |
|---|---|---|---|
| IV admixture (213 monographs, 30 with dose calculators, pictures) | ✓ | ✓ | ✓ |
| Extemporaneous / Magistral (181 formulas) | ✓ | ✓ | ✓ |
| Restrictions (397) · Formulary items (2,126) | ✓ | ✓ | ✓ |
| Enteral tube (344 medicines, 1,180 products) · Crush list HMC (895) | ✓ | ✓ | ✓ |
| Renal dosing (47 anti-infectives: CrCl bands, HD, CRRT, SLED, references, Lexicomp / UpToDate check) | ✓ | ✓ | ✓ |
| Allergy agents (66) · Allergy pair rules (local overrides) | ✓ | ✓ | ✓ |
| Spectra drugs, organisms, references | ✓ | ✓ | ✓ |
| Draft · History (undo) · **Activity log** | — | — | — |

How changes flow:
1. **Every change needs a reason and a source.**
2. **Draft:** the change shows at once, on the administrator's device only.
3. **Publish:** the change is sent to `content.saveUrl`, and every user receives it on their next load.
4. **History:** every change is recorded, and any change can be undone.

Answers change immediately after a save. Invalid entries (bad dose band, unknown source, wrong Cerner number, http link) are refused, and nothing typed is lost. Details are in `ADMIN.md`.

## 5. What the Hulool server must provide

| Endpoint | Method | Purpose | Security |
|---|---|---|---|
| `content.url` | GET | Returns the newest content pack (JSON) | Any signed-in user |
| `content.saveUrl` | POST | Stores a new content pack | **Only sysadmin sessions** |
| `analytics.endpoint` | POST | Receives batches of events (JSON array) | Any signed-in user |
| `analytics.logUrl` | GET | Returns all users' events for the activity log | **Only administrators** |

A reference receiver is in `examples/endpoint-receiver.js`, and the analytics table schema is in `examples/analytics-schema.sql`. Without a server the app still works fully: administrators' drafts stay on their device, and each device keeps its own usage log.

## 6. Before go-live checklist

1. Serve over **HTTPS**. This is needed for the microphone, and best practice in any case.
2. Fill in `js/config.js` (section 3) and confirm the greeting shows the user's name.
3. Make the server enforce the two "admins only" rules in section 5. The client hides the admin tools, but that is not a security boundary.
4. Tell staff that their searches are logged with their name and ID (HMC policy, Qatar Law No. 13 of 2016 on personal data).
5. Have Pharmacy / P&T review each module (`VERIFICATION-LOG.md`, `developer/README-RENAL.md`). A pharmacist with Lexicomp / UpToDate access records the renal checks using `developer/renal-lexicomp-uptodate-checklist.csv`.
6. Run the tests below on the server copy.

## 7. Tests (run after any change)

```bash
cd developer && python3 build.py                 # builds developer/site/ from developer/src (byte-identical to this package)
# serve the package folder on port 8774, start tests/ep.js (mock endpoint), then:
node tests/qa-assist.js   # … and the other suites in tests/
```

All 18 suites pass on all three builds (`index.html`, `index-csp.html`, standalone). They cover:
- routing and answers in every module, data equality with the sources, and nothing lost (inventory);
- admin add, edit, remove, publish and undo for every dataset;
- analytics and the activity log, with privacy (no patient names or MRNs stored);
- voice, misspellings, renal dosing, CrCl, alligation, pictures;
- phone layout and a sandboxed iframe.

## 8. Notes for each feature

| Topic | File |
|---|---|
| Admin console | `ADMIN.md` |
| Analytics | `ANALYTICS.md` |
| Activity log | `developer/README-ACTIVITY-LOG.md` |
| Renal dosing | `developer/README-RENAL.md` |
| CrCl | `developer/tests/README-CRCL.md` |
| Voice | `developer/README-VOICE.md` |
| Question understanding | `developer/README-UNDERSTAND.md` |
| Developer rules | `developer/README-DEVELOPER.md` |
