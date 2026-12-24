<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    // جلب notifications تاع المستخدم الحالي
    public function index(Request $request)
    {
        $notifications = Notification::where(
            'user_id',
            $request->user()->id
        )
        ->orderBy('created_at', 'desc')
        ->get();

        return response()->json($notifications);
    }

    // تعليم notification واحدة كمقروءة
    public function markAsRead(Request $request, $id)
    {
        $notification = Notification::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$notification) {
            return response()->json([
                'message' => 'Notification introuvable'
            ], 404);
        }

        $notification->lu = true;
        $notification->save();

        return response()->json([
            'message' => 'Notification marquée comme lue'
        ]);
    }

    // تعليم كل notifications كمقروءة
    public function markAllAsRead(Request $request)
    {
        Notification::where('user_id', $request->user()->id)
            ->where('lu', false)
            ->update([
                'lu' => true
            ]);

        return response()->json([
            'message' => 'Toutes les notifications ont été marquées comme lues'
        ]);
    }
}