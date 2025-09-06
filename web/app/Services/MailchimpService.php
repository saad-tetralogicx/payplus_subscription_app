<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MailchimpService
{
    protected $apiKey;
    protected $serverPrefix;
    protected $listId;
    protected $baseUrl;

    public function __construct($apiKey = null, $listId = null)
    {
        $serverPrefix = substr($apiKey, strpos($apiKey, '-') + 1);
        $this->apiKey = $apiKey;
        $this->serverPrefix = $serverPrefix;
        $this->listId = $listId;
        $this->baseUrl = "https://{$serverPrefix}.api.mailchimp.com/3.0";
    }

    /**
     * Subscribe a user to the Mailchimp list
     *
     * @param string $email
     * @param array $mergeFields
     * @param array $tags
     * @return array
     */
    public function subscribe(string $email, array $mergeFields = [], array $tags = [])
    {
        $url = "{$this->baseUrl}/lists/{$this->listId}/members";

        $response = Http::withBasicAuth('apikey', $this->apiKey)
            ->post($url, [
                'email_address' => $email,
                'status' => 'subscribed',
                'merge_fields' => $mergeFields,
                'tags' => []
            ]);

        if (!$response->successful()) {
            Log::error('Mailchimp API error', [
                'status' => $response->status(),
                'body' => $response->json()
            ]);
        }

        return $response->json();
    }

    /**
     * Track an event for a subscriber
     *
     * @param string $email
     * @param string $eventName
     * @param array $properties
     * @return array
     */
    public function trackEvent(string $email, string $eventName, array $properties = [])
    {
        // Create MD5 hash of lowercase email address
        $subscriberHash = md5(strtolower($email));

        $url = "{$this->baseUrl}/lists/{$this->listId}/members/{$subscriberHash}/events";

        $response = Http::withBasicAuth('apikey', $this->apiKey)
            ->post($url, [
                'name' => $eventName,
                'properties' => $properties
            ]);

        if (!$response->successful()) {
            Log::error('Mailchimp event tracking error', [
                'status' => $response->status(),
                'body' => $response->json()
            ]);
        }

        return $response->json();
    }

    /**
     * Update a subscriber's information
     *
     * @param string $email
     * @param array $data
     * @return array
     */
    public function updateSubscriber(string $email, array $data)
    {
        $subscriberHash = md5(strtolower($email));

        $url = "{$this->baseUrl}/lists/{$this->listId}/members/{$subscriberHash}";

        $response = Http::withBasicAuth('apikey', $this->apiKey)
            ->patch($url, $data);

        if (!$response->successful()) {
            Log::error('Mailchimp subscriber update error', [
                'status' => $response->status(),
                'body' => $response->json()
            ]);
        }

        return $response->json();
    }

    /**
     * Add tags to a subscriber
     *
     * @param string $email
     * @param array $tags
     * @return array
     */
    public function addTags(string $email, array $tags)
    {
        $subscriberHash = md5(strtolower($email));

        $url = "{$this->baseUrl}/lists/{$this->listId}/members/{$subscriberHash}/tags";

        $response = Http::withBasicAuth('apikey', $this->apiKey)
            ->post($url, [
                'tags' => array_map(function($tag) {
                    return ['name' => $tag, 'status' => 'active'];
                }, $tags)
            ]);

        if (!$response->successful()) {
            Log::error('Mailchimp tag addition error', [
                'status' => $response->status(),
                'body' => $response->json()
            ]);
        }

        return $response->json();
    }
}