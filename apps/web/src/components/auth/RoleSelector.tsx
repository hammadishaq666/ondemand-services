'use client';

import { Card } from '@/components/ui';

export type AuthRole = 'user' | 'provider';

export interface RoleSelectorProps {
  value: AuthRole;
  onChange: (role: AuthRole) => void;
  error?: string;
  disabled?: boolean;
}

const roles: { value: AuthRole; label: string; description: string; icon: string }[] = [
  { value: 'user', label: 'User', description: 'Book and manage services', icon: '👤' },
  { value: 'provider', label: 'Provider', description: 'Offer and deliver services', icon: '🔧' },
];

export function RoleSelector({ value, onChange, error, disabled }: RoleSelectorProps) {
  return (
    <div className="w-full">
      <p className="mb-3 block text-sm font-medium text-slate-700 dark:text-slate-300">
        I am signing up as
      </p>
      <div className="grid grid-cols-2 gap-3">
        {roles.map((role) => {
          const isSelected = value === role.value;
          return (
            <button
              key={role.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(role.value)}
              className={[
                'rounded-xl border-2 p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                isSelected
                  ? 'border-primary-600 bg-primary-50 dark:border-primary-500 dark:bg-primary-950/40'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-slate-500',
              ].join(' ')}
              aria-pressed={isSelected}
              aria-label={`Select ${role.label}`}
            >
              <span className="text-2xl" role="img" aria-hidden>
                {role.icon}
              </span>
              <p className="mt-2 font-semibold text-slate-900 dark:text-slate-100">
                {role.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {role.description}
              </p>
            </button>
          );
        })}
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
