<?php

namespace App\Http\Controllers;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class SendlaneController extends Controller
{
    protected $client;
    protected $apiKey;
    protected $accessToken;
    protected $apiHash;
    protected $baseUrl = 'https://sendlane.com/api/v1';

    public function __construct()
    {
        $this->accessToken = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiIxIiwianRpIjoiMzBkMmI0ODM3ZjFmNTcyMTU3MmRlY2JiNGEyNGM3ZjQwZmZlMjg3YTE5MWUyNDM4NDM3NjhkYTMyMTk0YTA5MjhhOWU1OGQyZGRhYWExZGMiLCJpYXQiOjE3NDI4MDQ5MDYuNzkzMTMsIm5iZiI6MTc0MjgwNDkwNi43OTMxMzQsImV4cCI6MjA1ODMzNzcwNi43ODk0OTgsInN1YiI6IjEwMjgyNCIsInNjb3BlcyI6W119.IfSwT8eAs-cs9to4zE_GhE03TiejiRzL_9Q9VjL0ItrcNXaZU6at-sLKO-RoLsHLkGObvIhexsG9O2fVLJumyvJnferva-wsT0q4Ez7CqSPFoTvZZupgAeukoHzRHIQxGqxLFx-2y-UoiqgErJerqyhn7s5atPmW7tpTadWq9bK9UUg5Q2zQETwENRwhdL0o-4Cn9B5qydpxlyOmb77ONVPDjtsa96ldLN0EBskSb5FRjYjDsnfOZs7d3MgN8hm_4X26rJoTksD46mgtxWcVlmdhVbIZklHE0cuKhxgjUbyafZ5CMAuz9vXxNlDMPPF79E39FAlPO2oLCSBQEvmUc8V6bY-sowk9GGH1x24JqCZuQOZRgg1FPYV20NkuY9kjO6WFMKBamyY1aA6vRkm08w6jZ7m9bskCtK9AGTDoZMR3yQSkzq0qeiaEWZOyGXmf61Yp3Oz0OaPfJnrcWQiWrP8wxS2cKBUdpBHVnKc1OfGPKOFyW4NbpejlrzVt0FDgY0dD3hgEaCRp7UZtKAIAmwHVLtVC8ESCZ8eg3zxhh4YXDjd0xX2g0UN9653AfXsdXz0zhJB1Ue9EajxKdsq5ErNTMa6_JW2G2ji6w45Xu7gRMbtpBdXu5D96Fh2zNsS9Ovd-x_x82ZQetGgMIRCeaQgUYhmX-UFC3Y79ZOS50o4';
        $this->apiKey = '196c7aee7297e25';
        $this->apiHash = '3e8f3ac1076f5ea723a75fcac6f130de';
        $this->client = new Client([
            'base_uri' => 'https://api.sendlane.com',
            'timeout' => 30,
        ]);
    }

    /**
     * Add a subscriber and trigger a welcome sequence
     */
    public function addUserToWelcomeSequence(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'first_name' => 'nullable|string',
            'last_name' => 'nullable|string',
        ]);

        // Add subscriber to the welcome sequence list
        $welcomeListId = 1;

        $result = $this->addSubscriber(
            $request->email,
            $request->first_name ?? '',
            $request->last_name ?? '',
            $welcomeListId,
            [
                'source' => 'website_signup',
                'signup_date' => now()->format('Y-m-d'),
            ]
        );
dd($result);
        if ($result['success']) {
            // Track the signup event
            $this->trackEvent(
                $request->email,
                'user_signup',
                [
                    'timestamp' => now()->toIso8601String(),
                    'source' => 'website'
                ]
            );

            return response()->json(['message' => 'User added to welcome sequence successfully']);
        }

        return response()->json(['error' => 'Failed to add user to welcome sequence'], 500);
    }

    /**
     * Add a subscriber to password reset sequence
     */
    public function triggerPasswordReset(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'reset_token' => 'required|string',
        ]);

        // Get user details from database
        $user = \App\Models\User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['error' => 'User not found'], 404);
        }

        // Add or update subscriber with custom fields
        $passwordResetListId = config('services.sendlane.password_reset_list_id');

        $result = $this->addSubscriber(
            $request->email,
            $user->first_name ?? '',
            $user->last_name ?? '',
            $passwordResetListId,
            [
                'reset_token' => $request->reset_token,
                'reset_url' => route('password.reset', ['token' => $request->reset_token, 'email' => $request->email]),
                'requested_at' => now()->toIso8601String()
            ]
        );

        if ($result['success']) {
            // Track the password reset event
            $this->trackEvent(
                $request->email,
                'password_reset_requested',
                [
                    'timestamp' => now()->toIso8601String()
                ]
            );

            return response()->json(['message' => 'Password reset sequence triggered successfully']);
        }

        return response()->json(['error' => 'Failed to trigger password reset sequence'], 500);
    }

    /**
     * Add a user to a notification list with custom data
     */
    public function sendNotification(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'notification_type' => 'required|string',
            'notification_data' => 'required|array',
        ]);

        $email = $request->email;
        $notificationType = $request->notification_type;
        $notificationData = $request->notification_data;

        // Get the appropriate list ID for this notification type
        $listIdKey = 'services.sendlane.' . $notificationType . '_list_id';
        $notificationListId = config($listIdKey);

        if (!$notificationListId) {
            return response()->json(['error' => 'Invalid notification type'], 400);
        }

        // Get user details
        $user = \App\Models\User::where('email', $email)->first();

        // Add subscriber to the notification list with the notification data as custom fields
        $result = $this->addSubscriber(
            $email,
            $user ? $user->first_name : '',
            $user ? $user->last_name : '',
            $notificationListId,
            $notificationData
        );

        if ($result['success']) {
            // Track the notification event
            $this->trackEvent(
                $email,
                'notification_sent',
                [
                    'notification_type' => $notificationType,
                    'sent_at' => now()->toIso8601String(),
                ]
            );

            return response()->json(['message' => 'Notification triggered successfully']);
        }

        return response()->json(['error' => 'Failed to trigger notification'], 500);
    }

    /**
     * Subscribe a user to a list
     */
    public function subscribeToList(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'first_name' => 'nullable|string',
            'last_name' => 'nullable|string',
            'list_id' => 'required|integer',
            'custom_fields' => 'nullable|array',
        ]);

        $result = $this->addSubscriber(
            $request->email,
            $request->first_name ?? '',
            $request->last_name ?? '',
            $request->list_id,
            $request->custom_fields ?? []
        );

        if ($result['success']) {
            return response()->json(['message' => 'Subscribed successfully']);
        }

        return response()->json(['error' => 'Failed to subscribe', 'details' => $result['error'] ?? ''], 500);
    }

    /**
     * Remove a subscriber from a list
     */
    public function unsubscribeFromList(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'list_id' => 'required|integer',
        ]);

        $result = $this->removeSubscriber(
            $request->email,
            $request->list_id
        );

        if ($result['success']) {
            return response()->json(['message' => 'Unsubscribed successfully']);
        }

        return response()->json(['error' => 'Failed to unsubscribe', 'details' => $result['error'] ?? ''], 500);
    }

    /**
     * Get subscriber information
     */
    public function getSubscriberInfo(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $result = $this->getSubscriber($request->email);

        if ($result['success']) {
            return response()->json($result['data']);
        }

        return response()->json(['error' => 'Failed to get subscriber information'], 500);
    }

    /**
     * Track a custom event
     */
    public function trackCustomEvent(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'event_name' => 'required|string',
            'event_data' => 'nullable|array',
        ]);

        $result = $this->trackEvent(
            $request->email,
            $request->event_name,
            $request->event_data ?? []
        );

        if ($result['success']) {
            return response()->json(['message' => 'Event tracked successfully']);
        }

        return response()->json(['error' => 'Failed to track event'], 500);
    }

    /**
     * Add a tag to a subscriber
     */
    public function addTagToSubscriber(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'tag_id' => 'required|integer',
        ]);

        $result = $this->addTag(
            $request->email,
            $request->tag_id
        );

        if ($result['success']) {
            return response()->json(['message' => 'Tag added successfully']);
        }

        return response()->json(['error' => 'Failed to add tag'], 500);
    }

    /**
     * Helper method: Add a subscriber to a list
     */
    protected function addSubscriber($email, $firstName, $lastName, $listId, $customFields = [])
    {
        try {
            $params = [
                'api' => $this->apiKey,
                'hash' => $this->apiHash,
                'email' => $email,
                'first_name' => $firstName,
                'last_name' => $lastName,
                'list_id' => $listId,
            ];

            // Add any custom fields
            foreach ($customFields as $key => $value) {
                $params[$key] = $value;
            }

            $response = $this->client->post('/list-subscriber-add', [
                'form_params' => $params,
            ]);

            return [
                'success' => true,
                'data' => json_decode($response->getBody()->getContents(), true),
            ];
        } catch (GuzzleException $e) {
            Log::error('Sendlane API Error (addSubscriber): ' . $e->getMessage());
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Helper method: Remove a subscriber from a list
     */
    protected function removeSubscriber($email, $listId)
    {
        try {
            $response = $this->client->post('/list-subscriber-remove', [
                'form_params' => [
                    'api' => $this->apiKey,
                    'hash' => $this->apiHash,
                    'email' => $email,
                    'list_id' => $listId,
                ],
            ]);

            return [
                'success' => true,
                'data' => json_decode($response->getBody()->getContents(), true),
            ];
        } catch (GuzzleException $e) {
            Log::error('Sendlane API Error (removeSubscriber): ' . $e->getMessage());
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Helper method: Get subscriber information
     */
    protected function getSubscriber($email)
    {
        try {
            $response = $this->client->post('/subscriber-info', [
                'form_params' => [
                    'api' => $this->apiKey,
                    'hash' => $this->apiHash,
                    'email' => $email,
                ],
            ]);

            return [
                'success' => true,
                'data' => json_decode($response->getBody()->getContents(), true),
            ];
        } catch (GuzzleException $e) {
            Log::error('Sendlane API Error (getSubscriber): ' . $e->getMessage());
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Helper method: Track an event
     */
    protected function trackEvent($email, $eventName, $eventData = [])
    {
        try {
            $params = [
                'api' => $this->apiKey,
                'hash' => $this->apiHash,
                'email' => $email,
                'event_name' => $eventName,
            ];

            // Add any event data
            foreach ($eventData as $key => $value) {
                $params[$key] = $value;
            }

            $response = $this->client->post('/event-track', [
                'form_params' => $params,
            ]);

            return [
                'success' => true,
                'data' => json_decode($response->getBody()->getContents(), true),
            ];
        } catch (GuzzleException $e) {
            Log::error('Sendlane API Error (trackEvent): ' . $e->getMessage());
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Helper method: Add a tag to a subscriber
     */
    protected function addTag($email, $tagId)
    {
        try {
            $response = $this->client->post('/tag-subscriber-add', [
                'form_params' => [
                    'api' => $this->apiKey,
                    'hash' => $this->apiHash,
                    'email' => $email,
                    'tag_id' => $tagId,
                ],
            ]);

            return [
                'success' => true,
                'data' => json_decode($response->getBody()->getContents(), true),
            ];
        } catch (GuzzleException $e) {
            Log::error('Sendlane API Error (addTag): ' . $e->getMessage());
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }
}