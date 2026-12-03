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
    <div ref={containerRef} className="w-full h-[calc(100vh-128px)] md:h-screen -m-4 md:-m-8 overflow-hidden bg-white dark:bg-slate-950">
      <iframe
        ref={iframeRef}
        src={iframeSrc}
        title="Hulool 360° Assist — Unified Clinical Pharmacy Intelligence"
        allow="microphone; clipboard-write; clipboard-read"
        className="w-full h-full border-0 block"
      />
    </div>
  );
}
