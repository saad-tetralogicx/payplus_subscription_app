<?php

namespace App\Jobs;

use App\Http\Controllers\CollectionController;
use App\Http\Controllers\ProductController;
use App\Models\Session;
use App\Product;
use App\User;
use App\Variant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class syncProductRecommendationJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;
    public $timeout = 100000000000;
    /**
     * Create a new job instance.
     *
     * @return void
     */

    public $session_name;
    public function __construct($session_name)
    {
        $this->session_name = $session_name;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        $session_name = $this->session_name;
        $session = Session::where('shop',$session_name)->first();
        $product_controller = new ProductController();
        if(isset($session)){
            $product_controller->auto_generated_products($session);
        }

    }
}
