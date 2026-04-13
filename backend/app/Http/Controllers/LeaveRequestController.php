<?php

namespace App\Http\Controllers;

use App\Models\LeaveRequest;
use Illuminate\Http\Request;
use Telegram\Bot\Laravel\Facades\Telegram;

class LeaveRequestController extends Controller
{
    public function index()
    {
        return LeaveRequest::with('employee')->latest()->get();
    }

    public function approve(Request $request, $id)
    {
        $leave = LeaveRequest::findOrFail($id);
        $leave->update([
            'status' => 'approved',
            'keterangan_admin' => $request->keterangan_admin
        ]);

        $this->notifyEmployee($leave, "✅ Pengajuan cuti Anda telah DISETUJUI.");

        return $leave;
    }

    public function reject(Request $request, $id)
    {
        $leave = LeaveRequest::findOrFail($id);
        $leave->update([
            'status' => 'rejected',
            'keterangan_admin' => $request->keterangan_admin
        ]);

        $this->notifyEmployee($leave, "❌ Pengajuan cuti Anda telah DITOLAK.");

        return $leave;
    }

    public function report(Request $request)
    {
        $query = LeaveRequest::with('employee');

        if ($request->month) {
            $query->whereMonth('tanggal_mulai', $request->month);
        }

        if ($request->employee_id) {
            $query->where('employee_id', $request->employee_id);
        }

        return $query->latest()->get();
    }

    private function notifyEmployee($leave, $message)
    {
        $employee = $leave->employee;
        if ($employee && $employee->telegram_id) {
            try {
                Telegram::sendMessage([
                    'chat_id' => $employee->telegram_id,
                    'text' => "Pemberitahuan Cuti:\n\n{$message}\n\n" .
                              "Tanggal: {$leave->tanggal_mulai} - {$leave->tanggal_selesai}\n" .
                              ($leave->keterangan_admin ? "Catatan: {$leave->keterangan_admin}" : "")
                ]);
            } catch (\Exception $e) {
                // Silently fail if bot fails to send
            }
        }
    }
}
