<?php

namespace App\Http\Resources\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionItemResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'uuid'     => $this->uuid,
            'item'     => new ItemResource($this->whenLoaded('item')),
            'unit'     => new ItemUnitResource($this->whenLoaded('unit')),
            'quantity' => $this->quantity,
            'note'     => $this->note,
        ];
    }
}
