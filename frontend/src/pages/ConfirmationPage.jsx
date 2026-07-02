import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Printer, Ticket, Calendar, MapPin, User, Mail, CreditCard } from 'lucide-react';
import Layout from '../components/Layout';
import { PageLoader } from '../components/ui/Loading';
import { api } from '../lib/api';

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <Icon className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
      <div>
        <span className="text-gray-500">{label}: </span>
        <span className="font-medium text-gray-900">{value}</span>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  const [searchParams] = useSearchParams();
  const ref = searchParams.get('ref');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!ref) { setError('No booking reference provided'); setLoading(false); return; }
    api.get(`/bookings/${ref}`)
      .then(res => setBooking(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [ref]);

  if (loading) return <Layout><PageLoader /></Layout>;

  if (error) {
    return (
      <Layout>
        <div className="max-w-lg mx-auto text-center py-16">
          <div className="card card-body">
            <p className="text-red-600 mb-4">{error}</p>
            <Link to="/matches" className="btn-primary">Browse Matches</Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-4">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Booking Confirmed!</h1>
          <p className="text-gray-500">Your tickets have been booked successfully.</p>
        </div>

        <div className="card overflow-hidden">
          <div className="bg-gradient-to-r from-primary-600 to-primary-800 px-6 py-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-primary-200 text-xs font-medium uppercase tracking-wider mb-1">Booking Reference</p>
                <p className="text-2xl font-black tracking-widest">{booking.booking_ref}</p>
              </div>
              <Ticket className="w-10 h-10 text-primary-300 opacity-60" />
            </div>
          </div>

          <div className="card-body space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Match Details</h2>
              <div className="space-y-2">
                <InfoRow icon={Ticket} label="Match" value={`${booking.home_team} vs ${booking.away_team}`} />
                <InfoRow icon={Calendar} label="Date" value={`${formatDate(booking.match_date)} at ${formatTime(booking.match_date)}`} />
                <InfoRow icon={MapPin} label="Stadium" value={booking.stadium} />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Your Seats</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {booking.seats.map((seat, i) => (
                  <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2.5 text-sm">
                    <span className="text-gray-700">{seat.zone} · Row {seat.row} · Seat #{seat.number}</span>
                    <span className="font-semibold text-gray-900">£{seat.price}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Attendee</h2>
              <div className="space-y-2">
                <InfoRow icon={User} label="Name" value={booking.attendee_name} />
                <InfoRow icon={Mail} label="Email" value={booking.attendee_email} />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Payment</h2>
              <div className="space-y-2">
                <InfoRow icon={CreditCard} label="Status" value={
                  <span className="badge-success">{booking.payment_status === 'paid' ? 'Paid' : booking.payment_status}</span>
                } />
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-bold text-gray-900">Total Paid</span>
                  <span className="text-xl font-black text-primary-600">£{booking.total_price.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => window.print()}
            className="btn-secondary flex-1 gap-2"
          >
            <Printer className="w-4 h-4" />
            Print Ticket
          </button>
          <Link to="/matches" className="btn-primary flex-1 justify-center">
            Book Another Match
          </Link>
        </div>
      </div>
    </Layout>
  );
}
