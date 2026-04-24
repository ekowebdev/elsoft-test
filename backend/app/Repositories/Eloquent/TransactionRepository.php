<?php

namespace App\Repositories\Eloquent;

use App\Models\Transaction;
use App\Repositories\Interfaces\TransactionRepositoryInterface;
use Illuminate\Support\Facades\DB;

class TransactionRepository implements TransactionRepositoryInterface
{
    public function all(int $perPage = 15, ?string $search = null)
    {
        return Transaction::query()
            ->when($search, function ($query) use ($search) {
                $query->where('transaction_code', 'like', "%{$search}%")
                      ->orWhere('note', 'like', "%{$search}%");
            })
            ->with(['account', 'company', 'items.item', 'items.unit'])
            ->latest()
            ->paginate($perPage);
    }

    public function findByUuid(string $uuid)
    {
        return Transaction::with(['account', 'items.item', 'items.unit'])->where('uuid', $uuid)->firstOrFail();
    }

    public function create(array $data): Transaction
    {
        return Transaction::create($data);
    }

    public function storeWithItems(array $data, array $items)
    {
        return DB::transaction(function () use ($data, $items) {
            $transaction = Transaction::create([
                'account_id'       => $data['account_id'],
                'status'           => $data['status'],
                'transaction_code' => $data['transaction_code'] ?? null,
                'transaction_date' => $data['transaction_date'],
                'note'             => $data['note'] ?? null,
            ]);

            if (!empty($items)) {
                foreach ($items as $item) {
                    $transaction->items()->create([
                        'item_id'  => $item['item_id'],
                        'unit_id'  => $item['unit_id'],
                        'quantity' => $item['quantity'],
                        'note'     => $item['note'] ?? null,
                    ]);
                }
            }

            return $transaction->load('items');
        });
    }

    public function updateWithItems(string $uuid, array $data, array $items)
    {
        return DB::transaction(function () use ($uuid, $data, $items) {
            $transaction = $this->findByUuid($uuid);
            
            $transaction->update([
                'account_id'       => $data['account_id'] ?? $transaction->account_id,
                'status'           => $data['status'] ?? $transaction->status,
                'transaction_code' => $data['transaction_code'] ?? $transaction->transaction_code,
                'transaction_date' => $data['transaction_date'] ?? $transaction->transaction_date,
                'note'             => $data['note'] ?? $transaction->note,
            ]);

            if (isset($items)) {
                $transaction->items()->delete();
                foreach ($items as $item) {
                    $transaction->items()->create([
                        'item_id'  => $item['item_id'],
                        'unit_id'  => $item['unit_id'],
                        'quantity' => $item['quantity'],
                        'note'     => $item['note'] ?? null,
                    ]);
                }
            }

            return $transaction->load('items');
        });
    }

    public function update(string $uuid, array $data): ?Transaction
    {
        $transaction = $this->findByUuid($uuid);
        $transaction->update($data);
        return $transaction;
    }

    public function delete(string $uuid): bool
    {
        $transaction = $this->findByUuid($uuid);
        return (bool) $transaction->delete();
    }
}
