<?php

namespace App\Http\Controllers;

use App\Models\Zone;
use App\Models\Session;
use Illuminate\Http\Request;

class ZoneController extends Controller
{
    public $helper;
    public $shopify_function_controller;
    public $setting_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
        $this->setting_controller = new SettingController();
    }

    public function zones(Request $request)
    {

        $session = $this->helper->getShop($request);
        $zones = Zone::where('session_id', $session->id)->orderBy('sort', 'asc')->get();

        $setup_data = $this->setting_controller->setupSettingData($session, 'Zones');
        $this->setting_controller->setupSettingSave($session, $setup_data);
        $data = [
            'zones' => $zones
        ];
        return response()->json($data);
    }

    public function save_zone(Request $request)
    {

        
        $session = $this->helper->getShop($request);

        $zone = new Zone();
        $zone->session_id = $session->id;
        $zone->zone_name = $request->zone_name;
        $zone->zone_type = $request->zone_type;
        $zone->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
        $zone->advanced_validations = $request->advanced_validations;
        $zone->custom_rules = isset($request->advanced_validations) && $request->advanced_validations == 0 && isset($request->custom_rules) && !empty($request->custom_rules) ? json_encode($request->custom_rules) : null;
        $zone->save();

        $setup_data = $this->setting_controller->setupSettingData($session, 'Zones');
        $this->setting_controller->setupSettingSave($session, $setup_data);

        $data = [
            'status' => 'success',
            'message' => 'Zone save successfully!',
        ];
        return response()->json($data);
    }

    public function edit_zone(Request $request, $id)
    {
        
        $session = $this->helper->getShop($request);
        $zone = Zone::find($id);

        $data = [
            'zone' => $zone,
        ];
        return response()->json($data);
    }

    public function save_edit_zone(Request $request, $id)
    {

        
        $session = $this->helper->getShop($request);

        $zone = Zone::find($id);
        if (isset($zone)) {
            $zone->session_id = $session->id;
            $zone->zone_name = $request->zone_name;
            $zone->zone_type = $request->zone_type;
            $zone->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $zone->advanced_validations = $request->advanced_validations;
            $zone->custom_rules = isset($request->advanced_validations) && $request->advanced_validations == 0 && isset($request->custom_rules) && !empty($request->custom_rules) ? json_encode($request->custom_rules) : null;
            $zone->save();

            $setup_data = $this->setting_controller->setupSettingData($session, 'Zones');
            $this->setting_controller->setupSettingSave($session, $setup_data);

            $data = [
                'status' => 'success',
                'message' => 'Zone save successfully!',
            ];
            return response()->json($data);
        } else {

            $setup_data = $this->setting_controller->setupSettingData($session, 'Zones');
            $this->setting_controller->setupSettingSave($session, $setup_data);

            $data = [
                'status' => 'error',
                'message' => 'Zone not saved!'
            ];
            return response()->json($data);
        }
    }

    public function save_clone_zone(Request $request, $id)
    {

        
        $session = $this->helper->getShop($request);

        $prev_zone = Zone::find($id);
        if (isset($prev_zone)) {
            $zone = new Zone();
            $zone->session_id = $session->id;
            $zone->zone_name = $request->zone_name;
            $zone->zone_type = $prev_zone->zone_type;
            $zone->shopify_zone_id = $prev_zone->shopify_zone_id;
            $zone->data = isset($prev_zone->data) ? $prev_zone->data : null;
            $zone->advanced_validations = $prev_zone->advanced_validations;
            $zone->custom_rules = isset($prev_zone->advanced_validations) && $prev_zone->advanced_validations == 1 && isset($prev_zone->custom_rules) ? $prev_zone->custom_rules : null;

            $zone->save();

            $data = [
                'status' => 'success',
                'message' => 'Zone copy save successfully!',
            ];
            return response()->json($data);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Zone copy not saved!'
            ];
            return response()->json($data);
        }
    }

    public function sorting_save_zone(Request $request)
    {
        if (isset($request->ids) && !empty($request->ids)) {
            foreach ($request->ids as $key => $id) {
                $zone = Zone::find(intval($id));
                $zone->sort = $key;
                $zone->save();
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Zone sort successfully!',
            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'Zone index failed!',
            ]);
        }
    }

    public function delete_zone(Request $request, $id)
    {
        $zone = Zone::find($id);
        
        $session = $this->helper->getShop($request);
        if (isset($zone) && isset($session)) {

            $zone->delete();
            $setup_data = $this->setting_controller->setupSettingData($session, 'Zones');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            return response()->json([
                'status' => 'success',
                'message' => 'Zone delete successfully!',

            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'This zone not found!',
            ]);
        }
    }

    public function import_zones(Request $request){
        
        $session = $this->helper->getShop($request);
        $query = <<<QUERY
query MyQuery {
  deliveryProfiles(first: 10, merchantOwnedOnly: false) {
    nodes {
      name
      id
      profileLocationGroups {
        locationGroupZones(first: 250) {
          nodes {
            zone {
              id
              name
              countries {
                id
                name
                provinces {
                  name
                  code
                }
                code {
                  countryCode
                }
              }
            }
          }
        }
      }
    }
  }
}
QUERY;

        $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query);
        $zone_controller = new ZoneController();
        if($res['errors'] == false){
            $res = json_decode(json_encode($res['body']['data']),false);
            if(isset($res->deliveryProfiles)
                && isset($res->deliveryProfiles->nodes)
                && !empty($res->deliveryProfiles->nodes)
            ){
                foreach ($res->deliveryProfiles->nodes as $deliveryProfile){
                    if(isset($deliveryProfile->profileLocationGroups) && !empty($deliveryProfile->profileLocationGroups)){
                        foreach ($deliveryProfile->profileLocationGroups as $locationGroup){
                            if(isset($locationGroup->locationGroupZones)
                                && isset($locationGroup->locationGroupZones->nodes)
                                && !empty($locationGroup->locationGroupZones->nodes))
                            {
                                foreach ($locationGroup->locationGroupZones->nodes as $locationZone){
                                    if(isset($locationZone) && isset($locationZone->zone)){
                                        $zone = $locationZone->zone;
                                        $zoneId = intval(explode('gid://shopify/DeliveryZone/',$zone->id)[1]);
                                        $db_zone = Zone::where('session_id', $session->id)->where('shopify_zone_id', $zoneId)->first();

                                        $optimizedData = $zone_controller->extractFieldsFromGraphql(json_decode(json_encode($zone),true));

                                        if ($db_zone == null) {
                                            $db_zone = new Zone();
                                        }
                                        $db_zone->session_id = $session->id;
                                        $db_zone->shopify_zone_id = $zoneId;
                                        $db_zone->zone_type = 'shopify';
                                        $db_zone->zone_name = $zone->name;
                                        $db_zone->data = !empty($optimizedData) ? json_encode($optimizedData) : null;
                                        $db_zone->custom_rules = null;
                                        $db_zone->save();
                                    }
                                }
                            }
                        }
                    }
                }
            }

            $setup_data = $this->setting_controller->setupSettingData($session, 'Zones');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            return response()->json([
                'status' => 'success',
                'message' => "Zones imported successfully!"
            ]);
        } else {
            $setup_data = $this->setting_controller->setupSettingData($session, 'Zones');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            return response()->json([
                'status' => 'error',
                'message' => "Error in get zone API."
            ]);
        }
    }

    public function extractFields($data)
    {
        if (isset($data['countries']) && !empty($data['countries'])) {
            return array_map(function ($country) {
                return [
                    'country_name' => $country['name'],
                    'country_code' => $country['code'],
                    'provinces' => array_map(function ($province) {
                        return [
                            'name' => $province['name'],
                            'code' => $province['code']
                        ];
                    }, $country['provinces'])
                ];
            }, $data['countries']);
        }
    }

    public function extractFieldsFromGraphql($data)
    {
        if (isset($data['countries']) && !empty($data['countries'])) {
            return array_map(function ($country) {
                return [
                    'country_name' => $country['name'] ?? null,
                    'country_code' => $country['code']['countryCode'] ?? null,
                    'provinces' => array_map(function ($province) {
                        return [
                            'name' => $province['name'] ?? null,
                            'code' => $province['code'] ?? null
                        ];
                    }, $country['provinces'] ?? [])
                ];
            }, $data['countries']);
        }

        return []; // Return an empty array if countries key is not present or empty
    }
}
