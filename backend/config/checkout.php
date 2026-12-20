<?php

return [
    'stripe_secret' => env('STRIPE_SECRET'),
    'webhook_secret' => env('STRIPE_WEBHOOK_SECRET'),
    // Our Stripe account does not accept JOD, so Stripe takes the same price in US dollars
    'usd_per_jod' => 1.41,
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),
];
