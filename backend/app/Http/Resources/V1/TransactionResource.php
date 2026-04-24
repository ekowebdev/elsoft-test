<?php

namespace App\Http\Resources\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'uuid'             => $this->uuid,
            'transaction_code' => $this->transaction_code,
            'transaction_date' => $this->transaction_date,
            'status'           => $this->status,
            'note'             => $this->note,
            
            'account_id'       => $this->account?->uuid,
            'company_uuid'     => $this->company?->uuid,
 
            'account'          => new AccountResource($this->whenLoaded('account')),
            'items'            => TransactionItemResource::collection($this->whenLoaded('items')),
        ];
    }
}
