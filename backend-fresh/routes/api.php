<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\PasswordController;
use App\Http\Controllers\User\ProfileController;
use App\Http\Controllers\User\RescueController as UserRescueController;
use App\Http\Controllers\User\NotificationController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\CitizenController;
use App\Http\Controllers\Admin\RescueController as AdminRescueController;
use App\Http\Controllers\Admin\EvacuationController;
use App\Http\Controllers\Admin\TeamController;
use App\Http\Controllers\Admin\AnnouncementController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\HighlightController;
use App\Http\Controllers\Tracking\LocationController;
use App\Http\Controllers\Tracking\MapController;

// Public routes
Route::get('/highlights', [HighlightController::class, 'public']);
Route::post('/auth/register', [RegisterController::class, 'register']);
Route::post('/auth/login', [LoginController::class, 'login']);
Route::post('/auth/forgot-password', [PasswordController::class, 'forgotPassword']);
Route::post('/auth/reset-password', [PasswordController::class, 'resetPassword']);
Route::get('/public/stats', [DashboardController::class, 'publicStats']);

Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout', [LogoutController::class, 'logout']);
    Route::get('/auth/me', [LoginController::class, 'me']);

    // User Profile
    Route::get('/user/profile', [ProfileController::class, 'show']);
    Route::put('/user/profile', [ProfileController::class, 'update']);
    Route::post('/user/avatar', [ProfileController::class, 'uploadAvatar']);
    Route::delete('/user/avatar', [ProfileController::class, 'deleteAvatar']);

    // Location Tracking
    Route::post('/tracking/location', [LocationController::class, 'update']);

    // Rescue (User)
    Route::post('/rescue/request', [UserRescueController::class, 'store']);
    Route::get('/rescue/my-requests', [UserRescueController::class, 'index']);
    Route::get('/rescue/{id}', [UserRescueController::class, 'show']);
    Route::post('/rescue/{id}/cancel', [UserRescueController::class, 'cancel']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllRead']);

    // Map (accessible to all authenticated users)
    Route::get('/map/live', [MapController::class, 'live']);
    Route::get('/map/evacuation-centers', [MapController::class, 'evacuationCenters']);

    // Admin only routes
    Route::middleware('role:admin')->group(function () {

        // Dashboard
        Route::get('/admin/dashboard', [DashboardController::class, 'index']);

        // Citizens
        Route::get('/admin/citizens', [CitizenController::class, 'index']);
        Route::post('/admin/citizens', [CitizenController::class, 'store']);
        Route::get('/admin/citizens/{id}', [CitizenController::class, 'show']);
        Route::put('/admin/citizens/{id}', [CitizenController::class, 'update']);
        Route::delete('/admin/citizens/{id}', [CitizenController::class, 'destroy']);

        // Rescue Requests
        Route::get('/admin/rescue-requests', [AdminRescueController::class, 'index']);
        Route::get('/admin/rescue-requests/{id}', [AdminRescueController::class, 'show']);
        Route::put('/admin/rescue-requests/{id}', [AdminRescueController::class, 'update']);
        Route::post('/admin/rescue-requests/{id}/assign', [AdminRescueController::class, 'assign']);
        Route::post('/admin/rescue-requests/{id}/complete', [AdminRescueController::class, 'complete']);
        Route::post('/admin/rescue-requests/{id}/cancel', [AdminRescueController::class, 'cancel']);

        // Evacuation Centers
        Route::apiResource('/admin/evacuation-centers', EvacuationController::class);
        Route::post('/admin/evacuation-centers/{id}/update-occupancy', [EvacuationController::class, 'updateOccupancy']);

        // Rescue Teams
        Route::get('/admin/teams/available-users', [TeamController::class, 'availableUsers']);
        Route::apiResource('/admin/teams', TeamController::class);
        Route::post('/admin/teams/{id}/location', [TeamController::class, 'updateLocation']);
        Route::get('/admin/teams/{id}/members', [TeamController::class, 'members']);
        Route::post('/admin/teams/{id}/members', [TeamController::class, 'addMember']);
        Route::delete('/admin/teams/{id}/members/{userId}', [TeamController::class, 'removeMember']);

        // Announcements
        Route::apiResource('/admin/announcements', AnnouncementController::class);
        Route::post('/admin/announcements/{id}/publish', [AnnouncementController::class, 'publish']);
        Route::post('/admin/announcements/{id}/broadcast', [AnnouncementController::class, 'broadcast']);

        // Reports
        Route::get('/admin/reports/rescue-analytics', [ReportController::class, 'rescueAnalytics']);
        Route::get('/admin/reports/daily-emergencies', [ReportController::class, 'dailyEmergencies']);
        Route::get('/admin/reports/registrations', [ReportController::class, 'userRegistrations']);
        Route::get('/admin/reports/rescue-per-team', [ReportController::class, 'rescuePerTeam']);

        // Highlights / News
        Route::get('/admin/highlights', [HighlightController::class, 'index']);
        Route::post('/admin/highlights', [HighlightController::class, 'store']);
        Route::put('/admin/highlights/{id}', [HighlightController::class, 'update']);
        Route::patch('/admin/highlights/{id}', [HighlightController::class, 'update']);
        Route::delete('/admin/highlights/{id}', [HighlightController::class, 'destroy']);
        Route::patch('/admin/highlights/{id}/toggle-active', [HighlightController::class, 'toggleActive']);
    });
});
