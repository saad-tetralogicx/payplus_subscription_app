<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DefaultTranslationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
//        DB::table('payment_options')->delete();
//        $payment_options = array(
//            array('payment_option' => "Credit Card"),
//        );
//        DB::table('payment_options')->insert($payment_options);
        DB::table('default_translations')->delete();
        $payment_options = array(
            array('category' => 'Custom field', 'phrase' => 'Close preview', 'original' => 'Close preview', 'translation' => 'Close preview'),
            array('category' => 'Custom field', 'phrase' => 'Preview mode', 'original' => 'Preview mode', 'translation' => 'Preview mode'),
            array('category' => 'Custom field', 'phrase' => 'Loading', 'original' => 'Loading', 'translation' => 'Loading'),
            array('category' => 'Custom field', 'phrase' => 'Optional', 'original' => 'optional', 'translation' => 'optional'),
            array('category' => 'Custom field', 'phrase' => 'Error default', 'original' => 'Enter {{field}}', 'translation' => 'Enter {{field}}'),
            array('category' => 'Custom field', 'phrase' => 'Form optional label', 'original' => 'Add {{field}}', 'translation' => 'Add {{field}}'),
            array('category' => 'Custom field', 'phrase' => 'Critical error', 'original' => "We're sorry. An error has occurred.", 'translation' => "We're sorry. An error has occurred."),
            array('category' => 'Custom field', 'phrase' => 'Select option', 'original' => "Select an option", 'translation' => "Select an option"),
            array('category' => 'Custom field', 'phrase' => 'Select checkbox', 'original' => "This checkbox is required to proceed.", 'translation' => "This checkbox is required to proceed."),
            array('category' => 'Custom field', 'phrase' => 'Is required', 'original' => "{{label}} is required", 'translation' => "{{label}} is required"),
            array('category' => 'Custom field', 'phrase' => 'Value is not valid', 'original' => "{{value}} is not valid", 'translation' => "{{value}} is not valid"),
//            array('category' => 'Custom field', 'phrase' => 'Max characters', 'original' => "{{count}} characters maximum", 'translation' => "{{count}} characters maximum"),
//            array('category' => 'Custom field', 'phrase' => 'Max characters remaining', 'original' => "{{count}} characters remaining", 'translation' => "{{count}} characters remaining"),
            array('category' => 'Custom field', 'phrase' => 'Year', 'original' => "Year", 'translation' => "Year"),
            array('category' => 'Custom field', 'phrase' => 'Month', 'original' => "Month", 'translation' => "Month"),
            array('category' => 'Custom field', 'phrase' => 'Day', 'original' => "Day", 'translation' => "Day"),
            array('category' => 'Custom field', 'phrase' => 'Select a year', 'original' => "Select a year", 'translation' => "Select a year"),
            array('category' => 'Custom field', 'phrase' => 'Select a month', 'original' => "Select a month", 'translation' => "Select a month"),
            array('category' => 'Custom field', 'phrase' => 'Select a day', 'original' => "Select a day", 'translation' => "Select a day"),
            array('category' => 'Custom field', 'phrase' => 'Change date', 'original' => "Change date", 'translation' => "Change date"),
            array('category' => 'Custom field', 'phrase' => 'January', 'original' => "January", 'translation' => "January"),
            array('category' => 'Custom field', 'phrase' => 'February', 'original' => "February", 'translation' => "February"),
            array('category' => 'Custom field', 'phrase' => 'March', 'original' => "March", 'translation' => "March"),
            array('category' => 'Custom field', 'phrase' => 'April', 'original' => "April", 'translation' => "April"),
            array('category' => 'Custom field', 'phrase' => 'May', 'original' => "May", 'translation' => "May"),
            array('category' => 'Custom field', 'phrase' => 'June', 'original' => "June", 'translation' => "June"),
            array('category' => 'Custom field', 'phrase' => 'July', 'original' => "July", 'translation' => "July"),
            array('category' => 'Custom field', 'phrase' => 'August', 'original' => "August", 'translation' => "August"),
            array('category' => 'Custom field', 'phrase' => 'September', 'original' => "September", 'translation' => "September"),
            array('category' => 'Custom field', 'phrase' => 'October', 'original' => "October", 'translation' => "October"),
            array('category' => 'Custom field', 'phrase' => 'November', 'original' => "November", 'translation' => "November"),
            array('category' => 'Custom field', 'phrase' => 'December', 'original' => "December", 'translation' => "December"),
            array('category' => 'Custom field', 'phrase' => 'Age error', 'original' => "You must be at least {{age}} to continue.", 'translation' => "You must be at least {{age}} to continue."),
            array('category' => 'Custom field', 'phrase' => 'Error policy not found', 'original' => "Could not load policy.", 'translation' => "Could not load policy."),
//            array('category' => 'Custom field', 'phrase' => 'Invalid date', 'original' => "{{date}} is not valid", 'translation' => "{{date}} is not valid"),


            array('category' => 'Dynamic content & Static content', 'phrase' => 'Close preview', 'original' => 'Close preview', 'translation' => 'Close preview'),
            array('category' => 'Dynamic content & Static content', 'phrase' => 'Preview mode', 'original' => 'Preview mode', 'translation' => 'Preview mode'),
            array('category' => 'Dynamic content & Static content', 'phrase' => 'Loading', 'original' => 'Loading', 'translation' => 'Loading'),
            array('category' => 'Dynamic content & Static content', 'phrase' => 'Critical error', 'original' => "We're sorry. An error has occurred.", 'translation' => "We're sorry. An error has occurred."),
            array('category' => 'Dynamic content & Static content', 'phrase' => 'Error policy not found', 'original' => "Could not load policy.", 'translation' => "Could not load policy."),

            array('category' => 'Free shipping upsell', 'phrase' => 'Close preview', 'original' => 'Close preview', 'translation' => 'Close preview'),
            array('category' => 'Free shipping upsell', 'phrase' => 'Preview mode', 'original' => 'Preview mode', 'translation' => 'Preview mode'),
            array('category' => 'Free shipping upsell', 'phrase' => 'Loading', 'original' => 'Loading', 'translation' => 'Loading'),
            array('category' => 'Free shipping upsell', 'phrase' => 'Add button', 'original' => 'Add', 'translation' => 'Add'),
            array('category' => 'Free shipping upsell', 'phrase' => 'Add to order button', 'original' => 'Add to order', 'translation' => 'Add to order'),
            array('category' => 'Free shipping upsell', 'phrase' => 'Added to order button', 'original' => 'Added', 'translation' => 'Added'),
            array('category' => 'Free shipping upsell', 'phrase' => 'Adding', 'original' => 'Adding', 'translation' => 'Adding'),
            array('category' => 'Free shipping upsell', 'phrase' => 'Free', 'original' => 'Free', 'translation' => 'Free'),
//            array('category' => 'Free shipping upsell', 'phrase' => 'Free shipping progress', 'original' => 'Only {{value}} more and your order ships free', 'translation' => 'Only {{value}} more and your order ships free'),
            array('category' => 'Free shipping upsell', 'phrase' => 'Quantity', 'original' => 'Quantity', 'translation' => 'Quantity'),
//            array('category' => 'Free shipping upsell', 'phrase' => 'Review count', 'original' => '{{count}} review', 'translation' => '{{count}} review'),
//            array('category' => 'Free shipping upsell', 'phrase' => 'Reviews count', 'original' => '{{count}} reviews', 'translation' => '{{count}} reviews'),
            array('category' => 'Free shipping upsell', 'phrase' => 'Critical error', 'original' => "We're sorry. An error has occurred.", 'translation' => "We're sorry. An error has occurred."),

            array('category' => 'Line item edit & upsell', 'phrase' => 'Close preview', 'original' => 'Close preview', 'translation' => 'Close preview'),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Preview mode', 'original' => 'Preview mode', 'translation' => 'Preview mode'),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Loading', 'original' => 'Loading', 'translation' => 'Loading'),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Quantity', 'original' => 'Quantity', 'translation' => 'Quantity'),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Critical error', 'original' => "We're sorry. An error has occurred.", 'translation' => "We're sorry. An error has occurred."),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Edit', 'original' => "Edit", 'translation' => "Edit"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Edit options', 'original' => "Edit options", 'translation' => "Edit options"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Change', 'original' => "Change", 'translation' => "Change"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Change options', 'original' => "Change options", 'translation' => "Change options"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Remove', 'original' => "Remove", 'translation' => "Remove"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Remove product', 'original' => "Remove product", 'translation' => "Remove product"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Modify', 'original' => "Modify", 'translation' => "Modify"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Delete', 'original' => "Delete", 'translation' => "Delete"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'One time', 'original' => "One time purchase", 'translation' => "One time purchase"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Subscribe', 'original' => "Subscribe", 'translation' => "Subscribe"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Add content', 'original' => "Add content", 'translation' => "Add content"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'No content found', 'original' => "No content found.", 'translation' => "No content found."),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Free', 'original' => "Free", 'translation' => "Free"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Hide', 'original' => "Hide", 'translation' => "Hide"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Add button', 'original' => "Add", 'translation' => "Add"),
//            array('category' => 'Line item edit & upsell', 'phrase' => 'Add button for', 'original' => "Add for {{price}}", 'translation' => "Add for {{price}}"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Select option', 'original' => "Select an option", 'translation' => "Select an option"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Select options', 'original' => "Select options", 'translation' => "Select options"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Select frequency', 'original' => "Select a frequency", 'translation' => "Select a frequency"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Add upsell', 'original' => "Configure upsell", 'translation' => "Configure upsell"),
//            array('category' => 'Line item edit & upsell', 'phrase' => 'Review count', 'original' => "{{count}} review", 'translation' => "{{count}} review"),
//            array('category' => 'Line item edit & upsell', 'phrase' => 'Reviews count', 'original' => "{{count}} reviews", 'translation' => "{{count}} reviews"),
            array('category' => 'Line item edit & upsell', 'phrase' => 'Out of stock', 'original' => "Out of stock", 'translation' => "Out of stock"),


            array('category' => 'Checkout upsell', 'phrase' => 'Close preview', 'original' => 'Close preview', 'translation' => 'Close preview'),
            array('category' => 'Checkout upsell', 'phrase' => 'Preview mode', 'original' => 'Preview mode', 'translation' => 'Preview mode'),
            array('category' => 'Checkout upsell', 'phrase' => 'Loading', 'original' => 'Loading', 'translation' => 'Loading'),
            array('category' => 'Checkout upsell', 'phrase' => 'Quantity', 'original' => 'Quantity', 'translation' => 'Quantity'),
            array('category' => 'Checkout upsell', 'phrase' => 'Add button', 'original' => 'Add', 'translation' => 'Add'),
            array('category' => 'Checkout upsell', 'phrase' => 'Add to order button', 'original' => 'Add to order', 'translation' => 'Add to order'),
            array('category' => 'Checkout upsell', 'phrase' => 'Added to order button', 'original' => 'Added', 'translation' => 'Added'),
            array('category' => 'Checkout upsell', 'phrase' => 'Adding', 'original' => 'Adding', 'translation' => 'Adding'),
            array('category' => 'Checkout upsell', 'phrase' => 'Free', 'original' => 'Free', 'translation' => 'Free'),
            array('category' => 'Checkout upsell', 'phrase' => 'Quantity', 'original' => 'Quantity', 'translation' => 'Quantity'),
//            array('category' => 'Checkout upsell', 'phrase' => 'Review count', 'original' => '{{count}} review', 'translation' => '{{count}} review'),
//            array('category' => 'Checkout upsell', 'phrase' => 'Reviews count', 'original' => '{{count}} reviews', 'translation' => '{{count}} reviews'),
            array('category' => 'Checkout upsell', 'phrase' => 'Critical error', 'original' => "We're sorry. An error has occurred.", 'translation' => "We're sorry. An error has occurred."),

            array('category' => 'Address autofill & blocker', 'phrase' => 'Firstname', 'original' => "First name", 'translation' => "First name"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Lastname', 'original' => "Last name", 'translation' => "Last name"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Address1', 'original' => "Address line 1", 'translation' => "Address line 1"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Address2', 'original' => "Address line 2", 'translation' => "Address line 2"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'City', 'original' => "City", 'translation' => "City"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Zip', 'original' => "ZIP code", 'translation' => "ZIP code"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Provincecode', 'original' => "State", 'translation' => "State"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Countrycode', 'original' => "Country", 'translation' => "Country"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Phone', 'original' => "Phone", 'translation' => "Phone"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Company', 'original' => "Company", 'translation' => "Company"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error', 'original' => "Please correct address errors.", 'translation' => "Please correct address errors."),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error special characters', 'original' => "Please remove any special characters", 'translation' => "Please remove any special characters"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error po', 'original' => "Sorry, we can't ship to PO Boxes", 'translation' => "Sorry, we can't ship to PO Boxes"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error pl', 'original' => "Sorry, we can't ship to Parcel Lockers", 'translation' => "Sorry, we can't ship to Parcel Lockers"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error mil', 'original' => "Sorry, we can't ship to military addresses", 'translation' => "Sorry, we can't ship to military addresses"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error dip', 'original' => "Sorry, we can't ship to diplomatic addresses", 'translation' => "Sorry, we can't ship to diplomatic addresses"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error gopost', 'original' => "Sorry, we can't ship to USPS Gopost", 'translation' => "Sorry, we can't ship to USPS Gopost"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error residential', 'original' => "Sorry, we can't ship to residential addresses", 'translation' => "Sorry, we can't ship to residential addresses"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error commercial', 'original' => "Sorry, we can't ship to commercial addresses", 'translation' => "Sorry, we can't ship to commercial addresses"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error country', 'original' => "Sorry, we can't ship to this country", 'translation' => "Sorry, we can't ship to this country"),
//            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error zip', 'original' => "Sorry, we can't ship to {{zipcode}}. Please enter a different zipcode.", 'translation' => "Sorry, we can't ship to {{zipcode}}. Please enter a different zipcode."),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error field generic', 'original' => "This address field is invalid", 'translation' => "This address field is invalid"),
//            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error char limit', 'original' => "{{field}} is too long (maximum is {{limit}} characters)", 'translation' => "{{field}} is too long (maximum is {{limit}} characters)"),
//            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error char min', 'original' => "{{field}} is too short (minimum is {{limit}} characters)", 'translation' => "{{field}} is too short (minimum is {{limit}} characters)"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error required', 'original' => "{{field}} is required", 'translation' => "{{field}} is required"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error field matching', 'original' => "Your {{field}} must be the same in both the shipping and billing addresses.", 'translation' => "Your {{field}} must be the same in both the shipping and billing addresses."),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Validation error phone country', 'original' => "The phone number must start with the country code matching the shipping country.", 'translation' => "The phone number must start with the country code matching the shipping country."),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Recommendation note', 'original' => "Using our recommendation will reduce the risk of unsuccessful deliveries.", 'translation' => "Using our recommendation will reduce the risk of unsuccessful deliveries."),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Feedback title', 'original' => "Confirm your shipping address", 'translation' => "Confirm your shipping address"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Feedback title changes', 'original' => "Review the recommended changes", 'translation' => "Review the recommended changes"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Feedback title subpremise missing', 'original' => "Add an apartment number if you have one", 'translation' => "Add an apartment number if you have one"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Feedback title subpremise unconfirmed', 'original' => "Is your apartment / unit number correct?", 'translation' => "Is your apartment / unit number correct?"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Feedback title street number missing', 'original' => "Add a house number if you have one", 'translation' => "Add a house number if you have one"),
//            array('category' => 'Address autofill & blocker', 'phrase' => 'Field error', 'original' => "Did you mean {{suggestion}}?", 'translation' => "Did you mean {{suggestion}}?"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Verifying address', 'original' => "Verifying address...", 'translation' => "Verifying address..."),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Address recommendation', 'original' => "Our recommendation", 'translation' => "Our recommendation"),
            array('category' => 'Address autofill & blocker', 'phrase' => 'Address original', 'original' => "You entered", 'translation' => "You entered"),

        );
        DB::table('default_translations')->insert($payment_options);
    }
}
