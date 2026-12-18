<?php

namespace App\Services;

use App\Models\Course;
use App\Models\CourseCheckout;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Stripe\Checkout\Session;
use Stripe\StripeClient;

class CoursePayments
{
    public function begin(User $student, Course $course): Session
    {
        $secret = config('checkout.stripe_secret');
        $signingSecret = config('checkout.webhook_secret');

        abort_unless(
            is_string($secret) && Str::startsWith($secret, ['sk_test_', 'rk_test_'])
                && is_string($signingSecret) && str_starts_with($signingSecret, 'whsec_'),
            503,
            'Test checkout is not configured.',
        );

        $amount = (int) round($course->price * 100);
        abort_if(strtoupper($course->currency) !== 'USD' || $amount < 50, 422, 'Checkout requires a USD price of at least $0.50.');

        abort_if($student->enrollments()->where('course_id', $course->id)->exists(), 409, 'You already have this course.');

        $checkout = CourseCheckout::firstOrCreate(
            ['user_id' => $student->id, 'course_id' => $course->id],
            ['checkout_key' => (string) Str::uuid(), 'course_title' => $course->title, 'amount_minor' => $amount],
        );

        $stripe = new StripeClient($secret);
        $frontend = rtrim((string) config('checkout.frontend_url'), '/');

        return DB::transaction(function () use ($student, $course, $checkout, $stripe, $frontend, $amount): Session {
            $checkout = CourseCheckout::query()->lockForUpdate()->findOrFail($checkout->id);
            abort_if($student->enrollments()->where('course_id', $course->id)->exists(), 409, 'You already have this course.');

            if ($checkout->stripe_session_id) {
                $session = $stripe->checkout->sessions->retrieve($checkout->stripe_session_id);

                if ($session->status !== 'expired') {
                    abort_if(
                        $session->status === 'open' && $checkout->amount_minor !== $amount,
                        409,
                        'The course price changed. Try again after the previous checkout expires.',
                    );

                    return $session;
                }

                $checkout->fill([
                    'checkout_key' => (string) Str::uuid(),
                    'course_title' => $course->title,
                    'amount_minor' => $amount,
                ]);
            } elseif ($checkout->amount_minor !== $amount) {
                $checkout->fill([
                    'checkout_key' => (string) Str::uuid(),
                    'course_title' => $course->title,
                    'amount_minor' => $amount,
                ]);
            }

            $session = $stripe->checkout->sessions->create([
                'mode' => 'payment',
                'allowed_payment_method_types' => ['card'],
                'adaptive_pricing' => ['enabled' => false],
                'success_url' => $frontend.'/payment/success?session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => $frontend.'/payment/'.$course->id.'?canceled=1',
                'client_reference_id' => (string) $checkout->id,
                'line_items' => [[
                    'price_data' => [
                        'currency' => 'usd',
                        'unit_amount' => $checkout->amount_minor,
                        'product_data' => ['name' => $checkout->course_title],
                    ],
                    'quantity' => 1,
                ]],
            ], ['idempotency_key' => $checkout->checkout_key]);

            $checkout->stripe_session_id = $session->id;
            $checkout->save();

            return $session;
        });
    }

    public function fulfill(Session $session): void
    {
        if ($session->livemode || $session->mode !== 'payment'
            || $session->status !== 'complete' || $session->payment_status !== 'paid') {
            return;
        }

        DB::transaction(function () use ($session): void {
            $checkout = CourseCheckout::query()->where('stripe_session_id', $session->id)->lockForUpdate()->first();

            if (! $checkout || $session->client_reference_id !== (string) $checkout->id
                || $session->currency !== 'usd' || $session->amount_total !== $checkout->amount_minor) {
                return;
            }

            // Free enrollment also locks the course, so both flows reuse a single enrollment.
            Course::query()->lockForUpdate()->findOrFail($checkout->course_id);

            $enrollment = Enrollment::firstOrNew([
                'user_id' => $checkout->user_id,
                'course_id' => $checkout->course_id,
            ]);

            if ($enrollment->paid_at !== null) {
                return;
            }

            $enrollment->fill([
                'amount' => $checkout->amount_minor / 100,
                'stripe_session_id' => $session->id,
                'paid_at' => now(),
            ])->save();
        });
    }
}
