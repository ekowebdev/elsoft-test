<?php
 
namespace App\Services;
 
use App\Models\Account;
use App\Models\Company;
use App\Models\Item;
use App\Models\ItemUnit;
use App\Repositories\Interfaces\TransactionRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class TransactionService
{
    protected $transactionRepository;

    public function __construct(TransactionRepositoryInterface $transactionRepository)
    {
        $this->transactionRepository = $transactionRepository;
    }

    public function getAllTransactions(int $perPage = 15, ?string $search = null)
    {
        return $this->transactionRepository->all($perPage, $search);
    }

    public function getTransactionByUuid(string $uuid)
    {
        return $this->transactionRepository->findByUuid($uuid);
    }

    public function createTransaction(array $data)
    {
        try {
            return DB::transaction(function () use ($data) {
                $items = $data['items'] ?? [];
                unset($data['items']);
                
                $data = $this->resolveUuids($data);
                $items = $this->resolveItemUuids($items);
    
                $itemIds = array_column($items, 'item_id');
                $lockedItems = Item::whereIn('id', $itemIds)->lockForUpdate()->get()->keyBy('id');
    
                if ($data['status'] === 'out') {
                    foreach ($items as $itemData) {
                        $item = $lockedItems->get($itemData['item_id']);
                        if (!$item || $item->balance < $itemData['quantity']) {
                            throw \Illuminate\Validation\ValidationException::withMessages([
                                'items' => ["Insufficient stock for item: " . ($item ? $item->title : 'Unknown') . ". Current available: " . ($item ? $item->balance : 0) . "."]
                            ]);
                        }
                    }
                }
                
                return $this->transactionRepository->storeWithItems($data, $items);
            });
        } catch (\Exception $e) {
            if (!($e instanceof \Illuminate\Validation\ValidationException)) {
                Log::error("Transaction Creation Failed: " . $e->getMessage(), [
                    'data' => $data,
                    'trace' => $e->getTraceAsString()
                ]);
            }
            throw $e;
        }
    }

    public function updateTransaction(string $uuid, array $data)
    {
        try {
            return DB::transaction(function () use ($uuid, $data) {
                $items = $data['items'] ?? null;
                unset($data['items']);
                
                $data = $this->resolveUuids($data);
                if ($items !== null) {
                    $items = $this->resolveItemUuids($items);
                }
    
                $transaction = $this->transactionRepository->findByUuid($uuid);
                $status = $data['status'] ?? $transaction->status;
    
                if ($items !== null) {
                    $itemIds = array_column($items, 'item_id');
                    $existingItemIds = $transaction->items()->pluck('item_id')->toArray();
                    $allIdsToLock = array_unique(array_merge($itemIds, $existingItemIds));
                    $lockedItems = Item::whereIn('id', $allIdsToLock)->lockForUpdate()->get()->keyBy('id');
    
                    if ($status === 'out') {
                        foreach ($items as $itemData) {
                            $item = $lockedItems->get($itemData['item_id']);
                            
                            $oldItem = $transaction->items()->where('item_id', $itemData['item_id'])->first();
                            $oldQty = $oldItem ? $oldItem->quantity : 0;
                            
                            $balanceReversed = $transaction->status === 'in' 
                                ? ($item ? $item->balance : 0) - $oldQty 
                                : ($item ? $item->balance : 0) + $oldQty;
    
                            if ($balanceReversed < $itemData['quantity']) {
                                throw \Illuminate\Validation\ValidationException::withMessages([
                                    'items' => ["Insufficient stock for item: " . ($item ? $item->title : 'Unknown') . " after adjustment. Maximum allowed: {$balanceReversed}."]
                                ]);
                            }
                        }
                    }
                }
                
                return $this->transactionRepository->updateWithItems($uuid, $data, $items ?? []);
            });
        } catch (\Exception $e) {
            if (!($e instanceof \Illuminate\Validation\ValidationException)) {
                Log::error("Transaction Update Failed: " . $e->getMessage(), [
                    'uuid' => $uuid,
                    'data' => $data,
                    'trace' => $e->getTraceAsString()
                ]);
            }
            throw $e;
        }
    }

    public function deleteTransaction(string $uuid)
    {
        return $this->transactionRepository->delete($uuid);
    }

    protected function resolveUuids(array $data): array
    {
        if (!empty($data['company_id'])) {
            $data['company_id'] = Company::where('uuid', $data['company_id'])->value('id');
        }

        if (!empty($data['account_id'])) {
            $data['account_id'] = Account::where('uuid', $data['account_id'])->value('id');
        }

        return $data;
    }

    protected function resolveItemUuids(array $items): array
    {
        return array_map(function ($item) {
            if (isset($item['item_id'])) {
                $item['item_id'] = Item::where('uuid', $item['item_id'])->value('id');
            }
            if (isset($item['unit_id'])) {
                $item['unit_id'] = ItemUnit::where('uuid', $item['unit_id'])->value('id');
            }
            return $item;
        }, $items);
    }
}
