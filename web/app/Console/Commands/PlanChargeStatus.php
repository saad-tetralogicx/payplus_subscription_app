<?php

namespace App\Console\Commands;


use App\Http\Controllers\HelperController;

use App\Http\Controllers\PlanController;
use App\Http\Controllers\WidgetController;
use App\Models\Charge;
use App\Models\Plan;
use App\Models\Session;
use Illuminate\Console\Command;
use Shopify\Clients\Graphql;

class PlanChargeStatus extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'PlanChargeStatus:cron';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Create a new command instance.
     *
     * @return void
     */
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     *
     * @return int
     */
    public function handle()
    {

        Session::where('shop','!=','demo-all-in-one-commerce.myshopify.com')
            ->whereNotNull('access_token')
            ->where('access_token','!=','')
            ->orderBy('id')->chunk(50, function ($users) {
                $plan_controller = new PlanController();
                foreach ($users as $user) {
                    if (isset($user)) {

                        try {
                        }catch (\Exception $exception){

                        }
                    }else{
                        $user->plan_id = null;
                        $user->save();
                    }
                    $widget_controller = new WidgetController();
                    $widget_controller->createUpdateShopWidgetStatuses($user);

                }
            });

        return 0;
    }

}
