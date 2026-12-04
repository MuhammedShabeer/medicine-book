import React, { useContext, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { Link, useLocation, useNavigate, Outlet, Navigate } from 'react-router-dom';
import { LayoutDashboard, Users, Pill, LogOut, Sun, Moon, Heart, Activity, Calculator, AlertTriangle, FlaskConical, PackageOpen, Menu, X, Megaphone, Settings, BookOpen, ShieldAlert, Syringe, ShieldCheck, Sparkles, Bot } from 'lucide-react';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadAnnouncements, setUnreadAnnouncements] = useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'K' || e.key === 'k')) {
        e.preventDefault();
        if (user?.roles?.includes('Admin')) {
          navigate('/config');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user, navigate]);

  React.useEffect(() => {
    const checkAnnouncements = async () => {
      try {
        const res = await axios.get('/api/announcements');
        if (res.data && res.data.length > 0) {
          const latestDate = new Date(res.data[0].createdAt).getTime();
          const lastViewed = localStorage.getItem('lastViewedAnnouncements');
          if (!lastViewed || latestDate > parseInt(lastViewed)) {
            setUnreadAnnouncements(true);
          }
        }
      } catch (e) {}
    };
    checkAnnouncements();
  }, []);

  const handleAnnouncementClick = () => {
    localStorage.setItem('lastViewedAnnouncements', Date.now().toString());
    setUnreadAnnouncements(false);
  };

  const publicPaths = ['/assist', '/hulool-assist', '/ai-assist', '/spectra', '/bug-drug-navigator', '/bug-drug', '/antibiogram', '/admixa', '/admixa-ai', '/iv-ai', '/restrictions', '/formulary-restrictions', '/calculator', '/references', '/acknowledgements'];
  const isPublicRoute = publicPaths.some(p => location.pathname === p || location.pathname.startsWith(p + '/'));
  const isFullBleed = ['/assist', '/hulool-assist', '/ai-assist'].some(p => location.pathname === p || location.pathname.startsWith(p + '/'));

  if (!user && !isPublicRoute) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user?.roles?.includes('Admin') || false;

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Assist', path: '/assist', icon: Bot },
    { name: 'Announcements', path: '/announcements', icon: Megaphone, hasBadge: unreadAnnouncements },
    { name: 'Medicines', path: '/medicines', icon: Pill },
    ...(isAdmin ? [
      { name: 'Restrictions', path: '/restrictions', icon: ShieldCheck },
      { name: 'Admixa', path: '/admixa', icon: Syringe },
      { name: 'Admixa AI', path: '/admixa-ai', icon: Sparkles },
      { name: 'Spectra', path: '/spectra', icon: ShieldAlert },
      { name: 'Calculator', path: '/calculator', icon: Calculator },
      { name: 'Users', path: '/users', icon: Users },
      { name: 'Analytics', path: '/analytics', icon: Activity },
      { name: 'Quality', path: '/operations/quality', icon: AlertTriangle },
      { name: 'Magistral', path: '/magistral', icon: BookOpen },
      { name: 'Stock', path: '/operations/stock', icon: PackageOpen }
    ] : []),
    { name: 'References', path: '/references', icon: Heart },
    { name: 'About', path: '/acknowledgements', icon: Heart }
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-background transition-colors duration-300 pb-16 md:pb-0">
      
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white/80 dark:bg-surface backdrop-blur-2xl border-b border-white/20 dark:border-white/10 z-20 sticky top-0 shadow-sm transition-all duration-300">
        <h2 className="flex items-center gap-3 text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          <img src="/logo.png" alt="Logo" className="w-8 h-8 rounded-xl shadow-md" />
          Hulool360
        </h2>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="p-2 text-slate-500 dark:text-slate-300 hover:text-primary transition-colors active:scale-95">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          {user ? (
            <button onClick={logout} className="p-2 text-danger hover:text-danger/80 transition-colors active:scale-95" title="Logout">
              <LogOut size={20} />
            </button>
          ) : (
            <Link to="/login" className="px-2.5 py-1 text-primary text-xs font-bold hover:bg-primary/10 rounded-lg transition-colors" title="Sign In">
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col inset-y-0 left-0 w-64 bg-white/80 dark:bg-surface backdrop-blur-2xl border-r border-white/20 dark:border-white/10 shadow-lg z-30 transition-all duration-300">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="flex items-center gap-3 text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              <img src="/logo.png" alt="Logo" className="w-10 h-10 rounded-xl shadow-md" />
              Hulool360
            </h2>
            <button onClick={toggleTheme} className="p-2 text-slate-400 hover:text-primary transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-white/10 active:scale-95">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">Welcome, <span className="font-semibold text-slate-900 dark:text-white">{user?.fullName || 'Clinical Guest'}</span></p>
          <span className="text-[0.7rem] px-2 py-1 bg-gradient-to-r from-primary/10 to-secondary/10 text-primary dark:text-primary rounded-full inline-block mt-2 font-bold tracking-wide uppercase border border-primary/20">
            {user ? (isAdmin ? 'Administrator' : 'Staff') : 'Clinical Visitor'}
          </span>
        </div>

        <div className="flex-1 flex flex-col gap-2 px-4 py-2">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              onClick={() => {
                if (item.name === 'Announcements') handleAnnouncementClick();
              }}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 active:scale-95 relative ${
                location.pathname === item.path 
                ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-md shadow-primary/20' 
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              <div className="relative">
                <item.icon size={20} />
                {item.hasBadge && (
                  <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                  </span>
                )}
              </div>
              {item.name}
            </Link>
          ))}
        </div>

        <div className="p-4 mt-auto border-t border-slate-100 dark:border-white/5">
          {user ? (
            <button onClick={logout} className="flex items-center gap-3 p-3 w-full text-left text-danger hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all font-semibold active:scale-95">
              <LogOut size={20} />
              Logout
            </button>
          ) : (
            <Link to="/login" className="flex items-center gap-3 p-3 w-full text-left text-primary hover:bg-primary/10 rounded-xl transition-all font-semibold active:scale-95">
              <LogOut size={20} className="rotate-180" />
              Sign In
            </Link>
          )}
          <div className="mt-6 text-center text-[10px] text-slate-400 dark:text-white/30 tracking-wider font-semibold uppercase">
            Quintessentially Conceived & Sculpted by Sayyid Muhammed
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`w-full md:flex-1 md:max-w-[calc(100vw-16rem)] ${
        isFullBleed
          ? 'p-0 overflow-hidden h-[calc(100dvh-133px)] md:h-screen shrink-0'
          : 'flex-1 p-4 md:p-8 overflow-y-auto min-h-[calc(100vh-64px)] md:min-h-screen'
      }`}>
        <Outlet />
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-surface/90 backdrop-blur-2xl border-t border-slate-200 dark:border-white/10 z-30 pb-safe">
        <div className="flex justify-around items-center p-2">
          {navItems.slice(0, 3).map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  if (item.name === 'Announcements') handleAnnouncementClick();
                }}
                className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 active:scale-95 min-w-[60px] relative ${
                  isActive ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <div className={`p-1.5 rounded-full transition-all duration-300 relative ${isActive ? 'bg-primary/10' : ''}`}>
                  <item.icon size={22} className={isActive ? 'animate-bounce-subtle' : ''} />
                  {item.hasBadge && (
                    <span className="absolute top-1 right-1 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                    </span>
                  )}
                </div>
                <span className={`text-[10px] font-medium mt-1 ${isActive ? 'font-bold' : ''}`}>
                  {item.name}
                </span>
              </Link>
            )
          })}
          
          {/* Mobile Menu Button */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 active:scale-95 min-w-[60px] ${
              isMobileMenuOpen ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <div className={`p-1.5 rounded-full transition-all duration-300 ${isMobileMenuOpen ? 'bg-primary/10' : ''}`}>
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </div>
            <span className={`text-[10px] font-medium mt-1 ${isMobileMenuOpen ? 'font-bold' : ''}`}>
              More
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Pop-up Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-20 bg-slate-900/20 backdrop-blur-sm animate-fade-in" onClick={() => setIsMobileMenuOpen(false)}>
          <div 
            className="absolute bottom-20 left-4 right-4 bg-white dark:bg-surface rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden animate-slide-up flex flex-col p-4 max-h-[70vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2 px-2">More Options</h3>
            <div className="grid grid-cols-4 gap-2">
              {navItems.slice(3).map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link 
                    key={item.path} 
                    to={item.path} 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 active:scale-95 ${
                      isActive ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <item.icon size={24} className="mb-2" />
                    <span className="text-[10px] text-center leading-tight">
                      {item.name}
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
};

export default Layout;
