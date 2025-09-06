<?php

namespace App\Http\Controllers;

use App\Models\SubscriptionInventorySetting;
use Illuminate\Http\Request;

class SubscriptionInventoryController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function get_inventory_setting(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        $inventory_setting = SubscriptionInventorySetting::where('session_id', $session->id)->first();

        return response()->json([
            'inventory_setting' => $inventory_setting
        ]);
    }

    public function save_inventory_setting(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        try {
            $inventory_setting = SubscriptionInventorySetting::where('session_id', $session->id)->first();
            if ($inventory_setting == null) {
                $inventory_setting = new SubscriptionInventorySetting();
            }
            $inventory_setting->session_id = $session->id;
            $inventory_setting->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $inventory_setting->save();

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully saved!',
                'inventory_setting' => $inventory_setting
            ]);
        } catch (\Exception $exception) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $exception->getMessage()
            ]);
        }
    }
}
