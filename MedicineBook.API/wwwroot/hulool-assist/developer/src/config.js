/* Web fonts load without blocking the page: if Google Fonts is slow or blocked (hospital network, offline), the app still opens at once with system fonts. */
(function(){try{var L=document.querySelectorAll("link[data-font]");for(var i=0;i<L.length;i++)L[i].media="all";}catch(e){}})();
/* Spectra — host configuration (edit this file when integrating into Hulool 360°).
   Loaded before every other script. All keys are optional. */
window.SPECTRA_CONFIG = window.SPECTRA_CONFIG || {
  content: {
    url: null,                // GET: published content pack from the Hulool server, e.g. "/api/spectra/content" (newest wins)
    saveUrl: null             // POST: publish a new pack. The SERVER must accept it only from a system-administrator session.
  },
  user: {
    name: null                // name of the signed-in user, e.g. "Dr Sara": used for the greeting and, when analytics.logUserName is true, written to the activity log seen by administrators only
  },
  admin: {
    roles: ["sysadmin"]       // roles the Hulool host may grant to open the content editor (users never can)
  },
  analytics: {
    enabled: true,            // false = no events are recorded or sent
    endpoint: null,           // e.g. "https://hulool.example/api/spectra/events" (POST, JSON array). Add it to connect-src in a CSP.
    authHeader: null,         // optional, e.g. "Bearer <token>" — only used for endpoint POSTs (not for sendBeacon)
    batchSize: 20,            // events per POST
    flushIntervalMs: 15000,   // periodic upload while the page is open
    parentOrigin: "*",        // iframe: origin of the Hulool page allowed to receive / send messages, e.g. "https://hulool.example"
    localLog: true,           // keep a local, exportable copy of events on this device
    localLogMax: 5000,        // ring-buffer size
    logUnmatchedQueries: false, // free text that matched nothing is NOT stored (may contain patient identifiers); only its length is
    userId: null,             // staff ID supplied by Hulool, e.g. employee number (never a patient identifier)
    logUserName: true,        // true = the user's name (user.name) is stored with each event for the administrators' activity log
    logUrl: null,             // GET: all users' events from the Hulool server for the admin Activity log (JSON array, or {events:[...]}); sent with authHeader. The SERVER must return it only to administrators.
    role: null,               // e.g. "pharmacist", "physician", "nurse"
    site: null,               // e.g. "HGH"
    appVersion: null          // Hulool 360° app version, for traceability
  }
};
