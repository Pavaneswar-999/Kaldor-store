import { useQuery } from '@tanstack/react-query';
import { ArrowRight, KeyRound, LogOut, Shield, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { cn, formatUsd } from '@/lib/utils';
import { useStore } from '@/stores/useStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const user = useStore((s) => s.user);
  const setAuth = useStore((s) => s.setAuth);
  const logout = useStore((s) => s.logout);
  const pushToast = useStore((s) => s.pushToast);

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    document.title = user ? 'Account — KALDOR' : 'Sign In — KALDOR';
  }, [user]);

  const { data: myOrdersData } = useQuery({
    queryKey: ['my-orders', user?.id],
    queryFn: () => api.getMyOrders(),
    enabled: Boolean(user),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res =
        tab === 'login'
          ? await api.login({ email: email.trim(), password })
          : await api.register({ name: name.trim(), email: email.trim(), password });

      await setAuth(res.token, res.user);
      pushToast({
        title: `Welcome, ${res.user.name}`,
        detail: res.user.role === 'admin' ? 'Admin Studio unlocked' : 'Archive session active',
        tone: 'cedar',
      });
      if (res.user.role === 'admin') {
        navigate('/admin');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    const orders = myOrdersData?.orders ?? [];
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFDAD0] pb-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#9E5A38] uppercase">
              CLIENT LEDGER · {user.role.toUpperCase()}
            </p>
            <h1 className="font-display-wide mt-1 text-3xl font-bold uppercase">
              {user.name}
            </h1>
            <p className="font-mono text-xs text-[#66615B]">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="ticket-notched inline-flex min-h-[44px] items-center gap-2 bg-[#9E5A38] px-5 py-2.5 font-mono text-xs font-semibold tracking-[0.14em] text-[#FFFFFF] uppercase"
              >
                <Shield className="h-4 w-4" aria-hidden="true" />
                Open Admin Studio
              </Link>
            )}
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[#151413] bg-[#FFFFFF] px-4 font-mono text-xs uppercase hover:bg-[#151413] hover:text-[#F7F5F0]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>

        <section className="mt-10">
          <h2 className="font-mono text-xs font-semibold tracking-[0.16em] uppercase">
            Order History [{orders.length}]
          </h2>
          {orders.length === 0 ? (
            <div className="mt-4 border border-[#DFDAD0] bg-[#EFECE5] p-8">
              <p className="text-sm text-[#66615B]">No orders recorded under this account yet.</p>
              <Link
                to="/shop"
                className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase underline underline-offset-4"
              >
                Browse Archive
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#DFDAD0] border border-[#DFDAD0] bg-[#FFFFFF]">
              {orders.map((ord) => (
                <div
                  key={ord.orderNumber}
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div>
                    <p className="font-mono text-sm font-bold tabular-nums">{ord.orderNumber}</p>
                    <p className="mt-0.5 font-mono text-xs text-[#66615B] uppercase">
                      {ord.items.length} piece(s) · Status: {ord.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm font-bold tabular-nums">
                      {formatUsd(ord.total)}
                    </span>
                    <Link
                      to={`/track/${ord.orderNumber}`}
                      className="border border-[#151413] px-3.5 py-2 font-mono text-[11px] uppercase hover:bg-[#151413] hover:text-[#F7F5F0]"
                    >
                      Track
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-14 md:py-20">
      <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex border-b border-[#DFDAD0] pb-4">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setErrorMsg('');
            }}
            className={cn(
              'flex-1 cursor-pointer pb-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase',
              tab === 'login'
                ? 'border-b-2 border-[#151413] text-[#151413]'
                : 'text-[#66615B]'
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setErrorMsg('');
            }}
            className={cn(
              'flex-1 cursor-pointer pb-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase',
              tab === 'register'
                ? 'border-b-2 border-[#151413] text-[#151413]'
                : 'text-[#66615B]'
            )}
          >
            Create Account
          </button>
        </div>

        {/* Demo Credential Helper Bar */}
        {tab === 'login' && (
          <div className="mt-5 border border-[#DFDAD0] bg-[#EFECE5] p-3.5">
            <p className="font-mono text-[10px] tracking-[0.14em] text-[#66615B] uppercase">
              Demo Credentials (Local Seeded Accounts)
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@kaldor.studio');
                  setPassword('Admin@1234');
                }}
                className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 border border-[#151413] bg-[#151413] px-3 font-mono text-[10px] tracking-[0.1em] text-[#F7F5F0] uppercase hover:bg-[#9E5A38] hover:border-[#9E5A38]"
              >
                <KeyRound className="h-3 w-3" aria-hidden="true" />
                Fill Demo Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('demo@kaldor.studio');
                  setPassword('Customer@1234');
                }}
                className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 border border-[#151413] bg-[#FFFFFF] px-3 font-mono text-[10px] tracking-[0.1em] text-[#151413] uppercase hover:bg-[#F7F5F0]"
              >
                <UserCheck className="h-3 w-3" aria-hidden="true" />
                Fill Demo Customer
              </button>
            </div>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="mt-4 border border-[#9E5A38] bg-[#9E5A38]/10 px-3.5 py-2.5 font-mono text-xs text-[#9E5A38]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {tab === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block font-mono text-[11px] text-[#66615B] uppercase">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block font-mono text-[11px] text-[#66615B] uppercase">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block font-mono text-[11px] text-[#66615B] uppercase">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="ticket-notched flex min-h-[48px] w-full cursor-pointer items-center justify-center bg-[#151413] px-6 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase transition-colors hover:bg-[#9E5A38] disabled:opacity-60"
          >
            {submitting
              ? 'Authenticating...'
              : tab === 'login'
                ? 'Sign In to Atelier'
                : 'Register Client Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
