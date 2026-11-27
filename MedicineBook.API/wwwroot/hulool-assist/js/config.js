/* Web fonts load without blocking the page: if Google Fonts is slow or blocked (hospital network, offline), the app still opens at once with system fonts. */
(function(){try{var L=document.querySelectorAll("link[data-font]");for(var i=0;i<L.length;i++)L[i].media="all";}catch(e){}})();
/* Hulool 360° Assist — host configuration.
   Loaded before every other script. All keys are optional. */
window.SPECTRA_CONFIG = window.SPECTRA_CONFIG || {
  content: {
    url: "/api/assist/content",    // GET: published content pack from the Hulool server
    saveUrl: "/api/assist/content" // POST: publish a new pack (sysadmin sessions only)
  },
  user: {
    name: null                    // Populated dynamically by parent window or login
  },
  admin: {
    roles: ["Admin", "sysadmin", "SystemAdmin"] // Roles the host may grant
  },
  analytics: {
    enabled: true,
    endpoint: "/api/assist/events", // POST batches of events
    authHeader: null,
    batchSize: 10,
    flushIntervalMs: 15000,
    parentOrigin: "*",             // Allow parent iframe communication
    localLog: true,
    localLogMax: 5000,
    logUnmatchedQueries: false,
    userId: null,
    logUserName: true,
    logUrl: "/api/assist/events?all=1", // GET admin activity log
    role: null,
    site: "HGH",
    appVersion: "8.0.0"
  }
};
