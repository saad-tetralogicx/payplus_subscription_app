@php
    #$subscriptionWebNotificationData = isset($subscriptionWebNotification) ? json_decode($subscriptionWebNotification->data,false) : null;

#@dump($mail_title);
    $trackingUrl = null;
    if(isset($mail_title) && (
        $mail_title == 'Out of stock'
        || $mail_title == 'Subscription activation'
        || $mail_title == 'Subscription cancellation'
        || $mail_title == 'Subscription recurring charge confirmation'
        || $mail_title == 'Subscription upcoming charge'
        || $mail_title == 'Subscription 1+ year upcoming charge'
        || $mail_title == 'Card declined'
        || $mail_title == 'Cancellation alert'
        || $mail_title == 'Subscription rescheduled'
        || $mail_title == 'Subscription paused'
        || $mail_title == 'Order skipped'
        || $mail_title == 'Charge confirmation'
        || $mail_title == 'Payment failed'
        || $mail_title == 'Subscription expired'
    )){
        $trackingUrl = isset($subscription_link)?$subscription_link:null;
    }else{
        $trackingUrl = isset($orderGraphqlData->order) && isset($orderGraphqlData->order->statusPageUrl)?$orderGraphqlData->order->statusPageUrl:null;
    }

    $lineitems = null;
    if(isset($orderGraphqlData) && $orderGraphqlData != false && isset($orderGraphqlData->order)){
        $lineitems = $orderGraphqlData->order->lineItems->nodes;
    }

    $first_name = isset($orderGraphqlData->order) && isset($orderGraphqlData->order->customer) && isset($orderGraphqlData->order->customer->firstName)?$orderGraphqlData->order->customer->firstName:null;
    $last_name = isset($orderGraphqlData->order) && isset($orderGraphqlData->order->customer) && isset($orderGraphqlData->order->customer->lastName)?$orderGraphqlData->order->customer->lastName:null;;
    $shop_name = isset($session) && isset($session->shop_name)?$session->shop_name:null;

    $description = null;
    $shipping_address = null;
    $allowSectionData = isset($subscriptionWebNotification) && isset($subscriptionWebNotification->allowSectionData) ? json_decode($subscriptionWebNotification->allowSectionData) : null;

    if(isset($subscriptionWebNotificationData) && isset($subscriptionWebNotificationData->customizedata)
    && isset($subscriptionWebNotificationData->customizedata->textDescriptionDetails))
    {
        $description = $subscriptionWebNotificationData->customizedata->textDescriptionDetails;
        $subscription_link = isset($dbSubscription) ? "https://" . $session->shop . "/account?page=subscription&subscription_id=$dbSubscription->id" : null;

        $description = str_replace(array_keys($variables), array_values($variables), $description);
    }
    $custData = isset($subscriptionWebNotificationData) && isset($subscriptionWebNotificationData->customizedata)?$subscriptionWebNotificationData->customizedata:null;
    #dump($subscriptionWebNotification,$subscriptionWebNotificationData);
    #dd($orderGraphqlData,$lineitems);
    #dd($variables);
@endphp
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Checkout Block Email</title>
    <style>
        body, table, td, a {
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
        }

        table, td {
            mso-table-rspace: 0pt;
            mso-table-lspace: 0pt;
        }

        img {
            -ms-interpolation-mode: bicubic;
        }

        img {
            border: 0;
            height: auto;
            line-height: 100%;
            outline: none;
            text-decoration: none;
        }

        table {
            border-collapse: collapse !important;
        }

        body {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
        }

        a {
            color: inherit;
            text-decoration: none;
        }

        .button {
            background-color: #000;
            color: #fff;
            padding: 10px 20px;
            border-radius: 5px;
            text-align: center;
            display: inline-block;
        }

        .button:hover {
            background-color: #333;
        }

        @media screen and (max-width: 600px) {
            .container {
                width: 100% !important;
                padding: 0 10px;
            }

            .responsive-table {
                width: 100% !important;
            }

            .responsive-img {
                width: 100% !important;
                height: auto !important;
            }

            .mobile-center {
                text-align: center !important;
            }
        }
    </style>
</head>
<body style=" margin: 0; padding: 0;">
<table border="0" cellpadding="0" cellspacing="0" width="100%">
    @if( isset($subscriptionWebNotificationData) && isset($allowSectionData)
        && isset($allowSectionData->branding) && $allowSectionData->branding == 1
        && isset($subscriptionWebNotificationData->customizedata)
        && isset($subscriptionWebNotificationData->customizedata->brandingType)
        )
        <tr>
            <td
                style="
                    background-color: @if(isset($custData) && isset($custData->brandingBackgroundColor)){{'#'.$custData->brandingBackgroundColor}}@else #000 @endif;
                    padding-top:@if(isset($custData) && isset($custData->paddingTop)){{$custData->paddingTop.'px'}}@else 20px @endif;
                    padding-bottom:@if(isset($custData) && isset($custData->paddingBottom)){{$custData->paddingBottom.'px'}}@else 20px @endif;
                    "
                bgcolor=""
                align="center">
                <table border="0" cellpadding="0" cellspacing="0" width="600" class="container">
                    <tr>
                        <td align="center"
                            style="padding: 0 0; color: @if(isset($custData) && isset($custData->textColor)){{'#'.$custData->textColor}}@else #fff @endif; font-size: 24px; font-weight: bold;">
                            @if($subscriptionWebNotificationData->customizedata->brandingType[0] == 'Image')
                                <img
                                    src="@if(isset($subscriptionWebNotification->logo)){{env('APP_URL').'/'.$subscriptionWebNotification->logo}}@endif"
                                    alt="Product Image"
                                    style="width: {{isset($subscriptionWebNotificationData->customizedata) && isset($subscriptionWebNotificationData->customizedata->imageWidth)?$subscriptionWebNotificationData->customizedata->imageWidth.'%':'12%'}}"
                                    class="responsive-img">
                            @else
                                {{$shop_name}}
                            @endif
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    @endif

    @if(isset($allowSectionData) && isset($allowSectionData->text) && $allowSectionData->text == 1
        || isset($allowSectionData->actionButton) && $allowSectionData->actionButton == 1
    )
        <tr>
            <td bgcolor=""
                align="center"
                style="padding: 20px; background-color: @if(isset($custData) && isset($custData->textDescriptionBackgroundColor)){{'#'.$custData->textDescriptionBackgroundColor}}@else #f4f4f4 @endif;">
                <table border="0" cellpadding="0" cellspacing="0" width="600" class="container">
                    @if(isset($allowSectionData) && isset($allowSectionData->text) && $allowSectionData->text == 1)
                        <tr>
                            <td style="font-size: 16px; padding: 10px 0;

                                text-align:@if(isset($custData) && isset($custData->textDescriptionAlignment)){{$custData->textDescriptionAlignment}}@else left  @endif;
                                color:@if(isset($custData) && isset($custData->statusDescriptionTextColor)){{'#'.$custData->statusDescriptionTextColor}}@else  @endif
                                ">
                                {!! $description !!}
                            </td>
                        </tr>
                    @endif

                    @if(isset($allowSectionData) && isset($allowSectionData->actionButton) && $allowSectionData->actionButton == 1)
                        <tr>
                            @php
                                $link = isset($custData->trackingButtonLink) && isset($custData->trackingButtonLink[0]) && $custData->trackingButtonLink[0] == 'Customize link' && isset($custData->trackingButtonCustomizeLink) ? $custData->trackingButtonCustomizeLink : $trackingUrl;
                            @endphp
                            <td align="center" style="padding: 20px 0;
                                text-align: @if(isset($custData) && isset($custData->trackingButtonAlignment)){{$custData->trackingButtonAlignment}}@else center @endif;
                                ">
                                <a
                                    style="
                                        width: @if(isset($custData) && isset($custData->trackingButtonButtonWidth)){{$custData->trackingButtonButtonWidth.'%'}}@else 30% @endif;
                                        font-size: @if(isset($custData) && isset($custData->trackingButtonFontSize)){{$custData->trackingButtonFontSize.'px'}}@else 14px @endif;
                                        background-color: @if(isset($custData) && isset($custData->trackingButtonButtonColor)){{'#'.$custData->trackingButtonButtonColor}}@else #000000 @endif;
                                        color: @if(isset($custData) && isset($custData->trackingButtonTextColor)){{'#'.$custData->trackingButtonTextColor}}@else #ffffff @endif;
                                        "
                                    href="{{$link}}" target="_blank"
                                    class="button">@if(isset($custData) && isset($custData->trackingButtonButtonText)){{$custData->trackingButtonButtonText}}@else
                                        View @endif</a>
                            </td>
                        </tr>
                    @endif
                </table>
            </td>
        </tr>
    @endif
    @if(isset($allowSectionData) && isset($allowSectionData->lineitem) && $allowSectionData->lineitem == 1)
        @if(isset($orderGraphqlData))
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
        @endif
    @endif
    @if(isset($allowSectionData) && isset($allowSectionData->footer) && $allowSectionData->footer == 1)
        @if(isset($subscriptionWebNotificationData->customizedata) &&  isset($subscriptionWebNotificationData->customizedata->footerDetails))
            <tr>
                @php
                    $footerDescription = $subscriptionWebNotificationData->customizedata->footerDetails;
                    if(isset($variables) && !empty($variables)){
                        $footerDescription = str_replace(array_keys($variables), array_values($variables), $footerDescription);
                    }

                @endphp
                <td bgcolor=""
                    align="center"
                    style="padding: 20px; background-color: @if(isset($custData) && isset($custData->footerBackgroundColor)){{'#'.$custData->footerBackgroundColor}}@else #f4f4f4 @endif">
                    <table border="0" cellpadding="0" cellspacing="0" width="600" class="container">
                        <tr>
                            <td style="font-size: 12px; color: @if(isset($custData) && isset($custData->footerTextColor)){{'#'.$custData->footerTextColor}}@else #999 @endif; text-align: @if(isset($custData) && isset($custData->footerDetailsAlignment)){{$custData->footerDetailsAlignment}}@else center @endif;">
                                {!! $footerDescription !!}
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        @endif
    @endif
</table>
</body>
</html>
