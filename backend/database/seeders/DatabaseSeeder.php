<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        \App\Models\User::factory()->create([
            'name' => 'Admin Bapas',
            'email' => 'admin@bapas.com',
            'password' => \Illuminate\Support\Facades\Hash::make('admin123'),
        ]);

        \App\Models\Employee::create([
            'nip' => '123456',
            'nama' => 'Budi Santoso',
            'jabatan' => 'Staff Administrasi',
            'bagian' => 'Tata Usaha',
        ]);

        \App\Models\Employee::create([
            'nip' => '654321',
            'nama' => 'Siti Aminah',
            'jabatan' => 'Fungsional',
            'bagian' => 'Bimbingan Klien Dewasa',
        ]);
    }
}
