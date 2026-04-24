<?php

namespace App\Observers;

use App\Models\TransactionItem;

class TransactionItemObserver
{
    /**
     * Handle the TransactionItem "created" event.
     */
    public function created(TransactionItem $item): void
    {
        $this->updateBalance($item);
    }

    /**
     * Handle the TransactionItem "deleted" event.
     */
    public function deleted(TransactionItem $item): void
    {
        $this->updateBalance($item, true);
    }

    /**
     * Update the item balance based on transaction type.
     */
    protected function updateBalance(TransactionItem $item, bool $reverse = false): void
    {
        $product = $item->item;
        $transaction = $item->transaction;

        if (!$product || !$transaction) {
            return;
        }

        $status = $transaction->status;
        $quantity = (float) $item->quantity;

        $shouldAdd = ($status === 'in');
        if ($reverse) {
            $shouldAdd = !$shouldAdd;
        }

        if ($shouldAdd) {
            $product->increment('balance', $quantity);
        } else {
            $product->decrement('balance', $quantity);
        }
    }
}
