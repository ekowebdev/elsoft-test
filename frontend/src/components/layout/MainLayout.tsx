import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import {
  LayoutDashboard,
  Package,
  History,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Store,
  ChevronLeft,
  Sun,
  Moon
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const MainLayout = () => {
  const { user, company_uuid, setCompany, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Items', path: '/items', icon: Package },
    { name: 'Transactions', path: '/transactions', icon: History },
  ];

  // Auto-hide sidebar on mobile/tablet or collapse on desktop when route changes
  useEffect(() => {
    setSidebarOpen(false);
    setIsCollapsed(true);
  }, [location.pathname]);

  const currentCompany = user?.companies.find(c => c.uuid === company_uuid);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* Overlay for mobile */}
      {!isCollapsed && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out lg:static lg:translate-x-0",
          isCollapsed ? "w-20" : "w-64",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="h-16 flex items-center px-6 border-b border-slate-100 dark:border-slate-800">
            <Store className="h-6 w-6 text-primary shrink-0" />
            {!isCollapsed && (
              <span className="ml-3 text-xl font-black text-slate-900 dark:text-white truncate animate-in fade-in duration-500 tracking-tighter">
                Elsoft<span className="text-primary">.</span>
              </span>
            )}
          </div>
          {/* Company Section in Sidebar */}
          {!isCollapsed && (
            <div className="px-4 py-4 mt-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Current Workspace</p>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center shadow-sm shrink-0">
                    <Store className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate leading-none mb-1">
                      {currentCompany?.name}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium truncate uppercase tracking-tighter">
                      Active Tenant
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto py-6 px-3 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  title={isCollapsed ? item.name : ""}
                  className={cn(
                    "flex items-center px-3 py-3 rounded-xl text-sm font-medium transition-all group relative",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
                  )}
                >
                  <Icon className={cn(
                    "h-5 w-5 shrink-0 transition-transform group-hover:scale-110",
                    isActive ? "text-primary" : "text-slate-400 dark:text-slate-500",
                    isCollapsed ? "mx-auto" : "mr-3"
                  )} />
                  {!isCollapsed && (
                    <span className="truncate animate-in slide-in-from-left-2 duration-300">
                      {item.name}
                    </span>
                  )}
                  {isActive && !isCollapsed && <ChevronRight className="ml-auto h-4 w-4" />}
                  {isActive && isCollapsed && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-l-full" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Footer / Logout */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="ghost"
              className={cn(
                "w-full text-slate-500 dark:text-slate-400 hover:text-destructive hover:bg-destructive/10 rounded-xl",
                isCollapsed ? "justify-center px-0" : "justify-start px-3"
              )}
              onClick={handleLogout}
              title={isCollapsed ? "Logout" : ""}
            >
              <LogOut className={cn("h-5 w-5", !isCollapsed && "mr-3")} />
              {!isCollapsed && <span>Logout</span>}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Header */}
        <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 lg:px-8 z-30">
          <div className="flex items-center gap-4">
            {/* Burger/Toggle Button */}
            <Button
              variant="ghost"
              size="icon"
              className="rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setSidebarOpen(!sidebarOpen);
                } else {
                  setIsCollapsed(!isCollapsed);
                }
              }}
            >
              {window.innerWidth < 1024 ? (
                sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />
              ) : (
                isCollapsed ? <Menu className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />
              )}
            </Button>

            <h2 className="hidden sm:block text-sm font-semibold text-slate-400 uppercase tracking-widest">
              {menuItems.find(item => item.path === location.pathname)?.name || 'Overview'}
            </h2>
          </div>

          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? (
                <Sun className="h-5 w-5 text-amber-400 animate-in spin-in-180 duration-500" />
              ) : (
                <Moon className="h-5 w-5 text-slate-600 animate-in spin-in-180 duration-500" />
              )}
            </Button>

            {/* Company Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="hidden sm:flex items-center max-w-[240px] h-10 rounded-xl border-slate-200 dark:border-slate-800 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                  <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center mr-2">
                    <Store className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <span className="truncate font-bold text-slate-700 dark:text-slate-300 mr-2">{currentCompany?.name || 'Select Company'}</span>
                  <ChevronRight className="h-4 w-4 text-slate-400 rotate-90 ml-auto" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-2 rounded-2xl shadow-2xl bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 animate-in zoom-in-95 duration-200">
                <div className="px-3 py-3">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Switch Workspace</p>
                </div>
                <DropdownMenuSeparator className="bg-slate-50 dark:bg-slate-800 mb-2" />
                <div className="space-y-1">
                  {user?.companies.map((company) => (
                    <DropdownMenuItem
                      key={company.uuid}
                      onClick={() => {
                        if (company.uuid !== company_uuid) {
                          setCompany(company.uuid);
                          window.location.reload();
                        }
                      }}
                      className={cn(
                        "cursor-pointer rounded-xl px-3 py-3 text-sm flex items-center transition-all",
                        company.uuid === company_uuid
                          ? "bg-primary text-white font-bold shadow-lg shadow-primary/20"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-primary"
                      )}
                    >
                      <div className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center mr-3",
                        company.uuid === company_uuid ? "bg-white/20" : "bg-slate-100 dark:bg-slate-800"
                      )}>
                        <Store className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="truncate">{company.name}</span>
                        {company.uuid === company_uuid && <span className="text-[10px] opacity-80 font-medium">Active Now</span>}
                      </div>
                    </DropdownMenuItem>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Profile */}
            <div className="flex items-center gap-3 pl-4 border-l border-slate-100 dark:border-slate-800">
              <div className="hidden md:block text-right">
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-none">{user?.name}</p>
                <p className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-tighter">Admin Account</p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-extrabold shadow-lg shadow-primary/20">
                {user?.name.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950">
          <div className="max-w-[1600px] mx-auto p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
