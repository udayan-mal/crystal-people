import { useState } from 'react';
import { Building2, CheckCircle2, ShieldCheck, UserCheck, Users } from 'lucide-react';
import {
  MANAGER_USER,
  TEAM_EMPLOYEES,
  employeeToAuthUser,
  getInitials,
} from '../data/team';
import type { AuthUser, UserRole } from '../types';

interface LoginViewProps {
  onLogin: (user: AuthUser) => void;
  isSupabaseConnected: boolean;
}

const FEATURED_EMPLOYEE_IDS = ['emp-01', 'emp-02', 'emp-07'];

export function LoginView({ onLogin, isSupabaseConnected }: LoginViewProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('manager');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('emp-01');

  const selectedEmployee =
    TEAM_EMPLOYEES.find((e) => e.id === selectedEmployeeId) ?? TEAM_EMPLOYEES[0];

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'manager') {
      onLogin(MANAGER_USER);
    } else {
      onLogin(employeeToAuthUser(selectedEmployee));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex items-center justify-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Crystal People
            </span>
            <span className="ml-1.5 inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              Lite
            </span>
          </div>
        </div>
        <h1 className="mt-4 text-center text-2xl font-semibold tracking-tight text-slate-900">
          Monthly Performance Check-Ins
        </h1>
        <p className="mt-1.5 text-center text-sm text-slate-600">
          Crystal Group internal portal · 20-member team
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm ring-1 ring-slate-200/80 rounded-2xl sm:px-8">
          <form onSubmit={handleContinue} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Select Role to Sign In
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole('manager')}
                  className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedRole === 'manager'
                      ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <ShieldCheck
                      className={`h-5 w-5 ${
                        selectedRole === 'manager' ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    {selectedRole === 'manager' && (
                      <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                    )}
                  </div>
                  <span className="mt-2.5 text-sm font-semibold text-slate-900">
                    Manager
                  </span>
                  <span className="text-xs text-slate-500">
                    Score & review team
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('employee')}
                  className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedRole === 'employee'
                      ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <Users
                      className={`h-5 w-5 ${
                        selectedRole === 'employee' ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    {selectedRole === 'employee' && (
                      <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                    )}
                  </div>
                  <span className="mt-2.5 text-sm font-semibold text-slate-900">
                    Employee
                  </span>
                  <span className="text-xs text-slate-500">
                    View score timeline
                  </span>
                </button>
              </div>
            </div>

            {selectedRole === 'manager' ? (
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-semibold">
                    AS
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {MANAGER_USER.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {MANAGER_USER.title} · {MANAGER_USER.email}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="employee-select"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Sign in as Employee
                  </label>
                  <select
                    id="employee-select"
                    value={selectedEmployeeId}
                    onChange={(e) => setSelectedEmployeeId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  >
                    {TEAM_EMPLOYEES.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} — {emp.roleTitle} ({emp.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="text-xs text-slate-500 self-center mr-1">
                    Quick pick:
                  </span>
                  {FEATURED_EMPLOYEE_IDS.map((id) => {
                    const emp = TEAM_EMPLOYEES.find((e) => e.id === id);
                    if (!emp) return null;
                    const active = selectedEmployeeId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedEmployeeId(id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <span className="font-semibold">{getInitials(emp.name)}</span>
                        {emp.name.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition cursor-pointer"
            >
              <UserCheck className="h-4 w-4" />
              Continue as{' '}
              {selectedRole === 'manager'
                ? MANAGER_USER.name
                : selectedEmployee.name}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Prototype Auth (No password required)</span>
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                isSupabaseConnected ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isSupabaseConnected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {isSupabaseConnected ? 'Supabase Live' : 'Local Demo Mode'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
