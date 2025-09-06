<?php

namespace App\Http\Controllers;

use App\Models\GeneralSubscriptionTranslation;
use App\Models\LanguageSubscriptionTranslation;
use App\Models\Session;
use App\Models\SubscriptionTranslation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SubscriptionTranslationController extends Controller
{
    public $helper;
    public $shopify_function_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
    }

    public function subscription_translation(Request $request)
    {

        $session = $this->helper->getShop($request);
        $subscription_translation = SubscriptionTranslation::where('session_id', $session->id)->first();
        $language_subscription_translation = null;
        $general_subscription_translation = null;
        if (isset($request->language_code)) {
            $language_subscription_translation = LanguageSubscriptionTranslation::where('session_id', $session->id)
                ->where('language_code', $request->language_code)->first();
        }
        if ($language_subscription_translation == null || $subscription_translation == null) {
            $general_subscription_translation = GeneralSubscriptionTranslation::first();
        }

        $data = [
            'subscription_translation' => $subscription_translation,
            'language_subscription_translation' => $language_subscription_translation,
            'general_subscription_translation' => $general_subscription_translation,
        ];
        return response()->json($data);
    }

    public function subscription_translation_save(Request $request)
    {


        try {
            $session = $this->helper->getShop($request);
            $subscription_translation = SubscriptionTranslation::where('session_id', $session->id)->first();
            if ($subscription_translation == null) {
                $subscription_translation = new SubscriptionTranslation();
            }

            $subscription_translation->session_id = $session->id;
            $subscription_translation->customer_portal_themes = isset($request->customer_portal_themes) && !empty($request->customer_portal_themes) ? json_encode($request->customer_portal_themes) : null;

            $subscription_translation->quick_action = isset($request->quick_action) && !empty($request->quick_action) ? json_encode($request->quick_action) : null;

            $subscription_translation->save();

            if (isset($request->language_code)) {
                $language_translation = LanguageSubscriptionTranslation::where('session_id', $session->id)
                    ->where('language_code', $request->language_code)
                    ->where('subscription_translation_id', $subscription_translation->id)
                    ->first();
                if ($language_translation == null) {
                    $language_translation = new LanguageSubscriptionTranslation();
                }
                $language_translation->session_id = $session->id;
                $language_translation->subscription_translation_id = $subscription_translation->id;
                $language_translation->language_code = $request->language_code;
                $language_translation->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
                $language_translation->save();
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully Saved!'
            ]);

        } catch (\Exception $e) {

            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage()
            ]);
        }
    }

}
