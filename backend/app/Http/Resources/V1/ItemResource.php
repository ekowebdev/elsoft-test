<?php

namespace App\Http\Resources\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItemResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'uuid' => $this->uuid,
            'code' => $this->code,
            'title' => $this->title,
            'balance' => (float) $this->balance,
            'is_active' => (bool) $this->is_active,
            
            'item_group_id' => $this->itemGroup?->uuid,
            'item_type_id' => $this->itemType?->uuid,
            'item_unit_id' => $this->itemUnit?->uuid,
            'item_account_id' => $this->itemAccount?->uuid,
            'company_uuid' => $this->company?->uuid,
 
            'item_group' => new ItemGroupResource($this->whenLoaded('itemGroup')),
            'item_type' => new ItemTypeResource($this->whenLoaded('itemType')),
            'item_unit' => new ItemUnitResource($this->whenLoaded('itemUnit')),
            'item_account' => new AccountResource($this->whenLoaded('itemAccount')),
            'company_name' => $this->whenLoaded('company', fn() => $this->company->name),
        ];
    }
}
