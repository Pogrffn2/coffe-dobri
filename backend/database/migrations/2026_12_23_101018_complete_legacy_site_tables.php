<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Complete tables from early/incomplete project snapshots without
     * breaking installations where the original migrations were already run.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'is_admin')) {
                $table->boolean('is_admin')->default(false);
            }
        });

        Schema::table('events', function (Blueprint $table) {
            if (! Schema::hasColumn('events', 'slug')) {
                $table->string('slug')->nullable()->unique();
            }
        });

        Schema::table('seating_options', function (Blueprint $table) {
            if (! Schema::hasColumn('seating_options', 'event_ids')) {
                $table->json('event_ids')->nullable();
            }
            if (! Schema::hasColumn('seating_options', 'sort_order')) {
                $table->unsignedInteger('sort_order')->default(0);
            }
        });

        Schema::table('menus', function (Blueprint $table) {
            if (! Schema::hasColumn('menus', 'price_per_person')) {
                $table->decimal('price_per_person', 10, 2)->nullable();
            }
            if (! Schema::hasColumn('menus', 'event_type')) {
                $table->string('event_type')->nullable();
            }
        });

        Schema::table('menu_items', function (Blueprint $table) {
            if (! Schema::hasColumn('menu_items', 'menu_id')) {
                $table->foreignId('menu_id')->nullable()->constrained()->cascadeOnDelete();
            }
            if (! Schema::hasColumn('menu_items', 'name')) {
                $table->string('name')->default('');
            }
            if (! Schema::hasColumn('menu_items', 'description')) {
                $table->text('description')->nullable();
            }
            if (! Schema::hasColumn('menu_items', 'image')) {
                $table->string('image')->nullable();
            }
            if (! Schema::hasColumn('menu_items', 'price')) {
                $table->decimal('price', 10, 2)->nullable();
            }
            if (! Schema::hasColumn('menu_items', 'unit')) {
                $table->string('unit')->default('порция');
            }
            if (! Schema::hasColumn('menu_items', 'sort_order')) {
                $table->unsignedInteger('sort_order')->default(0);
            }
            if (! Schema::hasColumn('menu_items', 'is_active')) {
                $table->boolean('is_active')->default(true);
            }
        });

        Schema::table('galleries', function (Blueprint $table) {
            if (! Schema::hasColumn('galleries', 'title')) {
                $table->string('title')->nullable();
            }
            if (! Schema::hasColumn('galleries', 'caption')) {
                $table->text('caption')->nullable();
            }
            if (! Schema::hasColumn('galleries', 'image')) {
                $table->string('image')->nullable();
            }
            if (! Schema::hasColumn('galleries', 'sort_order')) {
                $table->unsignedInteger('sort_order')->default(0);
            }
            if (! Schema::hasColumn('galleries', 'is_active')) {
                $table->boolean('is_active')->default(true);
            }
        });

        Schema::table('faqs', function (Blueprint $table) {
            if (! Schema::hasColumn('faqs', 'question')) {
                $table->string('question')->nullable();
            }
            if (! Schema::hasColumn('faqs', 'answer')) {
                $table->text('answer')->nullable();
            }
            if (! Schema::hasColumn('faqs', 'sort_order')) {
                $table->unsignedInteger('sort_order')->default(0);
            }
            if (! Schema::hasColumn('faqs', 'is_active')) {
                $table->boolean('is_active')->default(true);
            }
        });

        Schema::table('settings', function (Blueprint $table) {
            if (! Schema::hasColumn('settings', 'key')) {
                $table->string('key')->nullable()->unique();
            }
            if (! Schema::hasColumn('settings', 'value')) {
                $table->longText('value')->nullable();
            }
            if (! Schema::hasColumn('settings', 'label')) {
                $table->string('label')->nullable();
            }
        });

        Schema::table('bookings', function (Blueprint $table) {
            if (! Schema::hasColumn('bookings', 'name')) {
                $table->string('name')->default('');
            }
            if (! Schema::hasColumn('bookings', 'phone')) {
                $table->string('phone', 40)->default('');
            }
            if (! Schema::hasColumn('bookings', 'email')) {
                $table->string('email')->nullable();
            }
            if (! Schema::hasColumn('bookings', 'event_title')) {
                $table->string('event_title')->nullable();
            }
            if (! Schema::hasColumn('bookings', 'guests')) {
                $table->unsignedInteger('guests')->nullable();
            }
            if (! Schema::hasColumn('bookings', 'event_date')) {
                $table->date('event_date')->nullable();
            }
            if (! Schema::hasColumn('bookings', 'date_unknown')) {
                $table->boolean('date_unknown')->default(false);
            }
            if (! Schema::hasColumn('bookings', 'preferred_time')) {
                $table->string('preferred_time')->nullable();
            }
            if (! Schema::hasColumn('bookings', 'seating_option_id')) {
                $table->foreignId('seating_option_id')->nullable()->constrained()->nullOnDelete();
            }
            if (! Schema::hasColumn('bookings', 'seating_title')) {
                $table->string('seating_title')->nullable();
            }
            if (! Schema::hasColumn('bookings', 'menu_id')) {
                $table->foreignId('menu_id')->nullable()->constrained()->nullOnDelete();
            }
            if (! Schema::hasColumn('bookings', 'menu_title')) {
                $table->string('menu_title')->nullable();
            }
            if (! Schema::hasColumn('bookings', 'menu_subtotal')) {
                $table->decimal('menu_subtotal', 10, 2)->nullable();
            }
            if (! Schema::hasColumn('bookings', 'comment')) {
                $table->text('comment')->nullable();
            }
            if (! Schema::hasColumn('bookings', 'church_help')) {
                $table->boolean('church_help')->default(false);
            }
            if (! Schema::hasColumn('bookings', 'personal_data_consent')) {
                $table->boolean('personal_data_consent')->default(false);
            }
            if (! Schema::hasColumn('bookings', 'status')) {
                $table->string('status')->default('new');
            }
        });
    }

    public function down(): void
    {
        // This migration is intentionally additive for already-initialized
        // databases. The base table migrations own table removal on rollback.
    }
};
