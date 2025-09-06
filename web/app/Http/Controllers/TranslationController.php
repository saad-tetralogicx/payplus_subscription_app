<?php

namespace App\Http\Controllers;

use App\Models\DefaultTranslation;
use App\Models\PrivacyData;
use App\Models\Session;
use App\Models\Translation;
use Illuminate\Http\Request;

class TranslationController extends Controller
{

    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function translations(Request $request)
    {

        $session = $this->helper->getShop($request);
        $this->set_default_translation($session->id);
        $data = [
            'status' => 'success',
        ];
        return response()->json($data);
    }

    public function set_default_translation($session_id)
    {
        $translation = Translation::where('session_id', $session_id)->first();
        if($translation == null){
            $default_trans = DefaultTranslation::get();
            if(!empty($default_trans)){
                foreach ($default_trans as $default_tran){
                    $db_trans = Translation::where('category',$default_tran->category)
                        ->where('phrase',$default_tran->phrase)
                        ->where('session_id',$session_id)->first();

                    if($db_trans == null){
                        $db_trans = new Translation();
                        $db_trans->translation = $default_tran->translation;
                    }
                    $db_trans->session_id = $session_id;
                    $db_trans->category = $default_tran->category;
                    $db_trans->phrase = $default_tran->phrase;
                    $db_trans->original = $default_tran->original;
                    $db_trans->save();
                }
            }
        }
    }

    public function translation_detail(Request $request, $category)
    {

        $session = $this->helper->getShop($request);
        $translation = Translation::where('session_id', $session->id)->where('category', $category)->get();
        $data = [
            'translation_data' => $translation
        ];
        return response()->json($data);
    }

    public function createUpdateTranslation(Request $request)
    {
        try {

            $session = $this->helper->getShop($request);

            if(isset($request->phrases) && !empty($request->phrases)){
                foreach ($request->phrases as $key => $phrase){
                    $db_trans = Translation::where('category',$request->category)
                        ->where('phrase',$phrase)
                        ->where('session_id',$session->id)->first();
                    if($db_trans == null){
                        $db_trans = new Translation();
                    }

                    $db_trans->session_id = $session->id;
                    $db_trans->category = $request->category;
                    $db_trans->phrase = $phrase;
                    $db_trans->original = isset($request->originals[$key])?$request->originals[$key]:null;
                    $db_trans->translation = isset($request->translations[$key])?$request->translations[$key]:null;
                    $db_trans->save();
                }
            }


            $data = [
                'status' => 'success',
                'message' =>"Successfully Saved!"
            ];
            return response()->json($data);
        } catch (\Exception $e) {
            $data = [
                'status' => 'error',
                'message' => "Error: " . $e->getMessage(),
            ];
            return response()->json($data);
        }
    }

    public function sync_scopes($session)
    {

        if (isset($session)) {
            $query = 'query AccessScopeList {
  currentAppInstallation {
    accessScopes {
      handle
    }
  }
}';
            $scopes_response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query);

            if ($scopes_response['errors'] == false) {
                $scopes = json_decode(json_encode($scopes_response['body']['data']['currentAppInstallation']['accessScopes']), false);

                $data_privacy = PrivacyData::where('session_id', $session->id)->first();
                if ($data_privacy == null) {
                    $data_privacy = new PrivacyData();
                }
                $data_privacy->session_id = $session->id;
                $data_privacy->scopes = json_encode($scopes);
                $data_privacy->save();
            }

        }

    }

    public function data_privacy(Request $request)
    {

        $session = $this->helper->getShop($request);
        $data_privacy = PrivacyData::where('session_id', $session->id)->first();
        $data = [
            'data_privacy' => $data_privacy
        ];
        return response()->json($data);
    }

    public function translation_api(Request $request)
    {
        $session = Session::where('shop', $request->shop)->first();

        if (isset($session) && isset($request->category) && $request->category != '') {

            $translations = Translation::where('session_id', $session->id)->where('category',$request->category)->get();

            unset($session['access_token']);

            return response()->json([
                'status' => 'success',
                'translations_data' => $translations,
                'category' => $request->category,
                'session' => $session,
            ]);

        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'This domain store is not found!'
            ]);
        }
    }
}
