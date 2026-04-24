import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { 
  Plus, 
  Trash2, 
  History, 
  Loader2, 
  ArrowLeft,
  Info,
  ShoppingBag,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Card,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const TransactionFormPage = () => {
  const { uuid } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const isEdit = !!uuid;

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [formData, setFormData] = useState({
    account_id: '',
    status: 'in',
    transaction_date: new Date().toISOString().split('T')[0],
    note: '',
    items: [] as any[],
  });

  // Fetch master data
  const { data: accounts } = useQuery({
    queryKey: ['accounts-select'],
    queryFn: () => api.get('/accounts', { params: { per_page: 100 } }).then(res => res.data.data)
  });
  const { data: items } = useQuery({
    queryKey: ['items-select'],
    queryFn: () => api.get('/items', { params: { per_page: 100 } }).then(res => res.data.data)
  });
  const { data: units } = useQuery({
    queryKey: ['units-select'],
    queryFn: () => api.get('/item-units', { params: { per_page: 100 } }).then(res => res.data.data)
  });

  // Fetch existing transaction if editing
  const { data: existingTrx, isLoading: isFetchingTrx } = useQuery({
    queryKey: ['transaction', uuid],
    queryFn: () => api.get(`/transactions/${uuid}`).then(res => res.data.data),
    enabled: isEdit
  });

  useEffect(() => {
    if (isEdit && existingTrx) {
      setFormData({
        account_id: existingTrx.account?.uuid || '',
        status: existingTrx.status || 'in',
        transaction_date: existingTrx.transaction_date?.split('T')[0] || new Date().toISOString().split('T')[0],
        note: existingTrx.note || '',
        items: existingTrx.items?.map((item: any) => ({
          item_id: item.item?.uuid || '',
          unit_id: item.unit?.uuid || '',
          quantity: parseFloat(item.quantity) || 0,
          note: item.note || '',
        })) || [],
      });
    } else if (!isEdit) {
      setFormData({
        account_id: '',
        status: 'in',
        transaction_date: new Date().toISOString().split('T')[0],
        note: '',
        items: [{ item_id: '', unit_id: '', quantity: 1, note: '' }],
      });
    }
  }, [existingTrx, isEdit]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev: any) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setFormData(prev => {
      const newItems = [...prev.items];
      let updatedItem = { ...newItems[index], [field]: value };
      
      // Auto-set unit_id if item_id is changed
      if (field === 'item_id' && value) {
        const selectedItem = items?.find((i: any) => i.uuid === value);
        if (selectedItem?.item_unit_id) {
          updatedItem.unit_id = selectedItem.item_unit_id;
        }
      }
      
      newItems[index] = updatedItem;
      return { ...prev, items: newItems };
    });
    
    const errKey = `items.${index}.${field}`;
    if (errors[errKey]) {
      setErrors((prev: any) => {
        const next = { ...prev };
        delete next[errKey];
        return next;
      });
    }
  };

  const handleAddItem = () => {
    const lastItem = formData.items[formData.items.length - 1];
    if (formData.items.length > 0 && (!lastItem?.item_id || !lastItem?.quantity || !lastItem?.unit_id)) {
      return;
    }
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { item_id: '', unit_id: '', quantity: 1, note: '' }]
    }));
  };

  const handleRemoveItem = (index: number) => {
    if (formData.items.length === 1) return;
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      if (isEdit) {
        await api.put(`/transactions/${uuid}`, formData);
      } else {
        await api.post('/transactions', formData);
      }
      
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-transactions'] });
      
      const target = location.state?.from || '/transactions';
      navigate(target, { 
        state: { message: `Transaction has been successfully ${isEdit ? 'updated' : 'created'}.` },
        replace: true
      });
    } catch (err: any) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  if (isEdit && isFetchingTrx) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <Skeleton className="h-12 w-64 rounded-2xl" />
        <Skeleton className="h-[600px] w-full rounded-[2.5rem]" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="h-12 w-12 p-0 rounded-2xl hover:bg-white dark:hover:bg-slate-800 shadow-sm transition-all"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {isEdit ? 'Edit Transaction' : 'New Transaction'}
            </h1>
            <p className="text-slate-500 font-medium text-sm flex items-center gap-2 mt-0.5">
              <History className="h-4 w-4 text-primary" /> {isEdit ? `Modifying record: ${existingTrx?.transaction_code}` : 'Create a new stock movement record.'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <Card className="border-0 shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] overflow-hidden border border-slate-100 dark:border-slate-800">
          <div className="p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Left Column: General Info */}
              <div className="lg:col-span-4 space-y-8">
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em] px-1">
                    <Info className="h-4 w-4" /> Transaction Information
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-black text-slate-700 dark:text-slate-300 ml-1">Account Group</Label>
                    <Select value={formData.account_id} onValueChange={(v) => handleInputChange('account_id', v)}>
                      <SelectTrigger className={cn("h-14 rounded-2xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 focus:ring-primary/20", errors.account_id && "border-destructive ring-1 ring-destructive/20 shadow-sm shadow-destructive/10")}>
                        <SelectValue placeholder="Select Account" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-2xl">
                        {accounts?.map((a: any) => (
                          <SelectItem key={a.uuid} value={a.uuid} className="rounded-xl py-3">
                            <div className="flex items-center gap-3">
                              <span className="font-black text-primary min-w-[70px] text-xs">{a.code}</span>
                              <span className="text-slate-300">|</span>
                              <span className="font-bold text-slate-700 dark:text-slate-300">{a.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.account_id && <p className="text-[10px] text-destructive font-bold ml-2 mt-1">{errors.account_id[0]}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-black text-slate-700 dark:text-slate-300 ml-1">Transaction Mode</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleInputChange('status', 'in')}
                        className={cn(
                          "h-14 rounded-2xl font-black transition-all border-slate-200 dark:border-slate-800",
                          formData.status === 'in' 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400 ring-2 ring-emerald-500/10" 
                            : "bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <Plus className={cn("h-4 w-4", formData.status === 'in' ? "text-emerald-500" : "text-slate-400")} />
                          Stock In
                        </div>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleInputChange('status', 'out')}
                        className={cn(
                          "h-14 rounded-2xl font-black transition-all border-slate-200 dark:border-slate-800",
                          formData.status === 'out' 
                            ? "bg-orange-50 border-orange-200 text-orange-600 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-400 ring-2 ring-orange-500/10" 
                            : "bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <Trash2 className={cn("h-4 w-4", formData.status === 'out' ? "text-orange-500" : "text-slate-400")} />
                          Stock Out
                        </div>
                      </Button>
                    </div>
                    {errors.status && <p className="text-[10px] text-destructive font-bold ml-2 mt-1">{errors.status[0]}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-black text-slate-700 dark:text-slate-300 ml-1">Transaction Date</Label>
                    <div className="relative">
                      <Input
                        type="date"
                        className={cn(
                          "h-14 pl-4 pr-12 rounded-2xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 focus:ring-primary/20 font-bold",
                          errors.transaction_date && "border-destructive ring-1 ring-destructive/20"
                        )}
                        value={formData.transaction_date}
                        onChange={(e) => handleInputChange('transaction_date', e.target.value)}
                      />
                      <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    </div>
                    {errors.transaction_date && <p className="text-[10px] text-destructive font-bold ml-2 mt-1">{errors.transaction_date[0]}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-black text-slate-700 dark:text-slate-300 ml-1">Note / Description</Label>
                    <textarea
                      className="w-full min-h-[140px] px-5 py-4 rounded-[1.5rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-300 shadow-sm"
                      placeholder="Add any internal remarks here..."
                      value={formData.note}
                      onChange={(e) => handleInputChange('note', e.target.value)}
                    />
                    {errors.note && <p className="text-[10px] text-destructive font-bold ml-2 mt-1">{errors.note[0]}</p>}
                  </div>
                </div>
              </div>

              {/* Right Column: Line Items */}
              <div className="lg:col-span-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em] px-1">
                    <ShoppingBag className="h-4 w-4" /> Transaction Items
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={handleAddItem} 
                    className="rounded-xl h-10 px-5 font-black border-primary/20 text-primary hover:bg-primary/5 transition-all disabled:opacity-50"
                    disabled={
                      formData.items.length > 0 && (
                        !formData.items[formData.items.length - 1]?.item_id || 
                        !formData.items[formData.items.length - 1]?.quantity || 
                        !formData.items[formData.items.length - 1]?.unit_id
                      )
                    }
                  >
                    <Plus className="h-4 w-4 mr-2" /> Add Item Row
                  </Button>
                </div>

                <div className="space-y-4">
                  {formData.items.map((item, index) => (
                    <div key={index} className="group relative p-6 bg-slate-50/50 dark:bg-slate-900/30 rounded-[2rem] border border-slate-100 dark:border-slate-800 hover:border-primary/20 hover:bg-white dark:hover:bg-slate-900 transition-all duration-300">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                        <div className="md:col-span-6 space-y-2">
                          <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product</Label>
                          <Select value={item.item_id} onValueChange={(v) => handleItemChange(index, 'item_id', v)}>
                            <SelectTrigger className={cn("h-12 rounded-xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-bold", errors[`items.${index}.item_id`] && "border-destructive ring-1 ring-destructive/20")}>
                              <SelectValue placeholder="Select Product" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-2xl">
                              {items?.filter((i: any) =>
                                (i.is_active || i.uuid === item.item_id) &&
                                !formData.items.some((selectedItem: any, itemIndex: number) =>
                                  itemIndex !== index && selectedItem.item_id === i.uuid
                                )
                              ).map((i: any) => (
                                <SelectItem key={i.uuid} value={i.uuid} className="rounded-xl py-3 font-bold">
                                  <div className="flex items-center justify-between w-full gap-8">
                                    <span>{i.title}</span>
                                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg text-slate-500 font-black">
                                      STOK: {Number(i.balance).toLocaleString()}
                                    </span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {item.item_id && (
                            <p className="text-[9px] font-black text-slate-400 mt-1 ml-1 uppercase tracking-widest">
                              Current Balance: <span className="text-primary">{Number(items?.find((i: any) => i.uuid === item.item_id)?.balance || 0).toLocaleString()}</span>
                            </p>
                          )}
                          {errors[`items.${index}.item_id`] && <p className="text-[9px] text-destructive font-bold ml-1">{errors[`items.${index}.item_id`][0]}</p>}
                        </div>

                        <div className="md:col-span-2 space-y-2">
                          <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Quantity</Label>
                          <Input
                            type="number"
                            className={cn(
                              "h-12 rounded-xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-center font-black",
                              errors[`items.${index}.quantity`] && "border-destructive ring-1 ring-destructive/20",
                              formData.status === 'out' && item.item_id && 
                              Number(item.quantity) > (items?.find((i: any) => i.uuid === item.item_id)?.balance || 0) && 
                              "text-destructive border-destructive bg-destructive/5"
                            )}
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                          />
                          {errors[`items.${index}.quantity`] && <p className="text-[9px] text-destructive font-bold ml-1">{errors[`items.${index}.quantity`][0]}</p>}
                        </div>

                        <div className="md:col-span-3 space-y-2">
                          <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Unit</Label>
                          <Select value={item.unit_id} onValueChange={(v) => handleItemChange(index, 'unit_id', v)}>
                            <SelectTrigger className={cn("h-12 rounded-xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-bold", errors[`items.${index}.unit_id`] && "border-destructive ring-1 ring-destructive/20")}>
                              <SelectValue placeholder="Unit" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-slate-100 dark:border-slate-800 shadow-2xl">
                              {units?.map((u: any) => (
                                <SelectItem key={u.uuid} value={u.uuid} className="rounded-lg">{u.name} ({u.code})</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors[`items.${index}.unit_id`] && <p className="text-[9px] text-destructive font-bold ml-1">{errors[`items.${index}.unit_id`][0]}</p>}
                        </div>

                        <div className="md:col-span-1 flex justify-center pt-8">
                          <Button
                            type="button"
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleRemoveItem(index)}
                            className="h-10 w-10 text-destructive hover:bg-destructive/10 rounded-xl transition-all"
                            disabled={formData.items.length === 1}
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {errors.items && (
                    <Alert variant="destructive" className="rounded-2xl border-destructive/20 bg-destructive/5">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle className="text-xs font-black uppercase tracking-widest">Error</AlertTitle>
                      <AlertDescription className="text-sm font-bold">{errors.items[0]}</AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-12 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4 justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate(-1)}
              className="rounded-2xl h-14 px-10 font-black text-slate-500 hover:bg-white dark:hover:bg-slate-800 transition-all"
            >
              Discard Changes
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="rounded-2xl h-14 px-16 font-black shadow-2xl shadow-primary/30 bg-primary text-white hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <History className="h-5 w-5" />}
              {isEdit ? 'Update Transaction Record' : 'Commit Transaction'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
};

const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-slate-200 dark:bg-slate-800", className)} />
);

export default TransactionFormPage;
