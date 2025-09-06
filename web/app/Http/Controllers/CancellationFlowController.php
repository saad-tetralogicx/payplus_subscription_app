<?php

namespace App\Http\Controllers;

use App\Models\CancellationFlow;
use App\Models\Session;
use Illuminate\Http\Request;

class CancellationFlowController extends Controller
{
    public $helper;
    public $shopify_function_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
    }

    public function cancellation_flow(Request $request)
    {

        $session = $this->helper->getShop($request);

        $cancellationFlow = CancellationFlow::where('session_id',$session->id)->first();
        if ($cancellationFlow == null) {
            $dashbaordController = new DashboardController();
            $dashbaordController->createCancellationFlow($session);
        }

        $cancellation_flow = CancellationFlow::where('session_id', $session->id)->first();

        $data = [
            'cancellation_flow' => $cancellation_flow
        ];
        return response()->json($data);
    }

    public function save_cancellation_flow(Request $request)
    {

        $session = $this->helper->getShop($request);
        try {
            $cancellation_flow = CancellationFlow::where('session_id', $session->id)->first();
            if ($cancellation_flow == null) {
                $cancellation_flow = new CancellationFlow();
            }
            $cancellation_flow->session_id = $session->id;
            $cancellation_flow->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $cancellation_flow->save();

            $payment_setting_controller = new PaymentSettingController();
            $payment_setting_controller->createUpdateSubscriptionGeneralMetaFields($session);

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully Saved!',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage(),
            ]);
        }
    }

}
