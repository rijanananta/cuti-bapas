<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Telegram\Bot\Laravel\Facades\Telegram;
use App\Models\Employee;
use App\Models\LeaveRequest;
use Illuminate\Support\Facades\Cache;
use Carbon\Carbon;

class TelegramBotController extends Controller
{
    public function handleWebhook(Request $request)
    {
        $update = Telegram::commandsHandler(true);
        $message = $update->getMessage();

        if (!$message) return response()->json(['status' => 'success']);

        $chatId = $message->getChat()->getId();
        $text = $message->getText();

        // Handle Commands first
        if ($text === '/start') {
            return $this->handleStart($chatId);
        } elseif ($text === '/ajukancuti') {
            return $this->startLeaveWizard($chatId);
        } elseif ($text === '/statuscuti') {
            return $this->checkStatus($chatId);
        } elseif ($text === '/riwayatcuti') {
            return $this->checkHistory($chatId);
        }

        // Handle wizard state
        $state = Cache::get("bot_state_{$chatId}");
        if ($state) {
            return $this->processWizard($chatId, $text, $state);
        }

        return $this->sendMenu($chatId, "Halo! Silakan pilih menu di bawah atau ketik /start.");
    }

    private function handleStart($chatId)
    {
        $employee = Employee::where('telegram_id', $chatId)->first();
        
        if ($employee) {
            return $this->sendMenu($chatId, "Selamat datang kembali, {$employee->nama}! Apa yang bisa saya bantu hari ini?");
        }

        Cache::put("bot_state_{$chatId}", 'AWAITING_REGISTRATION_NIP', 600);
        return Telegram::sendMessage([
            'chat_id' => $chatId,
            'text' => "Selamat datang di Bot Cuti Kerja! Sepertinya Anda belum terdaftar.\n\nSilakan masukkan NIP Anda untuk memulai proses pendaftaran:"
        ]);
    }

    private function startLeaveWizard($chatId)
    {
        $employee = Employee::where('telegram_id', $chatId)->first();
        if (!$employee) {
            return $this->handleStart($chatId);
        }

        Cache::put("bot_state_{$chatId}", 'AWAITING_START_DATE', 600);
        return Telegram::sendMessage([
            'chat_id' => $chatId,
            'text' => "🗓️ Mari mulai pengajuan cuti.\n\nMasukkan tanggal mulai cuti (Format: YYYY-MM-DD):"
        ]);
    }

    private function processWizard($chatId, $text, $state)
    {
        switch ($state) {
            case 'AWAITING_REGISTRATION_NIP':
                $employee = Employee::where('nip', $text)->first();
                if ($employee) {
                    if ($employee->telegram_id) {
                        return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "NIP ini sudah terdaftar dengan akun Telegram lain."]);
                    }
                    $employee->update(['telegram_id' => $chatId]);
                    Cache::forget("bot_state_{$chatId}");
                    return $this->sendMenu($chatId, "Pendaftaran berhasil! Halo {$employee->nama}, sekarang Anda bisa mengajukan cuti.");
                }
                return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "NIP tidak ditemukan. Pastikan Admin sudah memasukkan data Anda ke sistem.\n\nSilakan masukkan NIP yang benar:"]);

            case 'AWAITING_START_DATE':
                if (!$this->isValidDate($text)) {
                    return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "Format tanggal salah. Gunakan YYYY-MM-DD (Contoh: 2026-04-10):"]);
                }
                Cache::put("leave_data_{$chatId}", ['tanggal_mulai' => $text], 600);
                Cache::put("bot_state_{$chatId}", 'AWAITING_END_DATE', 600);
                return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "Masukkan tanggal selesai cuti (Format: YYYY-MM-DD):"]);

            case 'AWAITING_END_DATE':
                if (!$this->isValidDate($text)) {
                    return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "Format tanggal salah. Gunakan YYYY-MM-DD:"]);
                }
                $data = Cache::get("leave_data_{$chatId}");
                if (Carbon::parse($text)->lt(Carbon::parse($data['tanggal_mulai']))) {
                    return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "Tanggal selesai tidak boleh sebelum tanggal mulai. Masukkan kembali:"]);
                }
                $data['tanggal_selesai'] = $text;
                Cache::put("leave_data_{$chatId}", $data, 600);
                Cache::put("bot_state_{$chatId}", 'AWAITING_TYPE', 600);
                return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "Pilih jenis cuti (Tuliskan: Cuti Tahunan, Sakit, Alasan Penting, dll):"]);

            case 'AWAITING_TYPE':
                $data = Cache::get("leave_data_{$chatId}");
                $data['jenis_cuti'] = $text;
                Cache::put("leave_data_{$chatId}", $data, 600);
                Cache::put("bot_state_{$chatId}", 'AWAITING_REASON', 600);
                return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "Berikan alasan singkat untuk cuti Anda:"]);

            case 'AWAITING_REASON':
                $data = Cache::get("leave_data_{$chatId}");
                $data['alasan'] = $text;
                $employee = Employee::where('telegram_id', $chatId)->first();
                
                LeaveRequest::create([
                    'employee_id' => $employee->id,
                    'tanggal_mulai' => $data['tanggal_mulai'],
                    'tanggal_selesai' => $data['tanggal_selesai'],
                    'jenis_cuti' => $data['jenis_cuti'],
                    'alasan' => $data['alasan'],
                    'status' => 'pending'
                ]);

                Cache::forget("bot_state_{$chatId}");
                Cache::forget("leave_data_{$chatId}");

                return $this->sendMenu($chatId, "✅ Pengajuan cuti berhasil dikirim! Admin akan segera meninjau pengajuan Anda.");

            default:
                Cache::forget("bot_state_{$chatId}");
                return $this->sendMenu($chatId, "Terjadi kesalahan state. Silakan coba lagi.");
        }
    }

    private function checkStatus($chatId)
    {
        $employee = Employee::where('telegram_id', $chatId)->first();
        if (!$employee) return $this->handleStart($chatId);

        $latest = LeaveRequest::where('employee_id', $employee->id)->latest()->first();
        if (!$latest) {
            return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "Anda belum pernah mengajukan cuti."]);
        }

        $statusText = [
            'pending' => '⏳ Menunggu Persetujuan',
            'approved' => '✅ Disetujui',
            'rejected' => '❌ Ditolak'
        ];

        $text = "ℹ️ Status Pengajuan Terakhir:\n\n" .
                "Tanggal: {$latest->tanggal_mulai} s/d {$latest->tanggal_selesai}\n" .
                "Jenis: {$latest->jenis_cuti}\n" .
                "Status: " . ($statusText[$latest->status] ?? $latest->status);
        
        if ($latest->keterangan_admin) {
            $text .= "\nCatatan Admin: {$latest->keterangan_admin}";
        }

        return Telegram::sendMessage(['chat_id' => $chatId, 'text' => $text]);
    }

    private function checkHistory($chatId)
    {
        $employee = Employee::where('telegram_id', $chatId)->first();
        if (!$employee) return $this->handleStart($chatId);

        $history = LeaveRequest::where('employee_id', $employee->id)->latest()->limit(5)->get();
        if ($history->isEmpty()) {
            return Telegram::sendMessage(['chat_id' => $chatId, 'text' => "Riwayat cuti Anda kosong."]);
        }

        $text = "📜 Riwayat Cuti Anda (5 Terakhir):\n\n";
        foreach ($history as $idx => $item) {
            $status = $item->status === 'approved' ? '✅' : ($item->status === 'rejected' ? '❌' : '⏳');
            $text .= ($idx + 1) . ". {$item->tanggal_mulai} - {$item->tanggal_selesai}\n   Status: {$status} " . ucfirst($item->status) . "\n\n";
        }

        return Telegram::sendMessage(['chat_id' => $chatId, 'text' => $text]);
    }

    private function sendMenu($chatId, $message)
    {
        $keyboard = [
            ['Ajukan Cuti 📝'],
            ['Cek Status ℹ️', 'Riwayat Cuti 📜']
        ];

        return Telegram::sendMessage([
            'chat_id' => $chatId,
            'text' => $message,
            'reply_markup' => json_encode([
                'keyboard' => $keyboard,
                'resize_keyboard' => true,
                'one_time_keyboard' => false
            ])
        ]);
    }

    private function isValidDate($date, $format = 'Y-m-d')
    {
        $d = Carbon::createFromFormat($format, $date);
        return $d && $d->format($format) === $date;
    }
}
