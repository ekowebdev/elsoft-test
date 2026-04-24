<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\TransactionItem;
use App\Observers\TransactionItemObserver;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        \Laravel\Passport\Passport::enablePasswordGrant();
        \Laravel\Passport\Passport::tokensExpireIn(now()->addDays(15));
        \Laravel\Passport\Passport::refreshTokensExpireIn(now()->addDays(30));
        \Laravel\Passport\Passport::personalAccessTokensExpireIn(now()->addMonths(6));

        TransactionItem::observe(TransactionItemObserver::class);
    }
}
