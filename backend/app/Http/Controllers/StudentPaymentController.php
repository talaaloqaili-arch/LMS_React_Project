<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\CourseCheckout;
use App\Services\CoursePayments;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Stripe\Checkout\Session;
use Stripe\Exception\ApiErrorException;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;
use UnexpectedValueException;

class StudentPaymentController extends Controller
{
    public function checkout(Request $request, int $course, CoursePayments $payments): JsonResponse
    {
        $course = Course::query()->published()->findOrFail($course);

        try {
            $session = $payments->begin($request->user(), $course);
        } catch (ApiErrorException) {
            abort(502, 'Stripe is temporarily unavailable. Please try again.');
        }

        return response()->json(['data' => [
            'url' => $session->status === 'open' ? $session->url : null,
            'session_id' => $session->id,
        ]])->header('Cache-Control', 'private, no-store');
    }

    public function status(Request $request, string $session): JsonResponse
    {
        $student = $request->user();
        $checkout = CourseCheckout::query()->where('user_id', $student->id)
            ->where('stripe_session_id', $session)->firstOrFail();
        $enrollment = $student->enrollments()->where('course_id', $checkout->course_id)
            ->where('stripe_session_id', $session)->whereNotNull('paid_at')->first();

        return response()->json(['data' => [
            'status' => $enrollment ? 'paid' : 'pending',
            'paid_at' => $enrollment?->paid_at?->toIso8601String(),
            'price_minor' => $checkout->amount_minor,
            'currency' => 'USD',
            'course' => ['id' => $checkout->course_id, 'title' => $checkout->course_title],
        ]])->header('Cache-Control', 'private, no-store');
    }

    public function webhook(Request $request, CoursePayments $payments): Response
    {
        $secret = config('checkout.webhook_secret');
        abort_unless(is_string($secret) && str_starts_with($secret, 'whsec_'), 503);

        try {
            $event = Webhook::constructEvent($request->getContent(), (string) $request->header('Stripe-Signature'), $secret);
        } catch (UnexpectedValueException|SignatureVerificationException) {
            abort(400, 'Invalid Stripe webhook.');
        }

        if (in_array($event->type, ['checkout.session.completed', 'checkout.session.async_payment_succeeded'], true)
            && $event->data->object instanceof Session) {
            $payments->fulfill($event->data->object);
        }

        return response()->noContent();
    }
}
