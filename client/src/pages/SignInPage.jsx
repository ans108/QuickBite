import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, ArrowLeft, ShoppingBag, ShieldCheck } from 'lucide-react';
import QuickBiteLogo from '../components/QuickBiteLogo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function SignInPage({ defaultTab = 'login' }) {
  const { user, loading, login, register } = useAuth();
  const { itemCount, setIsCartOpen } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(defaultTab);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inlineError, setInlineError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectFrom = location.state?.from;
  const openCartAfterLogin = Boolean(location.state?.openCartAfterLogin);

  useEffect(() => {
    setMode(defaultTab);
    setInlineError('');
  }, [defaultTab]);

  const resolvePostAuthRoute = (signedUser) => {
    if (openCartAfterLogin) {
      return '/';
    }
    if (signedUser?.role === 'admin') {
      return redirectFrom && redirectFrom.startsWith('/admin') ? redirectFrom : '/admin';
    }
    if (
      !redirectFrom ||
      redirectFrom === '/signin' ||
      redirectFrom === '/signup' ||
      redirectFrom.startsWith('/admin')
    ) {
      return '/';
    }
    return redirectFrom;
  };

  // If already logged in, navigate directly to safe destination
  useEffect(() => {
    if (loading || !user) return;
    if (openCartAfterLogin) {
      setIsCartOpen(true);
    }
    navigate(resolvePostAuthRoute(user), { replace: true });
  }, [user, loading, openCartAfterLogin, redirectFrom, navigate, setIsCartOpen]);

  const validateForm = () => {
    const emailTrim = email.trim();
    if (mode === 'register' && name.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setInlineError(validationError);
      showToast(validationError, 'error');
      return;
    }

    setInlineError('');
    setSubmitting(true);
    try {
      let signedUser;
      if (mode === 'register') {
        signedUser = await register({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        });
        showToast(`Welcome to QuickBite, ${signedUser.name}!`, 'success');
      } else {
        signedUser = await login(email.trim(), password);
        showToast(`Signed in as ${signedUser.name}`, 'success');
      }

      if (openCartAfterLogin) {
        setIsCartOpen(true);
      }
      navigate(resolvePostAuthRoute(signedUser), { replace: true });
    } catch (error) {
      const msg = error?.response?.data?.message || 'Authentication failed. Please try again.';
      setInlineError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const isRegister = mode === 'register';

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-between px-4 py-6 sm:py-8">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#0078AE] hover:underline mb-4 sm:mb-6 py-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Menu
        </Link>

        <div className="bg-white rounded-3xl border border-gray-200 shadow-card overflow-hidden animate-fade-up">
          {/* Header with Logo */}
          <div className="px-6 pt-7 pb-5 text-center border-b border-gray-100 bg-white">
            <div className="flex justify-center mb-3">
              <QuickBiteLogo size="lg" showTagline />
            </div>
            <h1 className="text-xl font-black uppercase tracking-tight text-[#1A1A1A]">
              {isRegister ? 'Create Your Account' : 'Sign In to QuickBite'}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              {openCartAfterLogin && itemCount > 0
                ? `Sign in to proceed to checkout with your ${itemCount} ${
                    itemCount === 1 ? 'item' : 'items'
                  }.`
                : 'Order hot pizza, manage saved addresses & track orders live.'}
            </p>

            {openCartAfterLogin && itemCount > 0 && (
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F3FA] text-[#0078AE] text-[11px] font-extrabold">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>
                  {itemCount} {itemCount === 1 ? 'item' : 'items'} saved in your cart
                </span>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 border-b border-gray-200 bg-[#F8F9FA]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setInlineError('');
                navigate('/signin', { state: location.state, replace: true });
              }}
              className={`py-3.5 text-xs font-black uppercase tracking-wider transition-colors ${
                !isRegister
                  ? 'bg-white text-[#0078AE] border-b-2 border-[#0078AE]'
                  : 'text-gray-500 hover:text-[#1A1A1A]'
              }`}
              data-testid="signin-tab-btn"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setInlineError('');
                navigate('/signup', { state: location.state, replace: true });
              }}
              className={`py-3.5 text-xs font-black uppercase tracking-wider transition-colors ${
                isRegister
                  ? 'bg-white text-[#0078AE] border-b-2 border-[#0078AE]'
                  : 'text-gray-500 hover:text-[#1A1A1A]'
              }`}
              data-testid="signup-tab-btn"
            >
              Create Account
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
            {inlineError && (
              <div
                className="p-3 rounded-xl bg-red-50 border border-[#E31837]/30 text-xs font-bold text-[#E31837]"
                role="alert"
              >
                {inlineError}
              </div>
            )}

            {isRegister && (
              <>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-gray-600 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ayesha Khan"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm"
                      data-testid="auth-name-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-gray-600 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm"
                      data-testid="auth-phone-input"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-gray-600 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm"
                  data-testid="auth-email-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-gray-600 mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm"
                  data-testid="auth-password-input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] py-3.5 rounded-xl bg-[#0078AE] hover:bg-[#006290] disabled:opacity-60 text-white font-black text-sm uppercase tracking-wider shadow-md transition-colors active:scale-[0.99]"
              data-testid="auth-submit-btn"
            >
              {submitting
                ? 'PLEASE WAIT...'
                : isRegister
                ? 'CREATE ACCOUNT'
                : 'SIGN IN'}
            </button>

            {!isRegister && (
              <div className="pt-4 border-t border-gray-100 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0078AE]" />
                  Quick Demo Accounts
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('user@quickbite.pk');
                      setPassword('user123');
                      setInlineError('');
                    }}
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] hover:bg-[#E6F3FA] text-[#0078AE] text-xs font-bold border border-gray-200 text-left transition-colors"
                  >
                    <span className="block font-extrabold">Customer Demo</span>
                    <span className="text-[10px] text-gray-500">user@quickbite.pk</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('admin@quickbite.pk');
                      setPassword('admin123');
                      setInlineError('');
                    }}
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] hover:bg-red-50 text-[#E31837] text-xs font-bold border border-gray-200 text-left transition-colors"
                  >
                    <span className="block font-extrabold">Admin Demo</span>
                    <span className="text-[10px] text-gray-500">admin@quickbite.pk</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      <p className="text-center text-[11px] font-semibold text-gray-400 mt-8">
        &copy; {new Date().getFullYear()} QuickBite Pakistan. Safe &amp; fast checkout.
      </p>
    </div>
  );
}
