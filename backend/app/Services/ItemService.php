<?php

namespace App\Services;

use App\Models\Item;
use App\Models\Company;
use App\Models\ItemGroup;
use App\Models\ItemType;
use App\Models\ItemUnit;
use App\Models\Account;
use App\Repositories\Interfaces\ItemRepositoryInterface;

class ItemService
{
    protected $itemRepository;

    public function __construct(ItemRepositoryInterface $itemRepository)
    {
        $this->itemRepository = $itemRepository;
    }

    public function getAllItems(int $perPage = 15, ?string $search = null)
    {
        return $this->itemRepository->all($perPage, $search);
    }

    public function getItemByUuid(string $uuid): ?Item
    {
        return $this->itemRepository->findByUuid($uuid);
    }

    public function createItem(array $data): Item
    {
        $data = $this->resolveUuids($data);
        return $this->itemRepository->create($data);
    }

    public function updateItem(string $uuid, array $data): ?Item
    {
        $data = $this->resolveUuids($data);
        return $this->itemRepository->update($uuid, $data);
    }

    public function deleteItem(string $uuid): bool
    {
        return $this->itemRepository->delete($uuid);
    }

    protected function resolveUuids(array $data): array
    {
        if (isset($data['company_id'])) {
            $data['company_id'] = Company::where('uuid', $data['company_id'])->value('id');
        }

        if (isset($data['item_group_id'])) {
            $data['item_group_id'] = ItemGroup::where('uuid', $data['item_group_id'])->value('id');
        }

        if (isset($data['item_type_id'])) {
            $data['item_type_id'] = ItemType::where('uuid', $data['item_type_id'])->value('id');
        }

        if (isset($data['item_unit_id'])) {
            $data['item_unit_id'] = ItemUnit::where('uuid', $data['item_unit_id'])->value('id');
        }

        if (isset($data['item_account_id'])) {
            $data['item_account_id'] = Account::where('uuid', $data['item_account_id'])->value('id');
        }

        return $data;
    }
}
