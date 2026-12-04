import React, { useEffect, useRef, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import {
  Sparkles,
  Plus,
  Send,
  Syringe,
  ShieldAlert,
  HeartPulse,
  ShieldCheck,
  Activity,
  Calculator,
  BookOpen,
  Loader2
} from 'lucide-react';
import './huloolAssist.css';

const ASSIST_SCRIPTS = [
  '/assist/js/config.js',
  '/assist/js/content-pack.js',
  '/assist/js/app.js',
  '/assist/js/spectra-complete.js',
  '/assist/js/viz.js',
  '/assist/js/orbit.js',
  '/assist/js/ask.js',
  '/assist/js/orrery.js',
  '/assist/js/magistral-data.js',
  '/assist/js/magistral.js',
  '/assist/js/admixa-engine.js',
  '/assist/js/admixa-ui.js',
  '/assist/js/renal-data.js',
  '/assist/js/admixa.js',
  '/assist/js/restrictions-data.js',
  '/assist/js/restrictions.js',
  '/assist/js/enteral-data.js',
  '/assist/js/enteral-hmc.js',
  '/assist/js/enteral.js',
  '/assist/js/understand.js',
  '/assist/js/assist.js',
  '/assist/js/ui.js',
  '/assist/js/desk.js',
  '/assist/js/voice.js',
  '/assist/js/analytics.js'
];

const QUICK_EXAMPLES = [
  { label: 'Vancomycin 1.5 g q12h 80 kg', tag: 'Admixa IV', color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800/60' },
  { label: 'Candida auris', tag: 'Spectra', color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60' },
  { label: 'Penicillin allergy cefazolin', tag: 'Allergy', color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60' },
  { label: 'Is tigecycline restricted?', tag: 'Restrictions', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60' },
  { label: 'Can I crush amlodipine?', tag: 'Enteral', color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-800/60' },
  { label: 'Vancomycin CrCl 25', tag: 'Renal', color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60' },
  { label: 'Omeprazole 300 mL', tag: 'Magistral', color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800/60' }
];

function loadScriptSequential(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(s);
  });
}

function getOrCreatePersistentStage() {
  if (window.__huloolAssistStage) return window.__huloolAssistStage;
  const stage = document.createElement('div');
  stage.className = 'hulool-assist-native-stage';
  stage.innerHTML = `
    <div id="nvApp" style="display:block;height:auto;overflow:visible;">
      <!-- Compatibility stubs expected by ui.js / desk.js / app.js -->
      <div style="display:none;" aria-hidden="true">
        <aside id="bkSide"></aside>
        <div id="bkScrim"></div>
        <button id="bkMenu"></button>
        <button id="nvNew"></button>
        <button id="nvNew2"></button>
        <button id="nvThm"></button>
        <button id="thm"></button>
        <div id="bkRecent"></div>
        <div id="bkTry"></div>
        <div id="bkBrowse"></div>
        <div id="bkFootNote"></div>
        <div id="bkScroll"></div>
        <div id="hxOrbit"><div id="obStage"></div><div id="bkTiles"></div></div>
        <div id="askChips"></div>
        <div id="asGreet"></div>
        <div id="nvH"></div>
        <div id="nvSub"></div>
        <div id="nvXpl">
          <div class="ctrl"></div>
          <div class="tabs"></div>
          <button id="nvBack"></button>
          <input id="gs" /><div id="gres"></div>
          <div id="grpRow"></div><div id="grpLabel"></div><div id="verRow"></div>
          <div id="intro"></div><div id="lblq"></div><input id="q" />
          <div id="orgPanel"></div><div id="orgDetail"></div>
          <div id="drugList"></div><div id="drugDetail"></div>
          <div id="matrix"></div><div id="legend"></div><div id="mapnote"></div>
          <div id="toolkit"></div><div id="changeList"></div><div id="refs"></div>
          <div id="v-bug"></div><div id="v-drug"></div><div id="v-map"></div>
          <div id="v-tk"></div><div id="v-chg"></div><div id="v-ref"></div>
          <button id="tab-bug"></button><button id="tab-drug"></button>
          <button id="toTop"></button>
        </div>
      </div>

      <!-- Native Answer Thread -->
      <div class="bk-thread" style="max-width:100%;padding:0;">
        <section id="nvHello" class="mb-4"></section>
        <section class="askout bk-out" id="askOut" aria-live="polite" aria-label="Conversation" hidden></section>
      </div>

      <!-- Native Sticky Composer -->
      <div class="bk-dock" style="position:sticky;bottom:0;z-index:20;margin-top:16px;">
        <div class="bk-comp" style="max-width:100%;">
          <div class="bk-slash" id="bkSlash" aria-label="Quick actions"></div>
          <form class="ask bk-box" id="askForm" role="search" autocomplete="off">
            <label for="askQ" class="nv-sr">Ask Hulool 360° Assist</label>
            <div class="nx-parse" id="nxParse" hidden aria-live="polite"></div>
            <div class="bk-row">
              <textarea id="askQ" rows="1" enterkeyhint="send" placeholder="Ask about any medicine, IV dose, compatibility, bug-drug coverage, allergy, restriction, feeding tube, renal dose, or formula..." spellcheck="false"></textarea>
              <button type="button" class="ask-go bk-send" id="bkSend" aria-label="Ask" disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
  window.__huloolAssistStage = stage;
  return stage;
}

export default function HuloolAssist() {
  const { user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const isAdmin = user?.roles?.includes('Admin') || false;
  const hostRef = useRef(null);
  const [ready, setReady] = useState(!!window.__huloolAssistLoaded);
  const [error, setError] = useState(null);
  const [hasConversation, setHasConversation] = useState(false);

  // Sync theme with Hulool360 ThemeContext
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  }, [theme]);

  // Sync user identity & host config
  useEffect(() => {
    const staffName = user?.fullName || user?.userName || 'Clinician';
    const staffId = user?.username || user?.id || 'CLINICIAN';
    const role = isAdmin ? 'sysadmin' : 'pharmacist';
    const token = localStorage.getItem('token');

    window.SPECTRA_CONFIG = {
      content: { url: '/api/assist/content', saveUrl: '/api/assist/content' },
      user: { name: staffName },
      admin: { roles: ['Admin', 'sysadmin', 'SystemAdmin'] },
      analytics: {
        enabled: true,
        endpoint: '/api/assist/events',
        authHeader: token ? `Bearer ${token}` : null,
        batchSize: 10,
        flushIntervalMs: 15000,
        parentOrigin: window.location.origin,
        localLog: true,
        localLogMax: 5000,
        logUnmatchedQueries: false,
        userId: staffId,
        logUserName: true,
        logUrl: '/api/assist/events?all=1',
        role,
        site: 'HGH',
        appVersion: '8.0.0'
      }
    };

    if (window.Hulool360?.setUserName) {
      window.Hulool360.setUserName(staffName);
    }
    if (window.Spectra?.analytics?.setUser) {
      window.Spectra.analytics.setUser(staffId, { role, site: 'HGH' });
    }
  }, [user, isAdmin]);

  // Mount persistent stage and load scripts once
  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const stage = getOrCreatePersistentStage();
    container.appendChild(stage);

    // Observe #askOut hidden attribute to toggle native Welcome hero
    const outEl = stage.querySelector('#askOut');
    const updateConvState = () => {
      if (outEl) setHasConversation(!outEl.hidden && outEl.children.length > 0);
    };
    updateConvState();
    const observer = new MutationObserver(updateConvState);
    if (outEl) {
      observer.observe(outEl, { attributes: true, childList: true });
    }

    if (!window.__huloolAssistLoaded && !window.__huloolAssistLoading) {
      window.__huloolAssistLoading = true;
      (async () => {
        try {
          for (const src of ASSIST_SCRIPTS) {
            await loadScriptSequential(src);
          }
          window.__huloolAssistLoaded = true;
          window.__huloolAssistLoading = false;
          setReady(true);
        } catch (err) {
          window.__huloolAssistLoading = false;
          setError(err.message);
        }
      })();
    }

    return () => {
      observer.disconnect();
      if (stage.parentNode === container) {
        container.removeChild(stage);
      }
    };
  }, []);

  const handleAskExample = (query) => {
    if (window.Assist?.ask) {
      window.Assist.ask(query, { via: 'shortcut' });
    } else {
      const inp = document.getElementById('askQ');
      const btn = document.getElementById('bkSend');
      if (inp && btn) {
        inp.value = query;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        btn.click();
      }
    }
  };

  const handleNewChat = () => {
    const out = document.getElementById('askOut');
    const hello = document.getElementById('nvHello');
    const inp = document.getElementById('askQ');
    if (out) {
      out.innerHTML = '';
      out.hidden = true;
    }
    if (hello) hello.hidden = false;
    if (inp) {
      inp.value = '';
      inp.focus();
    }
    setHasConversation(false);
  };

  return (
    <div
      className="hulool-assist-root w-full max-w-5xl mx-auto flex flex-col gap-4 animate-fade-in pb-8"
      data-theme={theme === 'dark' ? 'dark' : 'light'}
    >
      {/* Native Hulool360 Header Card */}
      <div className="glass-panel p-4 md:p-5 flex flex-wrap items-center justify-between gap-4 border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-primary/25 shrink-0">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white m-0">
                Hulool 360° Assist
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                7 Engines
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
              Good day, <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.fullName || 'Clinician'}</span> · One question box across all clinical modules
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-xs md:text-sm shadow-md shadow-primary/20 hover:opacity-95 active:scale-95 transition-all flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>New Conversation</span>
        </button>
      </div>

      {/* 7 Clinical Module Badges */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
          <Syringe size={14} className="text-purple-500" /> Admixa IV (213)
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
          <ShieldAlert size={14} className="text-rose-500" /> Spectra (248)
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
          <HeartPulse size={14} className="text-amber-500" /> Allergy Check (66)
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
          <ShieldCheck size={14} className="text-emerald-500" /> Restrictions (397)
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
          <Activity size={14} className="text-cyan-500" /> Enteral Tube (344)
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
          <Calculator size={14} className="text-blue-500" /> Renal &amp; CrCl (47)
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
          <BookOpen size={14} className="text-teal-500" /> Magistral (181)
        </span>
      </div>

      {/* Loading / Error State */}
      {!ready && !error && (
        <div className="glass-panel p-8 rounded-3xl flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
          <Loader2 size={28} className="animate-spin text-primary" />
          <p className="text-sm font-medium m-0">Loading 7 clinical decision engines...</p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
          Failed to initialize clinical engines: {error}
        </div>
      )}

      {/* Native Quick-Try Cards (shown before first question) */}
      {ready && !hasConversation && (
        <div className="glass-panel p-5 md:p-6 rounded-3xl border border-slate-200/80 dark:border-white/10">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 mt-0">
            Try Asking
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {QUICK_EXAMPLES.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleAskExample(item.label)}
                className="text-left p-3.5 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-white/10 hover:border-primary/50 hover:shadow-md transition-all active:scale-98 flex flex-col gap-1.5"
              >
                <span className={`self-start px-2 py-0.5 rounded-lg text-[10px] font-bold border ${item.color}`}>
                  {item.tag}
                </span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  “{item.label}”
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Persistent Native Engine Host */}
      <div ref={hostRef} className={ready ? 'w-full' : 'hidden'} />
    </div>
  );
}
