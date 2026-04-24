import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Calendar, FileText, Plus, Trash2, History, ShoppingBag, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: any;
  onSuccess: (message: string) => void;
}

export const TransactionDialog = ({ open, onOpenChange, transaction, onSuccess }: TransactionDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [formData, setFormData] = useState({
    account_id: '',
    status: 'in',
    transaction_date: new Date().toISOString().split('T')[0],
    note: '',
    items: [] as any[],
  });

  // Fetch master data with large per_page to ensure consistency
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

  useEffect(() => {
    if (open) {
      setErrors({});
      if (transaction) {
        setFormData({
          account_id: transaction.account?.uuid || '',
          status: transaction.status || 'in',
          transaction_date: transaction.transaction_date?.split('T')[0] || new Date().toISOString().split('T')[0],
          note: transaction.note || '',
          items: transaction.items?.map((item: any) => ({
            item_id: item.item?.uuid || '',
            unit_id: item.unit?.uuid || '',
            quantity: parseFloat(item.quantity) || 0,
            note: item.note || '',
          })) || [],
        });
      } else {
        setFormData({
          account_id: '',
          status: 'in',
          transaction_date: new Date().toISOString().split('T')[0],
          note: '',
          items: [{ item_id: '', unit_id: '', quantity: 1, note: '' }],
        });
      }
    }
  }, [transaction, open]);

  const clearError = (field: string) => {
    setErrors((prev: any) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    clearError(field);
  };

  const handleAddItem = () => {
    const lastItem = formData.items[formData.items.length - 1];
    if (!lastItem?.item_id || !lastItem?.quantity || !lastItem?.unit_id) {
      return;
    }
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { item_id: '', unit_id: '', quantity: 1, note: '' }]
    }));
    clearError('items');
  };

  const handleRemoveItem = (index: number) => {
    setFormData(prev => {
      if (prev.items.length === 1) return prev;
      const newItems = [...prev.items];
      newItems.splice(index, 1);
      return { ...prev, items: newItems };
    });
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setFormData(prev => {
      const newItems = [...prev.items];
      const updatedItem = { ...newItems[index], [field]: value };

      // Auto-complete Unit when Product changes
      if (field === 'item_id') {
        const selectedItem = items?.find((i: any) => i.uuid === value);
        if (selectedItem) {
          updatedItem.unit_id = selectedItem.item_unit_id || '';
        } else {
          updatedItem.unit_id = '';
        }
      }

      newItems[index] = updatedItem;
      return { ...prev, items: newItems };
    });

    // Clear errors for the changed field
    clearError(`items.${index}.${field}`);
    // If product changed, also clear unit error
    if (field === 'item_id') clearError(`items.${index}.unit_id`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      if (transaction) {
        await api.put(`/transactions/${transaction.uuid}`, formData);
        onSuccess('Transaction has been successfully updated.');
      } else {
        await api.post('/transactions', formData);
        onSuccess('Transaction has been successfully recorded.');
      }
      onOpenChange(false);
    } catch (error: any) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        console.error(error);
      }
    } finally {
      setLoading(false);
    }
  };

  const ErrorMessage = ({ field }: { field: string }) => {
    if (!errors[field]) return null;
    return (
      <p className="text-[10px] font-bold text-destructive mt-1 animate-in slide-in-from-top-1">
        {errors[field][0]}
      </p>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[950px] max-w-[98vw] h-[92vh] flex flex-col p-0 overflow-hidden rounded-3xl border-0 shadow-2xl bg-white dark:bg-slate-950">
        <DialogHeader className="p-6 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-primary/10 rounded-2xl">
              <History className="h-6 w-6 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
                {transaction ? 'Edit Transaction' : 'Record Transaction'}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 font-medium mt-0.5">
                {transaction ? `Update log entry for ${transaction.transaction_code}` : 'Record a new inventory movement.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-10 scrollbar-thin">
            {/* Form Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Basic Info */}
              <div className="lg:col-span-4 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-[0.2em] px-1">
                    <Info className="h-3.5 w-3.5" /> General Info
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">Account Group</Label>
                    <Select value={formData.account_id} onValueChange={(v) => handleInputChange('account_id', v)}>
                      <SelectTrigger className={cn("h-12 rounded-2xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 focus:ring-primary/20", errors.account_id && "border-destructive ring-1 ring-destructive/20")}>
                        <SelectValue placeholder="Select Account" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-2xl">
                        {accounts?.map((a: any) => (
                          <SelectItem key={a.uuid} value={a.uuid} textValue={`${a.code} - ${a.name}`}>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-primary min-w-[60px]">{a.code}</span>
                              <span className="text-slate-300">|</span>
                              <span className="truncate font-bold text-slate-700 dark:text-slate-300">{a.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <ErrorMessage field="account_id" />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">Transaction Type</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleInputChange('status', 'in')}
                        className={cn(
                          "h-12 rounded-2xl font-bold transition-all border-slate-200 dark:border-slate-800",
                          formData.status === 'in' 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400 ring-2 ring-emerald-500/10" 
                            : "bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <div className={cn("p-1 rounded-md", formData.status === 'in' ? "bg-emerald-500/20" : "bg-slate-100 dark:bg-slate-800")}>
                            <Plus className="h-3 w-3" />
                          </div>
                          Stock In
                        </div>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleInputChange('status', 'out')}
                        className={cn(
                          "h-12 rounded-2xl font-bold transition-all border-slate-200 dark:border-slate-800",
                          formData.status === 'out' 
                            ? "bg-orange-50 border-orange-200 text-orange-600 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-400 ring-2 ring-orange-500/10" 
                            : "bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <div className={cn("p-1 rounded-md", formData.status === 'out' ? "bg-orange-500/20" : "bg-slate-100 dark:bg-slate-800")}>
                            <Trash2 className="h-3 w-3" />
                          </div>
                          Stock Out
                        </div>
                      </Button>
                    </div>
                    <ErrorMessage field="status" />
                  </div>

                  <div className="space-y-2 group/date">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1 transition-colors group-hover/date:text-primary">Date</Label>
                    <div className="relative group/date">
                      <Input
                        type="date"
                        className={cn(
                          "h-12 pl-4 pr-14 rounded-2xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 focus:ring-primary/20 font-bold text-slate-700 dark:text-slate-300 transition-all hover:border-primary/20 shadow-sm [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer",
                          errors.transaction_date && "border-destructive ring-1 ring-destructive/20"
                        )}
                        value={formData.transaction_date}
                        onChange={(e) => handleInputChange('transaction_date', e.target.value)}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg bg-slate-50 dark:bg-slate-900 flex items-center justify-center border border-slate-100 dark:border-slate-800 transition-colors group-hover/date:border-primary/20 pointer-events-none">
                        <Calendar className="h-4 w-4 text-slate-400 group-hover/date:text-primary transition-colors" />
                      </div>
                    </div>
                    <ErrorMessage field="transaction_date" />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">Remarks / Note</Label>
                    <div className="relative">
                      <FileText className="absolute left-4 top-4 h-4 w-4 text-slate-400" />
                      <textarea
                        className="w-full min-h-[120px] pl-12 pr-4 py-4 rounded-[1.5rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-300 shadow-sm"
                        placeholder="Explain the reason for this stock movement..."
                        value={formData.note}
                        onChange={(e) => handleInputChange('note', e.target.value)}
                      />
                    </div>
                    <ErrorMessage field="note" />
                  </div>
                </div>
              </div>

              {/* Right Column: Line Items */}
              <div className="lg:col-span-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-[0.2em] px-1">
                    <ShoppingBag className="h-3.5 w-3.5" /> Line Items
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={handleAddItem} 
                    className="rounded-xl h-9 text-[10px] font-bold border-primary/20 text-primary hover:bg-primary/5 shadow-sm active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                    disabled={
                      formData.items.length === 0 ||
                      !formData.items[formData.items.length - 1]?.item_id || 
                      !formData.items[formData.items.length - 1]?.quantity || 
                      !formData.items[formData.items.length - 1]?.unit_id
                    }
                  >
                    <Plus className="h-3.5 w-3.5 mr-1" /> ADD ROW
                  </Button>
                </div>

                <div className="space-y-4">
                  {formData.items.map((item, index) => (
                    <div key={index} className="group relative p-5 bg-slate-50/50 dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-primary/20 hover:bg-white dark:hover:bg-slate-900 transition-all duration-300 shadow-sm">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                        <div className="md:col-span-6 space-y-2">
                          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Product Name</Label>
                          <Select value={item.item_id} onValueChange={(v) => handleItemChange(index, 'item_id', v)}>
                            <SelectTrigger className={cn("h-11 rounded-xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-bold", errors[`items.${index}.item_id`] && "border-destructive ring-1 ring-destructive/20")}>
                              <SelectValue placeholder="Select Product" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-2xl">
                              {items?.filter((i: any) =>
                                (i.is_active || i.uuid === item.item_id) &&
                                !formData.items.some((selectedItem: any, itemIndex: number) =>
                                  itemIndex !== index && selectedItem.item_id === i.uuid
                                )
                              ).map((i: any) => (
                                <SelectItem key={i.uuid} value={i.uuid} className="rounded-xl py-2.5 font-bold">
                                  <div className="flex items-center justify-between w-full gap-8">
                                    <span className="truncate">{i.title}</span>
                                    <span className="text-[9px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 shrink-0">
                                      STOK: {Number(i.balance).toLocaleString()}
                                    </span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {item.item_id && (
                            <p className="text-[9px] font-bold text-slate-400 mt-1 ml-1 uppercase tracking-wider">
                              Available Stock: <span className="text-slate-900 dark:text-white">{Number(items?.find((i: any) => i.uuid === item.item_id)?.balance || 0).toLocaleString()}</span>
                            </p>
                          )}
                          <ErrorMessage field={`items.${index}.item_id`} />
                        </div>
                        <div className="md:col-span-2 space-y-2">
                          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Quantity</Label>
                          <Input
                            type="number"
                            className={cn(
                              "h-11 rounded-xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-center font-bold transition-all",
                              errors[`items.${index}.quantity`] && "border-destructive ring-1 ring-destructive/20",
                              formData.status === 'out' && 
                              item.item_id && 
                              Number(item.quantity) > (items?.find((i: any) => i.uuid === item.item_id)?.balance || 0) && 
                              "border-destructive text-destructive ring-2 ring-destructive/10"
                            )}
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                          />
                          <ErrorMessage field={`items.${index}.quantity`} />
                        </div>
                        <div className="md:col-span-3 space-y-2">
                          <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Unit</Label>
                          <Select
                            value={item.unit_id || ''}
                            onValueChange={(v) => handleItemChange(index, 'unit_id', v)}
                          >
                            <SelectTrigger className={cn(
                              "h-11 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold",
                              errors[`items.${index}.unit_id`] && "border-destructive ring-1 ring-destructive/20"
                            )}>
                              <SelectValue placeholder="Unit" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-slate-100 dark:border-slate-800 shadow-2xl">
                              {units?.map((u: any) => (
                                <SelectItem key={u.uuid} value={u.uuid} className="rounded-lg">{u.name} ({u.code})</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <ErrorMessage field={`items.${index}.unit_id`} />
                        </div>
                        <div className="md:col-span-1 flex justify-center pt-7">
                          <Button
                            type="button"
                            variant="ghost" size="icon"
                            onClick={() => handleRemoveItem(index)}
                            className="h-10 w-10 text-destructive hover:bg-destructive/10 rounded-xl transition-colors shadow-sm"
                            disabled={formData.items.length === 1}
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="pt-2">
                    <ErrorMessage field="items" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="p-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shrink-0 flex flex-col sm:flex-row gap-4 items-center">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="rounded-2xl h-12 px-10 font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="rounded-2xl h-12 px-14 font-bold shadow-2xl shadow-primary/30 flex-1 bg-primary text-white hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <History className="h-5 w-5" />
              )}
              {transaction ? 'Update Transaction' : 'Save Transaction'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
