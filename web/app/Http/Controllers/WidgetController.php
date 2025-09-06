<?php

namespace App\Http\Controllers;

use App\Models\AppSubscription;
use App\Models\Country;
use App\Models\PrivacyData;
use App\Models\Province;
use App\Models\Service;
use App\Models\Session;
use App\Models\SessionService;
use App\Models\SessionWidget;
use App\Models\Widget;
use Illuminate\Http\Request;
use Shopify\Clients\Rest;

class WidgetController extends Controller
{
    public $helper;
    public $trans_contr;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->trans_contr = new TranslationController();
    }

    public function index(Request $request)
    {

        $session = $this->helper->getShop($request);

        $app_subscription = AppSubscription::where('session_id', $session->id)->first();
        $scope_data = PrivacyData::where('session_id', $session->id)->first();
        if ($scope_data == null) {
            $this->trans_contr->sync_scopes($session);
        }

        $all_widgets = Widget::select(['id', 'name', 'description', 'widget_category', 'widget_type'])->newQuery();
        if (isset($request->search) && $request->search != '') {
            $all_widgets->where('name', 'like', '%' . $request->search . '%');
        }
        $all_widgets = $all_widgets->orderBy('sort', 'asc')->get();

        $shop_widgets = null;
        if ($session->session_widgets()->count() > 0) {
            $shop_widgets = $session->session_widgets()->with('widget:id,name,description,widget_type,sort')
                ->select('id', 'session_id', 'widget_id', 'status')
                ->get();
        }

        $billing_url = null;
        
        unset($session['access_token']);
        $data = [
            'status' => 'success',
            'session' => $session,
            'shop_widgets' => $shop_widgets,
            'all_widgets' => $all_widgets,
            'billing_url' => $billing_url,
            'app_subscription' => $app_subscription,
        ];

        return response()->json($data);

    }

    public function shop_widgets(Request $request)
    {

        $session = $this->helper->getShop($request);
        $shop_widgets = [];
        if ($session->session_widgets()->count() > 0) {
            $shop_widgets = $session->session_widgets()->with('widget:id,name,description,widget_type,sort')
                ->select('id', 'session_id', 'widget_id', 'status', 'created_at')
                ->orderBy('sort', 'asc')->get();
        }

        $data = [
            'shop_widgets' => $shop_widgets,
        ];

        return response()->json($data);

    }

    public function active_widget(Request $request, $shop_widget_id)
    {

        if (isset($session)) {
            $shop_widget = SessionWidget::where('session_id', $session->id)->find($shop_widget_id);
            if (isset($shop_widget)) {
                $shop_widget->status = $request->status;
                $shop_widget->save();

                $this->createUpdateShopWidgetStatuses($session);

                return response()->json([
                    'status' => 'success',
                    'message' => $shop_widget->status == 1 ? 'Enabled!' : "Disabled!"
                ]);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => 'No shop widget found!'
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'No request shop found!'
            ]);
        }
    }

    public function shop_widget_statuses_api(Request $request)
    {
        $session = Session::where('shop', $request->shop)->first();

        if (isset($session)) {

            $session_widgets = $session->session_widgets;
            $provinces = Province::select(['code', 'name'])->get();
            $countries = Country::select(['code', 'name', 'phonecode'])->get();
            $app_subscription = AppSubscription::where('session_id', $session->id)->first();
            $free_plan_is_active = false;
            if(isset($app_subscription) && isset($app_subscription->subscription)){
                $subcription = json_decode($app_subscription->subscription);
                if(!empty($subcription) && isset($subcription->total)){
                    if($subcription->total == 0){
                        $free_plan_is_active = true;
                    }
                }
            }
            unset($session['access_token']);
            $meta_data = [
                'session_widgets' => $session_widgets,
                'session' => $session,
                'plan_status' => $session->plan_id,
                'free_plan_is_active' => $free_plan_is_active,
                'shopifyPlus' => $session->shopifyPlus,
                'partnerDevelopment' => $session->partnerDevelopment,
                'countries' => $countries,
                'provinces' => $provinces,
            ];

            return response()->json([
                'status' => 'success',
                'shop_widgets' => $meta_data,
            ]);

        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'This domain store is not found!'
            ]);
        }
    }

    public function createUpdateShopWidgetStatuses($session)
    {
        if (isset($session)) {
            $session_widgets = $session->session_widgets;
            $provinces = Province::select(['code', 'name'])->get();
            $countries = Country::select(['code', 'name', 'phonecode'])->get();
            $meta_data = [
                'countries' => $countries,
                'provinces' => $provinces,
                'session_widgets' => $session_widgets,
                'session' => $session,
                'plan_status' => $session->plan_id,
                'shopifyPlus' => $session->shopifyPlus,
                'partnerDevelopment' => $session->partnerDevelopment,
            ];


            if(isset($session->shopify_shop_id)){

                $Query = <<<QUERY
mutation CreateAppDataMetafield(\$metafieldsSetInput: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: \$metafieldsSetInput) {
    metafields {
      id
      namespace
      key
      value
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

                $variable = [
                    "metafieldsSetInput" => [
                        [
                            "namespace" => "recurlo_app",
                            "key" => "shop_widgets",
                            "type" => "json_string",
                            "value" => json_encode($meta_data),
                            "ownerId" => 'gid://shopify/Shop/'.$session->shopify_shop_id
                        ]
                    ]
                ];

                $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($Query, $variable);

                if ($res['errors'] == false) {
                    $res = json_decode(json_encode($res['body']['data']['metafieldsSet']), false);
                    if (isset($res->userErrors) && !empty($res->userErrors)) {
                        return [
                            'status' => 'error',
                            'message' => $res->userErrors[0]->message
                        ];
                    } else {
                        return [
                            'status' => 'success',
                            'message' => "Data saved successfully!",
                            '$res' => $res
                        ];
                    }
                } else {
                    return [
                        'status' => 'error',
                        'message' => "Error in metafield!"
                    ];
                }
            }
        }
    }


    public function enable_widget(Request $request, $widget_id)
    {

        $service_controller = new ServicesController();
        if (isset($session)) {
            $widget = Widget::find($widget_id);
            $shop_widget = SessionWidget::where('session_id', $session->id)->where('widget_id', $widget_id)->first();
            if ($shop_widget == null) {
                $shop_widget = new SessionWidget();
                $shop_widget->session_id = $session->id;
                $shop_widget->widget_id = $widget_id;
                $shop_widget->status = 1;
                $shop_widget->sort = $widget->sort;
                $shop_widget->save();

                if ($widget->widget_type == "warranty and insurance options") {
                    $service_controller->createSessionServices($session);
                }

                $this->createUpdateShopWidgetStatuses($session);

                return response()->json([
                    'status' => 'success',
                    'message' => 'Widget successfully enabled!'
                ]);
            } else {
                return response()->json([
                    'status' => 'success',
                    'message' => 'Widget already enabled!'
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'No request shop found!'
            ]);
        }
    }


}
