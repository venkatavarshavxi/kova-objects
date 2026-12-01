import {Lock, LogOut, UserCheck, UserPlus, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {DemoUser, PendingGateAction} from '../types/store';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: DemoUser | null;
  pendingAction: PendingGateAction | null;
  onAuthSuccess: (user: DemoUser) => void;
  onLogout: () => void;
}

interface StoredAccount {
  id: string;
  fullName: string;
  email: string;
  password: string;
  createdAt: string;
}

const ACCOUNTS_KEY = 'kova_demo_accounts_v1';

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function AuthModal({
  open,
  onClose,
  currentUser,
  pendingAction,
  onAuthSuccess,
  onLogout,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setError(null);
      setPassword('');
    }
  }, [open, mode]);

  if (!open) return null;

  function handleQuickDemoLogin() {
    const demoUser: DemoUser = {
      id: 'demo-user-01',
      fullName: 'Arjun Reddy',
      email: 'arjun.reddy@example.com',
      createdAt: new Date().toISOString(),
    };
    onAuthSuccess(demoUser);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters for the demo.');
      return;
    }

    const accounts = loadAccounts();

    if (mode === 'signup') {
      const cleanedName = fullName.trim();
      if (cleanedName.length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (accounts.some((acc) => acc.email === normalizedEmail)) {
        setError('An account with this email already exists. Switch to Sign In.');
        return;
      }
      const newAcc: StoredAccount = {
        id: `usr_${Date.now()}`,
        fullName: cleanedName,
        email: normalizedEmail,
        password: password.trim(),
        createdAt: new Date().toISOString(),
      };
      saveAccounts([...accounts, newAcc]);
      onAuthSuccess({
        id: newAcc.id,
        fullName: newAcc.fullName,
        email: newAcc.email,
        createdAt: newAcc.createdAt,
      });
      return;
    }

    // Login mode
    const existing = accounts.find((acc) => acc.email === normalizedEmail);
    if (!existing) {
      setError('No demo account found for this email. Create an account or use Quick Demo Sign In.');
      return;
    }
    if (existing.password !== password.trim()) {
      setError('Incorrect password. Try again or create a new demo account.');
      return;
    }
    onAuthSuccess({
      id: existing.id,
      fullName: existing.fullName,
      email: existing.email,
      createdAt: existing.createdAt,
    });
  }

  const gateBannerText =
    pendingAction?.type === 'wishlist'
      ? 'Sign in or create an account to save items to your Wishlist.'
      : pendingAction?.type === 'cart'
        ? 'Sign in or create an account to add items to your Shopping Bag.'
        : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Account"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl max-w-md w-full overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-slate-900" />
            <h2 className="text-base font-semibold text-slate-900">
              {currentUser ? 'Customer Account' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {currentUser ? (
          <div className="p-6 space-y-5">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-semibold">
                {currentUser.fullName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{currentUser.fullName}</p>
                <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Signed in to KOVA Objects demo session. Your bag, wishlist, reviews, and order
              receipts stay synced locally in this browser.
            </p>

            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full py-2.5 px-4 border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {gateBannerText && (
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900">
                {gateBannerText}
              </div>
            )}

            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Arjun Reddy"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (min 4 chars)"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {mode === 'signup' ? (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Account &amp; Continue</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Sign In &amp; Continue</span>
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleQuickDemoLogin}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200/80 text-slate-900 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                One-Click Demo Customer Login (Arjun Reddy)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
