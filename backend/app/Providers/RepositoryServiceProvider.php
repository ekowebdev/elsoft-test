<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        $this->app->bind(
            \App\Repositories\Interfaces\ItemRepositoryInterface::class,
            \App\Repositories\Eloquent\ItemRepository::class
        );

        $this->app->bind(
            \App\Repositories\Interfaces\TransactionRepositoryInterface::class,
            \App\Repositories\Eloquent\TransactionRepository::class
        );

        $this->app->bind(
            \App\Repositories\Interfaces\ItemGroupRepositoryInterface::class,
            \App\Repositories\Eloquent\ItemGroupRepository::class
        );

        $this->app->bind(
            \App\Repositories\Interfaces\ItemUnitRepositoryInterface::class,
            \App\Repositories\Eloquent\ItemUnitRepository::class
        );

        $this->app->bind(
            \App\Repositories\Interfaces\AccountRepositoryInterface::class,
            \App\Repositories\Eloquent\AccountRepository::class
        );

        $this->app->bind(
            \App\Repositories\Interfaces\ItemTypeRepositoryInterface::class,
            \App\Repositories\Eloquent\ItemTypeRepository::class
        );
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        //
    }
}
