import logging
import mysql.connector
from datetime import datetime
from telegram import Update, ReplyKeyboardMarkup, ReplyKeyboardRemove
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    MessageHandler,
    filters,
    ContextTypes,
    ConversationHandler,
)

# Konfigurasi Token & Database
TOKEN = "8615741701:AAGXRSnbT08Fn2bKbJ4fqa5aQ5w79ZNZiSg"
DB_CONFIG = {
    'host': '127.0.0.1',
    'user': 'root',
    'password': '',
    'database': 'cuti_db',
    'port': '3306'
}

# Logger
logging.basicConfig(format='%(asctime)s - %(name)s - %(levelname)s - %(message)s', level=logging.INFO)

# State Percakapan
NIP, START_DATE, END_DATE, TYPE, REASON = range(5)

# Fungsi Koneksi Database
def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user = update.effective_user
    await update.message.reply_text(
        f"Halo {user.first_name}! Selamat datang di Layanan Mandiri Bapas Kelas I Pekanbaru.\n\n"
        "Gunakan perintah berikut:\n"
        "/cuti - Mulai pengajuan cuti baru\n"
        "/status - Cek status pengajuan Anda\n"
        "/cancel - Batalkan proses saat ini"
    )

# --- FLOW PENGAJUAN CUTI ---

async def request_cuti(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("Silakan masukkan NIP Anda untuk validasi data:")
    return NIP

async def process_nip(update: Update, context: ContextTypes.DEFAULT_TYPE):
    nip = update.message.text
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, nama FROM employees WHERE nip = %s", (nip,))
        employee = cursor.fetchone()
        
        if not employee:
            await update.message.reply_text("NIP tidak ditemukan. Silakan masukkan NIP yang valid atau hubungi Tata Usaha.")
            return NIP
        
        context.user_data['employee_id'] = employee['id']
        context.user_data['nama'] = employee['nama']
        
        await update.message.reply_text(
            f"Data ditemukan: *{employee['nama']}*\n\n"
            "Kapan tanggal MULAI cuti Anda? (Format: YYYY-MM-DD)\n"
            "Contoh: 2026-04-10",
            parse_mode='Markdown'
        )
        return START_DATE
    except Exception as e:
        await update.message.reply_text(f"Terjadi kesalahan koneksi database: {str(e)}")
        return ConversationHandler.END
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

async def process_start_date(update: Update, context: ContextTypes.DEFAULT_TYPE):
    date_text = update.message.text
    try:
        datetime.strptime(date_text, '%Y-%m-%d')
        context.user_data['start_date'] = date_text
        await update.message.reply_text("Kapan tanggal SELESAI cuti Anda? (Format: YYYY-MM-DD)")
        return END_DATE
    except ValueError:
        await update.message.reply_text("Format tanggal salah. Gunakan YYYY-MM-DD (Contoh: 2026-04-15):")
        return START_DATE

async def process_end_date(update: Update, context: ContextTypes.DEFAULT_TYPE):
    date_text = update.message.text
    try:
        datetime.strptime(date_text, '%Y-%m-%d')
        context.user_data['end_date'] = date_text
        
        reply_keyboard = [['Cuti Tahunan', 'Cuti Sakit'], ['Cuti Alasan Penting', 'Cuti Melahirkan'], ['Cuti diluar Tanggungan Negara']]
        await update.message.reply_text(
            "Pilih Jenis Cuti Anda:",
            reply_markup=ReplyKeyboardMarkup(reply_keyboard, one_time_keyboard=True, resize_keyboard=True)
        )
        return TYPE
    except ValueError:
        await update.message.reply_text("Format tanggal salah. Gunakan YYYY-MM-DD:")
        return END_DATE

async def process_type(update: Update, context: ContextTypes.DEFAULT_TYPE):
    context.user_data['type'] = update.message.text
    await update.message.reply_text("Sila tuliskan ALASAN pengajuan cuti Anda:", reply_markup=ReplyKeyboardRemove())
    return REASON

async def finish_cuti(update: Update, context: ContextTypes.DEFAULT_TYPE):
    reason = update.message.text
    data = context.user_data
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
            INSERT INTO leave_requests (employee_id, tanggal_mulai, tanggal_selesai, jenis_cuti, alasan, status, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, 'pending', NOW(), NOW())
        """
        values = (data['employee_id'], data['start_date'], data['end_date'], data['type'], reason)
        cursor.execute(query, values)
        conn.commit()
        
        await update.message.reply_text(
            "✅ *PENGAJUAN BERHASIL!*\n\n"
            f"Nama: {data['nama']}\n"
            f"Jenis: {data['type']}\n"
            f"Periode: {data['start_date']} s/d {data['end_date']}\n\n"
            "Permohonan Anda sedang dalam status *PENDING*. Pantau terus melalui perintah /status.",
            parse_mode='Markdown'
        )
    except Exception as e:
        await update.message.reply_text(f"Gagal menyimpan data ke sistem: {str(e)}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()
            
    return ConversationHandler.END

async def cancel(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("Proses pengajuan dibatalkan.", reply_markup=ReplyKeyboardRemove())
    return ConversationHandler.END

# --- FITUR STATUS ---

async def status(update: Update, context: ContextTypes.DEFAULT_TYPE):
    # Untuk kemudahan, kita minta NIP lagi atau bisa disimpan di session jika perlu
    if len(context.args) == 0:
        await update.message.reply_text("Gunakan format: /status [NIP]\nContoh: /status 123456")
        return

    nip = context.args[0]
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        query = """
            SELECT lr.tanggal_mulai, lr.jenis_cuti, lr.status 
            FROM leave_requests lr
            JOIN employees e ON lr.employee_id = e.id
            WHERE e.nip = %s
            ORDER BY lr.created_at DESC LIMIT 3
        """
        cursor.execute(query, (nip,))
        rows = cursor.fetchall()
        
        if not rows:
            await update.message.reply_text("Tidak ditemukan riwayat pengajuan untuk NIP tersebut.")
            return

        text = f"📋 *Status Pengajuan (NIP: {nip})*\n\n"
        for row in rows:
            status_emoji = "⏳" if row['status'] == 'pending' else "✅" if row['status'] == 'approved' else "❌"
            text += f"{status_emoji} {row['jenis_cuti']} ({row['tanggal_mulai']}) - *{row['status'].upper()}*\n"
        
        await update.message.reply_text(text, parse_mode='Markdown')
    except Exception as e:
        await update.message.reply_text(f"Terjadi kesalahan: {str(e)}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == '__main__':
    app = ApplicationBuilder().token(TOKEN).build()

    # Conversation Handler untuk /cuti
    cuti_handler = ConversationHandler(
        entry_points=[CommandHandler('cuti', request_cuti)],
        states={
            NIP: [MessageHandler(filters.TEXT & (~filters.COMMAND), process_nip)],
            START_DATE: [MessageHandler(filters.TEXT & (~filters.COMMAND), process_start_date)],
            END_DATE: [MessageHandler(filters.TEXT & (~filters.COMMAND), process_end_date)],
            TYPE: [MessageHandler(filters.TEXT & (~filters.COMMAND), process_type)],
            REASON: [MessageHandler(filters.TEXT & (~filters.COMMAND), finish_cuti)],
        },
        fallbacks=[CommandHandler('cancel', cancel)],
    )

    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("status", status))
    app.add_handler(cuti_handler)

    print("Bot Bapas is running...")
    app.run_polling()
