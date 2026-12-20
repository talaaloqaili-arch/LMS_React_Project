<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseCheckout;
use App\Models\User;
use App\Services\CoursePayments;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Stripe\ApiRequestor;
use Stripe\Checkout\Session;
use Stripe\HttpClient\ClientInterface;
use Stripe\HttpClient\CurlClient;
use Tests\TestCase;

class JodPaymentTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        ApiRequestor::setHttpClient(CurlClient::instance());
        parent::tearDown();
    }

    public function test_stripe_takes_dollars_and_the_price_is_saved_in_dinars(): void
    {
        config(['checkout.stripe_secret' => 'sk_test_x', 'checkout.webhook_secret' => 'whsec_x']);

        // A fake Stripe, so the test does not need the internet
        $stripe = new class implements ClientInterface
        {
            public array $sent = [];

            public function request($method, $absUrl, $headers, $params, $hasFile, $apiMode = 'v1', $maxNetworkRetries = null)
            {
                $this->sent = $params;

                return ['{"id":"cs_test_1","object":"checkout.session","status":"open","url":"https://checkout.stripe.com/x"}', 200, []];
            }
        };
        ApiRequestor::setHttpClient($stripe);

        $student = User::factory()->create(['role' => 'student', 'status' => 'active']);
        $course = Course::create([
            'instructor_id' => User::factory()->create(['role' => 'instructor'])->id, 'title' => 'Refunds', 'summary' => 'x',
            'description' => 'x', 'category' => 'service', 'price' => 12.5, 'is_published' => true,
        ]);
        Sanctum::actingAs($student, ['access']);

        $this->getJson("/api/v1/courses/{$course->id}")->assertJsonPath('data.course.price_minor', 12500)->assertJsonPath('data.course.currency', 'JOD');
        $this->postJson("/api/v1/courses/{$course->id}/checkout")->assertOk();
        $this->assertSame('usd', $stripe->sent['line_items'][0]['price_data']['currency']);
        $this->assertSame(1763, $stripe->sent['line_items'][0]['price_data']['unit_amount']);

        app(CoursePayments::class)->fulfill(Session::constructFrom([
            'id' => 'cs_test_1', 'livemode' => false, 'mode' => 'payment', 'status' => 'complete', 'payment_status' => 'paid',
            'client_reference_id' => $stripe->sent['client_reference_id'], 'currency' => 'usd', 'amount_total' => 1763,
        ]));
        $this->assertEquals(12.5, $student->enrollments()->sole()->amount);
    }

    public function test_the_course_opens_without_the_webhook_only_after_the_payment(): void
    {
        config(['checkout.stripe_secret' => 'sk_test_x']);
        $stripe = new class implements ClientInterface
        {
            public array $session = [];

            public function request($method, $absUrl, $headers, $params, $hasFile, $apiMode = 'v1', $maxNetworkRetries = null)
            {
                return [json_encode($this->session), 200, []];
            }
        };
        ApiRequestor::setHttpClient($stripe);

        $student = User::factory()->create(['role' => 'student', 'status' => 'active']);
        $course = Course::create([
            'instructor_id' => User::factory()->create(['role' => 'instructor'])->id, 'title' => 'Refunds', 'summary' => 'x',
            'description' => 'x', 'category' => 'service', 'price' => 15, 'is_published' => true,
        ]);
        $checkout = CourseCheckout::forceCreate([
            'user_id' => $student->id, 'course_id' => $course->id, 'checkout_key' => (string) Str::uuid(),
            'course_title' => 'Refunds', 'amount_minor' => 15000, 'stripe_session_id' => 'cs_test_2',
        ]);
        $stripe->session = [
            'id' => 'cs_test_2', 'object' => 'checkout.session', 'livemode' => false, 'mode' => 'payment', 'status' => 'open',
            'payment_status' => 'unpaid', 'client_reference_id' => (string) $checkout->id, 'currency' => 'usd', 'amount_total' => 2115,
        ];

        // Another student cannot see this payment
        Sanctum::actingAs(User::factory()->create(['role' => 'student', 'status' => 'active']), ['access']);
        $this->getJson('/api/v1/payments/cs_test_2')->assertNotFound();

        Sanctum::actingAs($student, ['access']);
        $this->getJson('/api/v1/payments/cs_test_2')->assertOk()->assertJsonPath('data.status', 'pending');
        $this->assertSame(0, $student->enrollments()->count());

        $stripe->session = [...$stripe->session, 'status' => 'complete', 'payment_status' => 'paid'];
        $this->getJson('/api/v1/payments/cs_test_2')->assertOk()->assertJsonPath('data.status', 'paid');
        $this->getJson('/api/v1/payments/cs_test_2')->assertOk()->assertJsonPath('data.status', 'paid');
        $this->assertEquals(15, $student->enrollments()->sole()->amount);
    }
}
