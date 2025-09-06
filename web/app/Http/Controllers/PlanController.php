<?php

namespace App\Http\Controllers;

use App\Models\AppSubscription;
use App\Models\Charge;
use App\Models\Order;
use App\Models\Plan;
use App\Models\Session;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;


class PlanController extends Controller
{

    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }


    public function plans(Request $request)
    {
        $session = $this->helper->getShop($request);
        $app_subscription = AppSubscription::where('session_id', $session->id)->first();
        $plans = Plan::orderBy('priority', 'asc')->get();

        $charge = null;


        unset($session['password']);
        unset($session['email']);
        unset($session['name']);
        unset($session['contact_email']);

        $data = [
            'charge' => $charge,
            'plans' => $plans,
            'user' => $session,
            'app_subscription' => $app_subscription,
        ];

        return response()->json($data);
    }

    public function CheckCharge(Request $request)
    {
        $shop = Session::where('shop', $request['shop'])->first();
        return redirect("https://admin.shopify.com/store/" . explode('.myshopify.com', $shop->shop)[0] . "/apps/".env('SHOPIFY_APP_HANDLE')."/");
    }

}
