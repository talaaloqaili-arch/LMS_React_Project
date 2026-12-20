<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// The prices are in Jordanian dinar. The numbers stay the same: 15 USD is now 15 JOD.
return new class extends Migration
{
    public function up(): void
    {
        $this->changeCurrency('JOD');

        // A Stripe page that is open now is still in dollars, so the student starts the payment again
        DB::table('course_checkouts')->whereNotExists(fn ($query) => $query->from('enrollments')
            ->whereColumn('enrollments.stripe_session_id', 'course_checkouts.stripe_session_id'))->delete();

        // 1 dollar = 100 cents, but 1 dinar = 1000 fils
        DB::table('course_checkouts')->update(['amount_minor' => DB::raw('amount_minor * 10')]);
    }

    public function down(): void
    {
        $this->changeCurrency('USD');
        DB::table('course_checkouts')->update(['amount_minor' => DB::raw('amount_minor / 10')]);
    }

    private function changeCurrency(string $currency): void
    {
        Schema::table('courses', function (Blueprint $table) use ($currency): void {
            $table->char('currency', 3)->default($currency)->change();
        });
        DB::table('courses')->update(['currency' => $currency]);
    }
};
