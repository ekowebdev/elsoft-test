import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Package,
  History,
  Clock,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { data: itemsData } = useQuery({
    queryKey: ['dashboard-items'],
    queryFn: async () => {
      const response = await api.get('/items', { params: { per_page: 1 } });
      return response.data;
    },
  });

  const { data: trxData, isLoading: trxLoading } = useQuery({
    queryKey: ['dashboard-transactions'],
    queryFn: async () => {
      const response = await api.get('/transactions', { params: { per_page: 10 } });
      return response.data;
    },
  });

  const stats = [
    {
      label: 'Total Items',
      value: itemsData?.meta?.total || 0,
      icon: Package,
      color: 'text-blue-600',
      bg: 'bg-blue-100 dark:bg-blue-900/30',
      description: 'Items in inventory'
    },
    {
      label: 'Transactions',
      value: trxData?.meta?.total || 0,
      icon: History,
      color: 'text-purple-600',
      bg: 'bg-purple-100 dark:bg-purple-900/30',
      description: 'Total transaction records'
    },
  ];

  const recentTransactions = trxData?.data || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 mt-1 font-medium text-sm md:text-base">Welcome back! Here's what's happening with your inventory today.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 w-full">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="border-0 shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800 transition-all hover:shadow-primary/5 hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </CardTitle>
                <div className={`${stat.bg} p-2 rounded-lg`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent className="px-6 pb-6">
                <div className="text-3xl font-bold text-slate-900 dark:text-white">
                  {(!itemsData && !trxData) ? <Skeleton className="h-9 w-20" /> : stat.value}
                </div>
                <p className="text-xs text-slate-500 mt-1 font-medium">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4">
        <Card className="border-0 shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800">
          <CardHeader className="p-6 md:p-8 border-b border-slate-50 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg md:text-xl font-bold">Top 10 Transactions</CardTitle>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Latest Activities</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {trxLoading ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="py-4 flex items-center justify-between px-6">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-xl" />
                      <div className="space-y-2">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Skeleton className="h-5 w-20 rounded-full" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentTransactions.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentTransactions.map((trx: any) => (
                  <div
                    key={trx.uuid}
                    onClick={() => navigate(`/transactions/${trx.uuid}`)}
                    className="mx-2 my-1 px-4 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-2xl transition-all group cursor-pointer active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2.5 rounded-xl transition-colors ${trx.status === 'in' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/20' : 'bg-orange-100 text-orange-600 dark:bg-orange-900/20'
                        }`}>
                        {trx.status === 'in' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">{trx.transaction_code}</p>
                        <p className="text-xs text-slate-500 font-medium">
                          {format(new Date(trx.transaction_date), 'dd MMMM yyyy', { locale: id })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${trx.status === 'in'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800'
                          : 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800'
                        }`}>
                        {trx.status === 'in' ? 'STOCK IN' : 'STOCK OUT'}
                      </span>
                      <p className="text-xs text-slate-400 mt-1 font-medium italic max-w-[150px] truncate">
                        {trx.note || '-'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-[300px] flex flex-col items-center justify-center animate-in fade-in zoom-in duration-1000">
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-primary/10 blur-3xl rounded-full" />
                  <div className="relative h-20 w-20 rounded-[2rem] bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shadow-2xl shadow-primary/5">
                    <History className="h-10 w-10 text-slate-300 dark:text-slate-600" />
                  </div>
                  <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center shadow-lg">
                    <div className="h-2 w-2 rounded-full bg-slate-300 animate-pulse" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">No activity yet</h3>
                <p className="text-sm text-slate-500 font-medium mt-1 max-w-[250px] text-center leading-relaxed">
                  Your recent transaction history will appear here once you start recording movements.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
