import React, { useEffect, useRef, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { 
  Sparkles, 
  ExternalLink, 
  Maximize2, 
  Minimize2, 
  Layers, 
  ShieldCheck, 
  Syringe, 
  ShieldAlert, 
  Calculator, 
  BookOpen, 
  Activity,
  HeartPulse
} from 'lucide-react';

export default function HuloolAssist() {
  const { user } = useContext(AuthContext);
  const isAdmin = user?.roles?.includes('Admin') || false;
  const iframeRef = useRef(null);
  const containerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync user and admin permissions with Assist iframe
  useEffect(() => {
    const origin = window.location.origin;

    const handleMessage = (e) => {
      // Validate origin if same-origin or iframe source
      if (e.source !== iframeRef.current?.contentWindow) return;

      const data = e.data;
      if (!data || data.source !== 'spectra') return;

      if (data.type === 'ready') {
        // Send user identity
        const staffId = user?.username || user?.id || 'CLINICIAN';
        const displayName = user?.fullName || user?.userName || 'Clinician';
        const role = isAdmin ? 'sysadmin' : 'pharmacist';

        iframeRef.current.contentWindow.postMessage(
          {
            source: 'hulool',
            type: 'spectra:setUser',
            userId: staffId,
            displayName: displayName,
            role: role,
            site: 'HGH',
            appVersion: '8.0.0'
          },
          '*'
        );

        // Grant sysadmin privileges if user is Admin
        if (isAdmin) {
          iframeRef.current.contentWindow.postMessage(
            {
              source: 'hulool',
              type: 'spectra:grantAdmin',
              role: 'sysadmin',
              user: staffId,
              token: localStorage.getItem('token') || ''
            },
            '*'
          );
        }
      }

      // Log activity to host analytics if search occurred
      if (data.type === 'event' && data.event?.name === 'assist_search') {
        const token = localStorage.getItem('token');
        if (token) {
          const ev = data.event;
          const query = ev.props?.q || ev.props?.topic || 'Query';
          const moduleName = ev.props?.module || 'Assist';

          fetch('/api/analytics/track', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              actionType: 'Assist',
              details: `[${moduleName}] ${query}`
            })
          }).catch(() => {});
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [user, isAdmin]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const staffName = user?.fullName || user?.userName || 'Clinician';
  const roleName = isAdmin ? 'sysadmin' : 'pharmacist';
  const iframeSrc = `/assist/index.html?uid=${encodeURIComponent(user?.username || 'CLINICIAN')}&name=${encodeURIComponent(staffName)}&role=${roleName}&site=HGH&app=8.0.0`;

  return (
    <div ref={containerRef} className="w-full flex flex-col gap-4 animate-fade-in pb-8">
      {/* Top Banner / Navigation Bar */}
      <div className="glass-panel p-4 md:p-5 flex flex-wrap items-center justify-between gap-4 border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Sparkles size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 m-0">
                Hulool 360° Assist
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                Edition 8
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
              One Question Box · 7 Integrated Pharmacy Decision Engines
            </p>
          </div>
        </div>

        {/* Engine Pills */}
        <div className="hidden xl:flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <Syringe size={13} className="text-purple-500" /> Admixa IV
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <ShieldAlert size={13} className="text-rose-500" /> Spectra
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <HeartPulse size={13} className="text-amber-500" /> Allergy
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <ShieldCheck size={13} className="text-emerald-500" /> Restrictions
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <Activity size={13} className="text-cyan-500" /> Enteral
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <Calculator size={13} className="text-blue-500" /> Renal
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <BookOpen size={13} className="text-teal-500" /> Magistral
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 md:px-3 md:py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Mode"}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            <span className="hidden sm:inline">{isFullscreen ? "Exit" : "Expand"}</span>
          </button>

          <a
            href="/assist/standalone/hulool-assist.html"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 md:px-3 md:py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Open single-file standalone version in a new tab"
          >
            <Layers size={16} />
            <span className="hidden sm:inline">Standalone</span>
          </a>

          <a
            href="/assist/index.html"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 md:px-3 md:py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Open in full browser tab"
          >
            <ExternalLink size={16} />
            <span className="hidden sm:inline">Full Tab</span>
          </a>
        </div>
      </div>

      {/* Embedded Application Frame */}
      <div className={`w-full rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-lg bg-white dark:bg-slate-950 transition-all ${
        isFullscreen ? 'h-screen p-0 m-0 fixed inset-0 z-50 rounded-none' : 'min-h-[82vh] h-[calc(100vh-180px)]'
      }`}>
        <iframe
          ref={iframeRef}
          src={iframeSrc}
          title="Hulool 360° Assist — Unified Clinical Pharmacy Intelligence"
          allow="microphone; clipboard-write; clipboard-read"
          className="w-full h-full border-0 block"
        />
      </div>
    </div>
  );
}
