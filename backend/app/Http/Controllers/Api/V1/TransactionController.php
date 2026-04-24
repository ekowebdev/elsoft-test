<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transaction\StoreTransactionRequest;
use App\Http\Requests\Transaction\UpdateTransactionRequest;
use App\Http\Resources\V1\TransactionResource;
use App\Services\TransactionService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    use ApiResponseTrait;

    protected $transactionService;

    public function __construct(TransactionService $transactionService)
    {
        $this->transactionService = $transactionService;
    }

    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 15);
        $search = $request->input('search');
        $transactions = $this->transactionService->getAllTransactions($perPage, $search);
        return $this->paginationResponse(TransactionResource::collection($transactions), 'Daftar transaksi berhasil diambil.');
    }

    public function show($uuid)
    {
        $transaction = $this->transactionService->getTransactionByUuid($uuid);
        return $this->successResponse(new TransactionResource($transaction->load(['account', 'items.item', 'items.unit'])), 'Detail transaksi berhasil diambil.');
    }

    public function store(StoreTransactionRequest $request)
    {
        $transaction = $this->transactionService->createTransaction($request->validated());
        return $this->successResponse(new TransactionResource($transaction), 'Transaksi berhasil disimpan.', 201);
    }

    public function update(UpdateTransactionRequest $request, $uuid)
    {
        $transaction = $this->transactionService->updateTransaction($uuid, $request->validated());
        return $this->successResponse(new TransactionResource($transaction), 'Transaksi berhasil diperbarui.');
    }

    public function destroy($uuid)
    {
        $this->transactionService->deleteTransaction($uuid);
        return $this->successResponse(null, 'Transaksi berhasil dihapus.');
    }
}
