@php
    #$subscriptionWebNotificationData = isset($subscriptionWebNotification) ? json_decode($subscriptionWebNotification->data,false) : null;

    $order_data = isset($order_data) ? $order_data: null;
    $webStatusUrl = isset($order_data) && isset($order_data->order_status_url)?$order_data->order_status_url:null;
    $lineitems = null;
    if(isset($orderGraphqlData) && $orderGraphqlData != false && isset($orderGraphqlData->order)){
        $lineitems = $orderGraphqlData->order->lineItems->nodes;
    }

    $first_name = isset($order_data) && isset($order_data->customer) && isset($order_data->customer->first_name) ? $order_data->customer->first_name : null;
    $last_name = isset($order_data) && isset($order_data->customer) && isset($order_data->customer->last_name)? $order_data->customer->last_name : null;
    $shop_name = isset($session) && isset($session->shop_name)?$session->shop_name:null;

    $description = null;
    $variables = [];
    $shipping_address = null;
    $allowSectionData = isset($subscriptionWebNotification) && isset($subscriptionWebNotification->allowSectionData) ? json_decode($subscriptionWebNotification->allowSectionData) : null;

    if(isset($subscriptionWebNotificationData) && isset($subscriptionWebNotificationData->customizedata)
    && isset($subscriptionWebNotificationData->customizedata->textDescriptionDetails))
    {
        $description = $subscriptionWebNotificationData->customizedata->textDescriptionDetails;
        $shipping_address = isset($order_data) && isset($order_data->shipping_address)?$order_data->shipping_address:null;

        $variables = [
                '{first_name}' => $first_name,
                '{last_name}' => $last_name,
                '{charge_date}' => isset($subscription) && isset($subscription->nextBillingDate) ? \Carbon\Carbon::createFromTimeString($subscription->nextBillingDate)->format('Y-m-d'):null,
                '{customer_first_name}' => $first_name,
                '{customer_last_name}' => $last_name,
                '{customer_email}' => optional(optional($order_data)->customer)->email,
                '{shipping_country}' => optional($shipping_address)->country,
                '{customer_phone}' => optional($shipping_address)->phone,
                '{shipping_province}' => optional($shipping_address)->province,
                '{shipping_city}' => optional($shipping_address)->city,
                '{shipping_address1}' => optional($shipping_address)->address1,
                '{shipping_address2}' => optional($shipping_address)->address2,
                '{shipping_zip}' => optional($shipping_address)->zip,
                '{shop_name}' => $shop_name,
                '{store_name}' => $shop_name,
                '{order_number}' => isset($order_data) && isset($order_data->name)?$order_data->name:null,
                '{order_name}' => isset($order_data) && isset($order_data->name)?$order_data->name:null,
            ];
        $description = str_replace(array_keys($variables), array_values($variables), $description);
    }
    $custData = isset($subscriptionWebNotificationData) && isset($subscriptionWebNotificationData->customizedata)?$subscriptionWebNotificationData->customizedata:null;
    #dump($subscriptionWebNotification,$subscriptionWebNotificationData);
    #dd($orderGraphqlData,$lineitems,$order_data);

@endphp
@dd($data)
<tr>
    <td bgcolor=""
        align="center"
        style="background-color: @if(isset($custData) && isset($custData->lineItemBackgroundColor)){{$custData->lineItemBackgroundColor}}@else #ffffff @endif;color : @if(isset($custData) && isset($custData->lineItemBackgroundColor)){{'#'.$custData->lineItemBackgroundColor}}@else #ffffff @endif; padding: 20px;">
        <table border="0" cellpadding="0" cellspacing="0" width="600" class="container">
            <tr>
                <td style="font-size: 18px; font-weight: bold; text-align: left;color: @if(isset($custData) && isset($custData->lineItemTitleColor)){{'#'.$custData->lineItemTitleColor}}@else #111111 @endif;">@if(isset($custData) && isset($custData->lineItemMainTitle)){{$custData->lineItemMainTitle}}@else @endif</td>
                <td style="font-size: 18px; font-weight: bold; text-align: right;color: @if(isset($custData) && isset($custData->lineItemTitleColor)){{'#'.$custData->lineItemTitleColor}}@else #111111 @endif">
                    @if(isset($custData) && isset($custData->lineItemAmount)){{$custData->lineItemAmount}}@else @endif
                    @if(isset($custData) && isset($custData->lineItemCurrencyAlignment) != 'Right')
                        @if(isset($custData) && isset($custData->lineItemCurrency))
                            {{$custData->lineItemCurrency}}
                        @else
                            {{isset($orderGraphqlData) ? $orderGraphqlData->order->currencyCode : null}}
                        @endif
                    @endif
                    {{ isset($orderGraphqlData) ? $orderGraphqlData->order->totalPrice : null}}
                    @if(isset($custData) && isset($custData->lineItemCurrencyAlignment) == 'Right')
                        @if(isset($custData) && isset($custData->lineItemCurrency))
                            {{$custData->lineItemCurrency}}
                        @else
                            {{isset($orderGraphqlData) ? $orderGraphqlData->order->currencyCode : null}}
                        @endif
                    @endif
                    @if(isset($custData) && isset($custData->lineItemSubtitle)) {{$custData->lineItemSubtitle}} @endif
                    {{isset($orderGraphqlData) ? $orderGraphqlData->order->subtotalLineItemsQuantity : null}}
                </td>
            </tr>
            <tr>
                <td colspan="2" style="padding: 10px 0;">
                    <table width="100%" class="responsive-table">
                        @if(isset($lineitems) && !empty($lineitems))
                            @foreach($lineitems as $lineitem)
                                <tr style="margin-bottom: 10px;">
                                    <td width="15%" align="center">
                                        @if(isset($lineitem->image) && isset($lineitem->image->src))
                                            <img src="{{$lineitem->image->src}}" alt="Product Image"
                                                 width="60"
                                                 class="responsive-img">
                                        @endif
                                    </td>
                                    <td width="85%">
                                        <p style="margin: 0; color: @if(isset($custData) && isset($custData->lineItemItemTextColor)){{'#'.$custData->lineItemItemTextColor}}@else #111111 @endif; font-size: @if(isset($custData) && isset($custData->lineItemProductFontSize)){{$custData->lineItemProductFontSize.'px'}}@else 16px @endif;">{{$lineitem->name}}</p>
                                        @if(isset($lineitem->sku) && $lineitem->sku != "") <p
                                            style="margin: 0; color: @if(isset($custData) && isset($custData->lineItemItemTextColor)){{'#'.$custData->lineItemItemTextColor}}@else #111111 @endif; font-size: @if(isset($custData) && isset($custData->lineItemProductFontSize)){{$custData->lineItemProductFontSize.'px'}}@else 16px @endif;">{{$lineitem->sku}}</p> @endif
                                        <p style="margin: 0; color: @if(isset($custData) && isset($custData->lineItemItemTextColor)){{'#'.$custData->lineItemItemTextColor}}@else #111111 @endif; font-size: @if(isset($custData) && isset($custData->lineItemProductFontSize)){{$custData->lineItemProductFontSize.'px'}}@else 16px @endif;">
                                            {{$lineitem->quantity}} x {{$lineitem->discountedUnitPrice}}
                                        </p>
                                        <p style="margin: 0; color: @if(isset($custData) && isset($custData->lineItemItemTextColor)){{'#'.$custData->lineItemItemTextColor}}@else #111111 @endif;font-size: @if(isset($custData) && isset($custData->lineItemProductFontSize)){{$custData->lineItemProductFontSize.'px'}}@else 16px @endif;">
                                            @if(isset($custData) && isset($custData->lineItemCurrencyAlignment) != 'Right')
                                                @if(isset($custData) && isset($custData->lineItemCurrency))
                                                    {{$custData->lineItemCurrency}}
                                                @else
                                                    {{isset($orderGraphqlData) ? $orderGraphqlData->order->currencyCode : null}}
                                                @endif
                                            @endif
                                            {{$lineitem->discountedTotal}}
                                            @if(isset($custData) && isset($custData->lineItemCurrencyAlignment) == 'Right')
                                                @if(isset($custData) && isset($custData->lineItemCurrency))
                                                    {{$custData->lineItemCurrency}}
                                                @else
                                                    {{isset($orderGraphqlData) ? $orderGraphqlData->order->currencyCode : null}}
                                                @endif
                                            @endif
                                        </p>
                                        <p style="margin: 0; color: @if(isset($custData) && isset($custData->lineItemItemTextColor)){{'#'.$custData->lineItemItemTextColor}}@else #111111 @endif;font-size: @if(isset($custData) && isset($custData->lineItemProductFontSize)){{$custData->lineItemProductFontSize.'px'}}@else 16px @endif;">
                                            @if(isset($custData) && isset($custData->lineItemCurrencyAlignment) != 'Right')
                                                @if(isset($custData) && isset($custData->lineItemCurrency))
                                                    {{$custData->lineItemCurrency}}
                                                @else
                                                    {{isset($orderGraphqlData) ? $orderGraphqlData->order->currencyCode:null}}
                                                @endif
                                            @endif
                                            - {{$lineitem->totalDiscount}}
                                            @if(isset($custData) && isset($custData->lineItemCurrencyAlignment) == 'Right')
                                                @if(isset($custData) && isset($custData->lineItemCurrency))
                                                    {{$custData->lineItemCurrency}}
                                                @else
                                                    {{isset($orderGraphqlData) ? $orderGraphqlData->order->currencyCode : null}}
                                                @endif
                                            @endif
                                        </p>

                                    </td>
                                </tr>
                            @endforeach
                        @endif
                    </table>
                </td>
            </tr>
        </table>
    </td>
</tr>
