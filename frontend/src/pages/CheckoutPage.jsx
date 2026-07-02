import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CreditCard, Lock, Calendar, MapPin, Ticket } from 'lucide-react';
import Layout from '../components/Layout';
import Input from '../components/ui/Input';
import { LoadingSpinner } from '../components/ui/Loading';
import { api } from '../lib/api';

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatCardNumber(val) {
  return val.replace(/\D/g, '').substring(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(val) {
  const digits = val.replace(/\D/g, '').substring(0, 4);
  if (digits.length >= 3) return digits.substring(0, 2) + '/' + digits.substring(2);
  return digits;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [checkoutData, setCheckoutData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const [form, setForm] = useState({ name: '', email: '' });
  const [payment, setPayment] = useState({ cardNumber: '', expiry: '', cvv: '', cardHolder: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const raw = sessionStorage.getItem('checkout');
    if (!raw) { navigate('/matches'); return; }
    const data = JSON.parse(raw);
    if (!data.seats || data.seats.length === 0) { navigate('/matches'); return; }
    setCheckoutData(data);
  }, [navigate]);

  function validate() {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Please enter your full name';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Please enter a valid email address';
    const cardDigits = payment.cardNumber.replace(/\s/g, '');
    if (cardDigits.length !== 16) errs.cardNumber = 'Card number must be 16 digits';
    if (!/^\d{2}\/\d{2}$/.test(payment.expiry)) errs.expiry = 'Enter expiry as MM/YY';
    if (!/^\d{3,4}$/.test(payment.cvv)) errs.cvv = 'CVV must be 3-4 digits';
    if (!payment.cardHolder.trim()) errs.cardHolder = 'Please enter the cardholder name';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setApiError(null);
    setSubmitting(true);

    try {
      const res = await api.post('/bookings', {
        match_id: checkoutData.matchId,
        attendee_name: form.name.trim(),
        attendee_email: form.email.trim(),
        seat_ids: checkoutData.seats.map(s => s.id),
      });
      sessionStorage.removeItem('checkout');
      navigate(`/confirmation?ref=${res.data.booking_ref}`);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!checkoutData) return <Layout><div /></Layout>;

  const { match, seats } = checkoutData;
  const total = seats.reduce((sum, s) => sum + s.price, 0);

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center gap-3">
          <Link to={`/matches/${match.id}/seats`} className="btn-secondary p-2">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
            <p className="text-sm text-gray-500">{match.home_team} vs {match.away_team}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="card card-body">
                <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-primary-600" />
                  Attendee Details
                </h2>
                <div className="space-y-4">
                  <Input
                    id="name"
                    label="Full Name"
                    required
                    type="text"
                    placeholder="John Smith"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    error={errors.name}
                  />
                  <Input
                    id="email"
                    label="Email Address"
                    required
                    type="email"
                    placeholder="john@example.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    error={errors.email}
                  />
                </div>
              </div>

              <div className="card card-body">
                <h2 className="text-base font-semibold text-gray-900 mb-1 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-primary-600" />
                  Payment Details
                </h2>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
                  <Lock className="w-3 h-3" />
                  <span>This is a demo. No real payment is processed.</span>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Card Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      className={`input-field font-mono tracking-wider ${errors.cardNumber ? 'border-red-400' : ''}`}
                      placeholder="1234 5678 9012 3456"
                      value={payment.cardNumber}
                      onChange={e => setPayment(p => ({ ...p, cardNumber: formatCardNumber(e.target.value) }))}
                    />
                    {errors.cardNumber && <p className="mt-1 text-xs text-red-600">{errors.cardNumber}</p>}
                  </div>

                  <Input
                    id="cardHolder"
                    label="Cardholder Name"
                    required
                    placeholder="JOHN SMITH"
                    value={payment.cardHolder}
                    onChange={e => setPayment(p => ({ ...p, cardHolder: e.target.value.toUpperCase() }))}
                    error={errors.cardHolder}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Expiry <span className="text-red-500">*</span>
                      </label>
                      <input
                        className={`input-field ${errors.expiry ? 'border-red-400' : ''}`}
                        placeholder="MM/YY"
                        value={payment.expiry}
                        onChange={e => setPayment(p => ({ ...p, expiry: formatExpiry(e.target.value) }))}
                      />
                      {errors.expiry && <p className="mt-1 text-xs text-red-600">{errors.expiry}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        CVV <span className="text-red-500">*</span>
                      </label>
                      <input
                        className={`input-field ${errors.cvv ? 'border-red-400' : ''}`}
                        placeholder="123"
                        maxLength={4}
                        value={payment.cvv}
                        onChange={e => setPayment(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '') }))}
                      />
                      {errors.cvv && <p className="mt-1 text-xs text-red-600">{errors.cvv}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {apiError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
                  {apiError}
                </div>
              )}

              <button type="submit" className="btn-primary w-full py-3 text-base" disabled={submitting}>
                {submitting ? (
                  <span className="flex items-center gap-2"><LoadingSpinner size="sm" />Processing...</span>
                ) : (
                  <>
                    <Lock className="w-4 h-4 mr-2" />
                    Confirm & Pay £{total.toFixed(2)}
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="card card-body sticky top-24">
              <h2 className="text-base font-semibold text-gray-900 mb-3">Order Summary</h2>

              <div className="space-y-1.5 mb-4 text-sm text-gray-600">
                <div className="flex items-center gap-1.5 font-semibold text-gray-800">
                  <span>{match.home_team} vs {match.away_team}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  <span>{formatDate(match.match_date)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  <span>{match.stadium}</span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-3 mb-3 space-y-2">
                {seats.map(seat => (
                  <div key={seat.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">{seat.zone} · Row {seat.row} · #{seat.number}</span>
                    <span className="font-medium text-gray-900">£{seat.price}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-3">
                <div className="flex justify-between font-bold">
                  <span className="text-gray-900">Total</span>
                  <span className="text-primary-600 text-lg">£{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
