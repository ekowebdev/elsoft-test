import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Package,
  ArrowUpDown,
  CheckCircle2,
  Building2,
  X,
  SearchX
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ItemDialog } from '@/components/items/ItemDialog';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const ItemsPage = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: itemsData, isLoading } = useQuery({
    queryKey: ['items', page, search],
    queryFn: async () => {
      const response = await api.get('/items', {
        params: {
          page,
          per_page: 10,
          search: search || undefined
        }
      });
      return response.data;
    },
    placeholderData: (previousData) => previousData,
  });

  const deleteMutation = useMutation({
    mutationFn: (uuid: string) => api.delete(`/items/${uuid}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-items'] });
      setSuccessMessage('Item has been successfully deleted.');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const handleDeleteConfirm = () => {
    if (itemToDelete) {
      deleteMutation.mutate(itemToDelete);
      setItemToDelete(null);
      setDeleteDialogOpen(false);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleSuccess = (message: string) => {
    setSuccessMessage(message);
    queryClient.invalidateQueries({ queryKey: ['items'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-items'] });
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleClearSearch = () => {
    setSearch('');
    setPage(1);
  };

  const totalPages = itemsData?.meta?.last_page || 1;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Inventory Management</h1>
          <p className="text-slate-500 mt-1 font-medium">Manage and track your products across all warehouses.</p>
        </div>
        <Button
          onClick={handleAdd}
          className="bg-primary hover:bg-primary/90 text-white font-bold h-11 md:h-12 px-6 md:px-8 rounded-xl md:rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95 flex items-center gap-2"
        >
          <Plus className="h-5 w-5" /> Add New Item
        </Button>
      </div>

      {successMessage && (
        <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400 rounded-2xl animate-in slide-in-from-top-2">
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle className="font-bold">Success</AlertTitle>
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      )}

      <Card className="border-0 shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800">
        <CardHeader className="p-6 md:p-8 border-b border-slate-50 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg hidden sm:block">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg md:text-xl font-bold">Product Catalog</CardTitle>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Total: {itemsData?.meta?.total || 0} Items</p>
              </div>
            </div>
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search code or title..."
                className="pl-10 pr-10 h-11 bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 focus:ring-primary/20 rounded-xl"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
              {search && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
            <Table className="min-w-[1000px]">
              <TableHeader className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <TableRow>
                  <TableHead className="px-4 md:px-6 py-4 font-bold text-slate-700 dark:text-slate-300 text-xs md:text-sm">NAME</TableHead>
                  <TableHead className="py-4 font-bold text-slate-700 dark:text-slate-300 text-xs md:text-sm">COMPANY</TableHead>
                  <TableHead className="py-4 font-bold text-slate-700 dark:text-slate-300 text-xs md:text-sm">CODE</TableHead>
                  <TableHead className="py-4 font-bold text-slate-700 dark:text-slate-300 text-xs md:text-sm">GROUP</TableHead>
                  <TableHead className="text-right font-bold text-slate-700 dark:text-slate-300 py-4 px-4 md:px-6 text-xs md:text-sm">
                    <div className="flex items-center justify-end gap-1">
                      BALANCE <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead className="font-bold text-slate-700 dark:text-slate-300 py-4 text-xs md:text-sm">STATUS</TableHead>
                  <TableHead className="w-[80px] py-4"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell className="px-4 md:px-6 py-4"><Skeleton className="h-5 w-48" /></TableCell>
                      <TableCell className="py-4"><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell className="py-4"><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                      <TableCell className="py-4"><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell className="px-4 md:px-6 py-4"><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                      <TableCell className="py-4"><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                      <TableCell className="py-4 px-4 md:px-6"><Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                    </TableRow>
                  ))
                ) : itemsData?.data?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-96 text-center">
                      <div className="flex flex-col items-center justify-center space-y-6 animate-in fade-in zoom-in duration-500">
                        <div className="relative">
                          <div className="absolute inset-0 bg-primary/10 rounded-full blur-2xl animate-pulse" />
                          <div className="relative p-6 bg-slate-50 dark:bg-slate-900 rounded-full border border-slate-100 dark:border-slate-800 shadow-inner">
                            {search ? (
                              <SearchX className="h-14 w-14 text-slate-300 dark:text-slate-700" />
                            ) : (
                              <Package className="h-14 w-14 text-slate-300 dark:text-slate-700" />
                            )}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-xl font-bold text-slate-900 dark:text-white">
                            {search ? 'No matches found' : 'Product catalog is empty'}
                          </p>
                          <p className="text-sm text-slate-500 font-medium max-w-[280px] mx-auto">
                            {search
                              ? `We couldn't find any product matching "${search}".`
                              : 'Your inventory list is currently empty. Start by adding a new product!'}
                          </p>
                        </div>
                        {search && (
                          <Button variant="outline" size="sm" onClick={handleClearSearch} className="rounded-xl px-6 h-10 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
                            Clear Search
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  itemsData?.data?.map((item: any) => (
                    <TableRow key={item.uuid} className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-all border-b border-slate-50 dark:border-slate-800">
                      <TableCell className="px-4 md:px-6 py-4">
                        <span className="font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors text-sm md:text-base">{item.title}</span>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center text-slate-600 dark:text-slate-400">
                          <Building2 className="h-3.5 w-3.5 mr-2 opacity-50" />
                          <span className="text-sm truncate max-w-[150px]">{item.company_name || '-'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="font-mono text-[10px] md:text-[11px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {item.code}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className="bg-white dark:bg-slate-950 font-medium border-slate-200 dark:border-slate-700 text-[10px]">
                          {item.item_group?.name || 'Uncategorized'}
                        </Badge>
                      </TableCell>
                      <TableCell className={cn(
                        "text-right font-bold py-4 px-4 md:px-6 text-sm md:text-base",
                        parseFloat(item.balance) <= 0 ? "text-destructive" : "text-slate-900 dark:text-white"
                      )}>
                        <div className="flex flex-col items-end">
                          <span>{Number(item.balance).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{item.item_unit?.code || 'UNIT'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge className={cn(
                          "font-bold text-[10px] px-2 py-0.5 rounded-full",
                          item.is_active ? "bg-emerald-100 text-emerald-600 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"
                        )} variant="outline">
                          {item.is_active ? 'ACTIVE' : 'INACTIVE'}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 px-4 md:px-6 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 md:h-10 md:w-10 p-0 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                              <MoreHorizontal className="h-4 w-4 md:h-5 md:w-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 p-2">
                            <DropdownMenuLabel className="text-xs font-bold text-slate-400 px-2 py-1.5">OPTIONS</DropdownMenuLabel>
                            <DropdownMenuItem
                              className="cursor-pointer rounded-md focus:bg-primary/10 focus:text-primary"
                              onClick={() => handleEdit(item)}
                            >
                              <Pencil className="mr-2 h-4 w-4" /> Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive cursor-pointer rounded-md focus:bg-destructive/10 focus:text-destructive"
                              onClick={() => {
                                setItemToDelete(item.uuid);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete Item
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <div className="bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 p-4 md:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs md:text-sm text-slate-500 font-medium">
            Showing <span className="text-slate-900 dark:text-white font-bold">{itemsData?.data?.length || 0}</span> items on page <span className="text-slate-900 dark:text-white font-bold">{page}</span> of <span className="text-slate-900 dark:text-white font-bold">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="rounded-xl h-9 md:h-10 px-3 md:px-4 border-slate-200 dark:border-slate-800 shadow-sm transition-all"
            >
              <ChevronLeft className="h-4 w-4 mr-1 md:mr-2" /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page === totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              className="rounded-xl h-9 md:h-10 px-3 md:px-4 border-slate-200 dark:border-slate-800 shadow-sm transition-all"
            >
              Next <ChevronRight className="h-4 w-4 ml-1 md:ml-2" />
            </Button>
          </div>
        </div>
      </Card>

      <ItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        item={editingItem}
        onSuccess={handleSuccess}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="rounded-3xl border-0 shadow-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">Delete Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this item? This action cannot be undone and will remove the item from all records.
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

export default ItemsPage;
