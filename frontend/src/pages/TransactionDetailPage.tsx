import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { 
  ArrowLeft, 
  Calendar, 
  Building2, 
  FileText, 
  Package,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Trash2,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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

const TransactionDetailPage = () => {
  const { uuid } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [successMessage, setSuccessMessage] = useState<string | null>(location.state?.message || null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { data: trx, isLoading, error } = useQuery({
    queryKey: ['transaction', uuid],
    queryFn: () => api.get(`/transactions/${uuid}`).then(res => res.data.data),
    enabled: !!uuid
  });

  const handleEdit = () => {
    navigate(`/transactions/${uuid}/edit`, { state: { from: location.pathname } });
  };

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clean up navigation state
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

  const handleDelete = async () => {
    try {
      await api.delete(`/transactions/${uuid}`);
      navigate('/transactions');
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <Skeleton className="h-12 w-48 rounded-2xl" />
        <Skeleton className="h-[500px] w-full rounded-[2.5rem]" />
      </div>
    );
  }

  if (error || !trx) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="p-6 bg-destructive/10 rounded-full">
          <AlertCircle className="h-12 w-12 text-destructive" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Transaction Not Found</h2>
        <Button onClick={() => navigate('/transactions')} variant="outline" className="rounded-xl">
          Back to List
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/transactions')}
          className="group rounded-2xl h-12 px-6 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all gap-2"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold text-slate-600 dark:text-slate-400">Back to Transactions</span>
        </Button>
        <div className="flex items-center gap-3">
          <Button 
            onClick={handleEdit}
            className="rounded-2xl h-12 px-6 bg-primary hover:bg-primary/90 text-white font-bold gap-2 shadow-xl shadow-primary/20 transition-all active:scale-95"
          >
            <Edit2 className="h-5 w-5" /> Edit
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setDeleteDialogOpen(true)}
            className="rounded-2xl h-12 px-6 border-destructive/20 text-destructive hover:bg-destructive/10 font-bold gap-2 shadow-sm"
          >
            <Trash2 className="h-5 w-5" /> Delete
          </Button>
        </div>
      </div>

      {successMessage && (
        <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400 rounded-2xl animate-in slide-in-from-top-2">
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle className="font-bold">Success</AlertTitle>
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* Main Details Card - Full Width */}
      <Card className="border-0 shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] overflow-hidden border border-slate-100 dark:border-slate-800">
        <CardHeader className="p-8 md:p-12 bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-2">
                Transaction Document
              </div>
              <CardTitle className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tighter">
                {trx.transaction_code}
              </CardTitle>
              <p className="text-slate-500 font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" /> 
                Recorded on {new Date(trx.transaction_date).toLocaleDateString('en-US', { dateStyle: 'long' })}
              </p>
            </div>
            <div>
              <span className={cn(
                "inline-flex items-center px-8 py-3 rounded-2xl text-sm font-black uppercase tracking-widest shadow-sm transition-all gap-2",
                trx.status === 'in' 
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200 dark:shadow-emerald-900/40" 
                  : "bg-orange-500 text-white shadow-lg shadow-orange-200 dark:shadow-orange-900/40"
              )}>
                {trx.status === 'in' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                {trx.status === 'in' ? 'Stock In' : 'Stock Out'}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="p-8 md:p-12 space-y-12">
            {/* Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5" /> Destination Account
                </h4>
                <div className="p-6 bg-slate-50/50 dark:bg-slate-950/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                  <p className="text-xl font-black text-slate-900 dark:text-white">{trx.account?.name}</p>
                  <p className="text-sm font-bold text-slate-500 mt-1 uppercase tracking-wider">{trx.account?.code}</p>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5" /> Internal Notes
                </h4>
                <div className="p-6 bg-slate-50/50 dark:bg-slate-950/50 rounded-3xl border border-slate-100 dark:border-slate-800 min-h-[100px]">
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400 leading-relaxed italic">
                    {trx.note || "No additional remarks provided for this transaction."}
                  </p>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Package className="h-3.5 w-3.5" /> Product Movements
              </h4>
              <div className="overflow-hidden rounded-3xl border border-slate-100 dark:border-slate-800">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50/80 dark:bg-slate-950/80">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Description</th>
                      <th className="px-6 py-4 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">Qty</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Unit</th>
                      <th className="px-6 py-4 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Code</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-900">
                    {trx.items?.map((item: any, i: number) => (
                      <tr key={i} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/30 transition-colors group">
                        <td className="px-6 py-5">
                          <span className="font-black text-slate-900 dark:text-white group-hover:text-primary transition-colors">{item.item?.title}</span>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <div className="flex flex-col items-center">
                            <span className={cn(
                              "inline-flex items-center px-4 py-1.5 rounded-xl font-black transition-all",
                              trx.status === 'in' 
                                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400" 
                                : "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400"
                            )}>
                              {trx.status === 'in' ? '+' : '-'}{Number(item.quantity).toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">{item.unit?.code}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-sm font-bold text-slate-500">{item.unit?.name}</span>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <span className="font-mono text-[11px] font-black text-slate-400">{item.item?.code}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </CardContent>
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
              onClick={handleDelete}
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

export default TransactionDetailPage;
