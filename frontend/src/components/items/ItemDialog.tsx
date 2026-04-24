import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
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
import { Loader2, Building2, Layers, Info, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';

interface ItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: any;
  onSuccess: (message: string) => void;
}

export const ItemDialog = ({ open, onOpenChange, item, onSuccess }: ItemDialogProps) => {
  const { user, company_uuid } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [formData, setFormData] = useState({
    company_id: '',
    title: '',
    item_type_id: '',
    item_group_id: '',
    item_account_id: '',
    item_unit_id: '',
    is_active: true,
    code: '',
  });

  // Fetch all master data
  const { data: groups } = useQuery({ queryKey: ['item-groups'], queryFn: () => api.get('/item-groups').then(res => res.data.data) });
  const { data: types } = useQuery({ queryKey: ['item-types'], queryFn: () => api.get('/item-types').then(res => res.data.data) });
  const { data: units } = useQuery({ queryKey: ['item-units'], queryFn: () => api.get('/item-units').then(res => res.data.data) });
  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: () => api.get('/accounts').then(res => res.data.data) });

  useEffect(() => {
    if (open) {
      setErrors({});
      if (item) {
        setFormData({
          company_id: item.company_uuid || company_uuid || '',
          title: item.title || '',
          item_type_id: item.item_type_id || '',
          item_group_id: item.item_group_id || '',
          item_account_id: item.item_account_id || '',
          item_unit_id: item.item_unit_id || '',
          is_active: !!item.is_active,
          code: item.code || '',
        });
      } else {
        setFormData({
          company_id: company_uuid || '',
          title: '',
          item_type_id: '',
          item_group_id: '',
          item_account_id: '',
          item_unit_id: '',
          is_active: true,
          code: '',
        });
      }
    }
  }, [item, open, company_uuid]);

  const clearError = (field: string) => {
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    clearError(field);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      if (item) {
        await api.put(`/items/${item.uuid}`, formData);
        onSuccess('Item has been successfully updated.');
      } else {
        await api.post('/items', formData);
        onSuccess('Item has been successfully created.');
      }
      onOpenChange(false);
    } catch (error: any) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        console.error(error);
        alert('An unexpected error occurred. Please try again.');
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
      <DialogContent className="sm:max-w-[600px] max-w-[95vw] h-[90vh] flex flex-col p-0 overflow-hidden rounded-3xl border-0 shadow-2xl bg-white dark:bg-slate-950">
        <DialogHeader className="p-6 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-2xl">
              <Package className="h-6 w-6 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
                {item ? 'Edit Product' : 'Add New Product'}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 font-medium">
                Fill the fields below to {item ? 'update' : 'create'} your inventory item.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin">
            {/* Section: Basic Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-[0.2em] px-1">
                <Info className="h-3 w-3" /> Basic Information
              </div>

              <div className="grid grid-cols-1 gap-5">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">Company</Label>
                  <Select value={formData.company_id} onValueChange={(v) => handleInputChange('company_id', v)} disabled>
                    <SelectTrigger className="h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-800 opacity-70 cursor-not-allowed">
                      <SelectValue placeholder="Select Company" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {user?.companies.map(c => <SelectItem key={c.uuid} value={c.uuid}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <ErrorMessage field="company_id" />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">Product Title</Label>
                  <Input
                    placeholder="Ex: Industrial Compressor X100"
                    className={cn(
                      "h-12 rounded-2xl border-slate-200 dark:border-slate-800 shadow-sm focus:ring-primary/20",
                      errors.title && "border-destructive focus:ring-destructive/20"
                    )}
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                  />
                  <ErrorMessage field="title" />
                </div>
              </div>
            </div>

            {/* Section: Classification */}
            <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-[0.2em] px-1">
                <Layers className="h-3 w-3" /> Classification & Units
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">Item Type</Label>
                  <Select value={formData.item_type_id} onValueChange={(v) => handleInputChange('item_type_id', v)}>
                    <SelectTrigger className={cn(
                      "h-12 rounded-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm",
                      errors.item_type_id && "border-destructive"
                    )}>
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {types?.map((t: any) => <SelectItem key={t.uuid} value={t.uuid}>{t.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <ErrorMessage field="item_type_id" />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">Item Group</Label>
                  <Select value={formData.item_group_id} onValueChange={(v) => handleInputChange('item_group_id', v)}>
                    <SelectTrigger className={cn(
                      "h-12 rounded-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm",
                      errors.item_group_id && "border-destructive"
                    )}>
                      <SelectValue placeholder="Select Group" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {groups?.map((g: any) => <SelectItem key={g.uuid} value={g.uuid}>{g.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <ErrorMessage field="item_group_id" />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">Item Unit</Label>
                  <Select value={formData.item_unit_id} onValueChange={(v) => handleInputChange('item_unit_id', v)}>
                    <SelectTrigger className={cn(
                      "h-12 rounded-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm",
                      errors.item_unit_id && "border-destructive"
                    )}>
                      <SelectValue placeholder="Select Unit" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {units?.map((u: any) => <SelectItem key={u.uuid} value={u.uuid}>{u.name} ({u.symbol || u.code})</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <ErrorMessage field="item_unit_id" />
                </div>
              </div>
            </div>

            {/* Section: Accounting */}
            <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-[0.2em] px-1">
                <Building2 className="h-3 w-3" /> Accounting Settings
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">Account Group</Label>
                <Select value={formData.item_account_id} onValueChange={(v) => handleInputChange('item_account_id', v)}>
                  <SelectTrigger className={cn(
                    "h-12 rounded-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm",
                    errors.item_account_id && "border-destructive"
                  )}>
                    <SelectValue placeholder="Select Account" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {accounts?.map((a: any) => (
                      <SelectItem key={a.uuid} value={a.uuid} textValue={`${a.code} - ${a.name}`}>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary min-w-[60px]">{a.code}</span>
                          <span className="text-slate-300">|</span>
                          <span className="truncate">{a.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <ErrorMessage field="item_account_id" />
              </div>
            </div>

            {/* Status Switch */}
            <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  formData.is_active ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "bg-slate-300"
                )} />
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">Active Status</p>
                  <p className="text-[10px] text-slate-500 font-medium italic">Status aktif untuk ketersediaan barang.</p>
                </div>
              </div>
              <Switch checked={formData.is_active} onCheckedChange={(v) => handleInputChange('is_active', v)} />
            </div>
          </div>

          {/* Fixed Footer */}
          <DialogFooter className="p-6 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 shrink-0 flex flex-col sm:flex-row gap-3">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-2xl h-12 px-6 font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="rounded-2xl h-12 px-10 font-bold shadow-xl shadow-primary/20 flex-1 bg-primary">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {item ? 'Save Changes' : 'Create Product'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
