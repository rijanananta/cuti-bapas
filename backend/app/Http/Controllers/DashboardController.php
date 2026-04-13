<?php

namespace App\Http\Controllers;

use App\Models\LeaveRequest;
use App\Models\Employee;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats()
    {
        return [
            'total_pending' => LeaveRequest::where('status', 'pending')->count(),
            'total_approved' => LeaveRequest::where('status', 'approved')->count(),
            'total_rejected' => LeaveRequest::where('status', 'rejected')->count(),
            'total_employees' => Employee::count(),
            'recent_requests' => LeaveRequest::with('employee')->latest()->limit(5)->get()
        ];
    }
}
