import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  History, 
  X,
  Calendar,
  Building2,
  SearchX,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Card, 
  CardContent, 
  CardHeader,
  CardTitle 
} from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const TransactionsPage = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const location = useLocation();
  const [successMessage, setSuccessMessage] = useState<string | null>(location.state?.message || null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [trxToDelete, setTrxToDelete] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: transactionsData, isLoading } = useQuery({
    queryKey: ['transactions', page, search],
    queryFn: () => api.get('/transactions', { 
      params: { 
        search, 
        page,
        per_page: 10 
      } 
    }).then(res => res.data),
    placeholderData: (previousData) => previousData,
  });

  const totalPages = transactionsData?.meta?.last_page || 1;

  const handleEdit = (uuid: string) => {
    navigate(`/transactions/${uuid}/edit`, { state: { from: location.pathname } });
  };

  const deleteMutation = useMutation({
    mutationFn: (uuid: string) => api.delete(`/transactions/${uuid}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-items'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-transactions'] });
      setSuccessMessage('Transaction has been successfully deleted.');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const handleDeleteConfirm = () => {
    if (trxToDelete) {
      deleteMutation.mutate(trxToDelete);
      setTrxToDelete(null);
      setDeleteDialogOpen(false);
    }
  };

  const handleCreate = () => {
    navigate('/transactions/create', { state: { from: location.pathname } });
  };

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clean up navigation state so it doesn't show again on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);


  const handleClearSearch = () => {
    setSearch('');
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Stock Transactions</h1>
          <p className="text-slate-500 mt-1 font-medium flex items-center gap-2">
            <History className="h-4 w-4 text-primary" /> Track and manage your inventory movements.
          </p>
        </div>
        <Button 
          onClick={handleCreate}
          className="bg-primary hover:bg-primary/90 text-white font-bold h-12 px-8 rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95 flex items-center gap-2"
        >
          <Plus className="h-5 w-5" /> New Transaction
        </Button>
      </div>

      {successMessage && (
        <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400 rounded-2xl animate-in slide-in-from-top-2">
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle className="font-bold">Success</AlertTitle>
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* Main Content Card */}
      <Card className="border-0 shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800">
        <CardHeader className="p-6 md:p-8 border-b border-slate-50 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/10 rounded-xl hidden sm:block">
                <History className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">Transaction Logs</CardTitle>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
                  Total: {transactionsData?.meta?.total || 0} Records
                </p>
              </div>
            </div>
            
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by code, account, or note..."
                className="pl-12 pr-10 h-12 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 focus:ring-primary/20 rounded-2xl shadow-sm"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
              {search && (
                <button 
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-[0.15em]">Code & Date</th>
                  <th className="px-6 py-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-[0.15em]">Account</th>
                  <th className="px-6 py-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-[0.15em]">Note</th>
                  <th className="px-6 py-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-[0.15em]">Items</th>
                  <th className="px-6 py-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-[0.15em]">Status</th>
                  <th className="px-6 py-5 text-right text-[11px] font-extrabold text-slate-500 uppercase tracking-[0.15em]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-900">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-5"><Skeleton className="h-5 w-40" /></td>
                      <td className="px-6 py-5"><Skeleton className="h-5 w-32" /></td>
                      <td className="px-6 py-5"><Skeleton className="h-5 w-48" /></td>
                      <td className="px-6 py-5"><Skeleton className="h-6 w-16 rounded-full" /></td>
                      <td className="px-6 py-5"><Skeleton className="h-6 w-20 rounded-full" /></td>
                      <td className="px-6 py-5"><Skeleton className="h-8 w-8 ml-auto rounded-full" /></td>
                    </tr>
                  ))
                ) : !Array.isArray(transactionsData?.data) || transactionsData.data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-32 text-center">
                      <div className="flex flex-col items-center justify-center space-y-6 animate-in fade-in zoom-in duration-500">
                        <div className="relative">
                          <div className="absolute inset-0 bg-primary/10 rounded-full blur-2xl animate-pulse" />
                          <div className="relative p-6 bg-slate-50 dark:bg-slate-900 rounded-full border border-slate-100 dark:border-slate-800 shadow-inner">
                            {search ? (
                              <SearchX className="h-14 w-14 text-slate-300 dark:text-slate-700" />
                            ) : (
                              <History className="h-14 w-14 text-slate-300 dark:text-slate-700" />
                            )}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-xl font-bold text-slate-900 dark:text-white">
                            {search ? 'No matches found' : 'Transaction list is empty'}
                          </p>
                          <p className="text-sm text-slate-500 font-medium max-w-[280px] mx-auto">
                            {search 
                              ? `We couldn't find any transaction matching "${search}".` 
                              : 'You haven\'t recorded any stock movements yet. Start by creating a new one!'}
                          </p>
                        </div>
                        {search && (
                          <Button variant="outline" size="sm" onClick={handleClearSearch} className="rounded-xl px-6 h-10 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
                            Clear Search
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  transactionsData?.data?.map((trx: any) => (
                    <tr key={trx.uuid} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <Link to={`/transactions/${trx.uuid}`} className="font-bold text-slate-900 dark:text-white hover:text-primary transition-colors hover:underline underline-offset-4 decoration-primary/30">
                            {trx.transaction_code}
                          </Link>
                          <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500 font-medium">
                            <Calendar className="h-3 w-3" /> {new Date(trx.transaction_date).toLocaleDateString()}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{trx.account?.name || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-sm text-slate-600 dark:text-slate-400 font-medium max-w-[200px] truncate">
                          {trx.note || '-'}
                        </p>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-1">
                          {trx.items?.length > 0 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary">
                              {trx.items.length} Items
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">No items</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={cn(
                          "inline-flex items-center px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider",
                          trx.status === 'in' 
                            ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" 
                            : "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
                        )}>
                          {trx.status === 'in' ? 'Stock In' : 'Stock Out'}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-9 w-9 p-0 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                              <MoreVertical className="h-5 w-5 text-slate-500" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 p-1.5 rounded-2xl border-slate-100 dark:border-slate-800 shadow-2xl">
                            <DropdownMenuItem 
                              className="cursor-pointer rounded-xl focus:bg-primary/10 focus:text-primary gap-2 py-2.5"
                              onClick={() => handleEdit(trx.uuid)}
                            >
                              <Edit2 className="h-4 w-4" /> Edit Record
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="cursor-pointer rounded-xl focus:bg-destructive/10 focus:text-destructive text-destructive gap-2 py-2.5"
                              onClick={() => {
                                setTrxToDelete(trx.uuid);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4" /> Delete Record
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>

        <div className="bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500 font-medium">
            Showing <span className="text-slate-900 dark:text-white font-bold">{transactionsData?.data?.length || 0}</span> transactions on page <span className="text-slate-900 dark:text-white font-bold">{page}</span> of <span className="text-slate-900 dark:text-white font-bold">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="rounded-xl h-10 px-4 border-slate-200 dark:border-slate-800 shadow-sm transition-all"
            >
              <ChevronLeft className="h-4 w-4 mr-2" /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page === totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              className="rounded-xl h-10 px-4 border-slate-200 dark:border-slate-800 shadow-sm transition-all"
            >
              Next <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </Card>


      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="rounded-3xl border-0 shadow-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">Delete Transaction</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this transaction record? This action cannot be undone and will affect inventory balances.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 pt-4">
            <AlertDialogCancel className="rounded-xl h-11 px-6">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
              className="bg-destructive hover:bg-destructive/90 text-white rounded-xl h-11 px-6 font-bold"
            >
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TransactionsPage;