import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Store, Sun, Moon, AlertCircle, Loader2 } from 'lucide-react';
import { useEffect } from 'react';

const LoginPage = () => {
  const [email, setEmail] = useState('admin@test.com');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const setCompany = useAuthStore((state) => state.setCompany);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/login', { email, password });
      const { access_token, refresh_token, user } = response.data.data;

      setAuth(user, access_token, refresh_token);

      if (user.companies && user.companies.length > 0) {
        setCompany(user.companies[0].uuid);
      }

      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 px-4 transition-colors duration-500">
      <div className="absolute top-8 right-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="h-12 w-12 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-all active:scale-90"
        >
          {isDarkMode ? (
            <Sun className="h-6 w-6 text-amber-400" />
          ) : (
            <Moon className="h-6 w-6 text-slate-600" />
          )}
        </Button>
      </div>

      <div className="w-full max-w-md space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="flex flex-col items-center">
          <div className="p-3.5 bg-primary/10 rounded-2xl mb-4">
            <Store className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
            Elsoft<span className="text-primary">.</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Inventory Management System</p>
        </div>

        <Card className="border-0 shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/80 dark:bg-slate-900/50 backdrop-blur-2xl rounded-[2.5rem] border border-slate-100 dark:border-slate-800 overflow-hidden">
          <CardHeader className="space-y-1 p-8 pb-2 text-center">
            <CardTitle className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Welcome back</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400 font-medium">
              Enter your credentials to access your workspace
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 md:px-10 pb-10">
            <form onSubmit={handleLogin} className="space-y-6">
              {error && (
                <Alert variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20 rounded-2xl animate-in slide-in-from-top-2">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle className="font-bold">Access Denied</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-3">
                <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-14 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 focus:ring-primary/20 rounded-2xl transition-all font-medium"
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Secret Password</Label>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-14 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 focus:ring-primary/20 rounded-2xl transition-all font-medium"
                />
              </div>
              <Button
                type="submit"
                className="w-full h-14 text-lg font-black bg-primary text-white hover:bg-primary/90 shadow-xl shadow-primary/20 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-3"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  'Sign In to Dashboard'
                )}
              </Button>
            </form>
          </CardContent>

        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
