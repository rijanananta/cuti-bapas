<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function index()
    {
        return Employee::latest()->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nip' => 'required|unique:employees',
            'nama' => 'required',
            'jabatan' => 'required',
            'bagian' => 'required',
            'telegram_id' => 'nullable|unique:employees'
        ]);

        return Employee::create($validated);
    }

    public function show(Employee $employee)
    {
        return $employee;
    }

    public function update(Request $request, Employee $employee)
    {
        $validated = $request->validate([
            'nip' => 'required|unique:employees,nip,' . $employee->id,
            'nama' => 'required',
            'jabatan' => 'required',
            'bagian' => 'required',
            'telegram_id' => 'nullable|unique:employees,telegram_id,' . $employee->id
        ]);

        $employee->update($validated);
        return $employee;
    }

    public function destroy(Employee $employee)
    {
        $employee->delete();
        return response()->json(['message' => 'Employee deleted']);
    }
}
