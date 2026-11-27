# Activity log (administrators only)

The log is in **Admin → Activity log**. Only someone the Hulool host has granted an administrator role (default `sysadmin`) can open it. The usage panel (`Spectra.analytics.openPanel()`, `?spectra-admin=1`) is also restricted to administrators now.

## What each row shows

| Column | Source |
|---|---|
| Date and time | Event timestamp (device clock, shown in local time) |
| User | `user.name` (e.g. "Dr Sara") and `analytics.userId` (staff ID) supplied by the Hulool app |
| Role · site | `analytics.role`, `analytics.site` |
| Action | Search, renal dose check, CrCl calculated, allergy check, monograph opened, voice search, etc. |
| Module | Admixa, Spectra, Allergy Check, HMC Restrictions, Enteral Tube, Calculators, Magistral |
| Search / detail | The question as asked (after spelling correction) |
| Result | Which module answered, or "No result"; whether the spelling was corrected |
| How | Typed, voice, suggestion chip, "did you mean" |
| Device | Phone, tablet or desktop, plus the operating system |

The log has filters for searches or all actions, user, module, date range and text. Export CSV saves the filtered rows.

## Patient privacy safeguards

- **Unmatched searches:** a search that matched nothing in the data is **not** stored, because it might be a patient name or MRN. Only its length is kept, and the row shows "(no match — N characters, text not stored)".
- **Calculator and Allergy Check questions:** any word that is not a known medical or everyday word is replaced by "…" before logging. For example, "CrCl for Ahmed male 65 years…" is stored as "CrCl for … male 65 years…".
- **CSV export:** cells are protected against spreadsheet formula injection.

## Seeing all users (server)

Each device keeps its own log, and every event is also sent to the Hulool endpoint (`analytics.endpoint`) with the user fields above. To show **all users** in the admin screen, the Hulool server provides `analytics.logUrl`:

- **Method and response:** `GET`, returning a JSON array of events (the same objects that were POSTed), or `{ "events": [...] }`.
- **Authorisation:** the request is sent with `analytics.authHeader` and the session cookie. **The server must return this only to administrators.**
- **Display:** the screen then shows a "Hulool server (all users)" button.

Exports from devices (`Export JSON` in the usage panel) can also be loaded with **Import export file**.

## Configuration (`js/config.js`)

```js
user: { name: "Dr Sara" },                 // or Hulool360.setUserName(...)
analytics: {
  userId: "E10234", role: "pharmacist", site: "HGH",
  logUserName: true,                       // false = the name is not stored (staff ID only)
  endpoint: "https://hulool.example/api/spectra/events",
  logUrl:   "https://hulool.example/api/spectra/events?all=1"
}
```

## Policy note

Staff should be told that their searches are recorded with their name and ID, in line with HMC policy and Qatar's Personal Data Privacy Protection Law (Law No. 13 of 2016). A one-line notice on the Hulool login screen or in the user agreement is enough.

Tests: `tests/qa-activity.js` (all three builds).
