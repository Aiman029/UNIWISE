<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    /**
     * Display list of users with search and filters (SRS Figure 3.2.1.6.2).
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search');
        $role = $request->input('role');
        $status = $request->input('status');

        $query = User::query();

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($role && $role !== 'all') {
            $query->where('role', $role);
        }

        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        $users = $query->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'filters' => [
                'search' => $search ?? '',
                'role' => $role ?? 'all',
                'status' => $status ?? 'all',
            ],
        ]);
    }

    /**
     * Update user details (SRS Figure 3.2.1.6.4).
     */
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'role' => ['required', 'in:user,admin'],
        ]);

        $previousRole = $user->role;
        $user->forceFill([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
        ])->save();

        if ($previousRole !== $validated['role']) {
            Log::warning('Admin updated user role.', [
                'admin_id' => $request->user()?->id,
                'target_user_id' => $user->id,
                'from_role' => $previousRole,
                'to_role' => $validated['role'],
                'ip' => $request->ip(),
            ]);
        }

        return redirect()->back()->with('success', 'MAKLUMAT PENGGUNA BERJAYA DIKEMASKINI');
    }

    /**
     * Toggle user account status between active and deactivated (SRS Figure 3.2.1.6.6).
     */
    public function toggleStatus(Request $request, User $user)
    {
        // Prevent admin from deactivating their own active account
        if ($user->id === auth()->id()) {
            return redirect()->back()->withErrors([
                'error' => 'Anda tidak boleh menyahaktifkan akaun pentadbir anda sendiri.',
            ]);
        }

        $newStatus = $user->status === 'active' ? 'deactivated' : 'active';
        $user->forceFill(['status' => $newStatus])->save();

        // Revoke all active database sessions immediately when deactivating a user
        if ($newStatus === 'deactivated' && Schema::hasTable('sessions')) {
            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        Log::warning('Admin toggled user account status.', [
            'admin_id' => $request->user()?->id,
            'target_user_id' => $user->id,
            'new_status' => $newStatus,
            'ip' => $request->ip(),
        ]);

        $msg = $newStatus === 'deactivated' 
            ? 'AKAUN BERJAYA DINYAHAKTIFKAN' 
            : 'AKAUN BERJAYA DIAKTIFKAN';

        return redirect()->back()->with('success', $msg);
    }
}
