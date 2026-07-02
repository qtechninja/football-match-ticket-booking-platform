import { useState, useEffect } from 'react';
import { Users, Ticket, PoundSterling, TrendingUp, Calendar, MapPin, Search, Shield } from 'lucide-react';
import Layout from '../components/Layout';
import { PageLoader } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { api } from '../lib/api';

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateTime(dateStr) {
  return new Date(dateStr).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function StatCard({ icon: Icon, label, value, sub, color }) {
  const colors = {
    blue: 'bg-primary-50 text-primary-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-violet-50 text-violet-600',
  };
  return (
    <div className="card card-body">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-0.5">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/admin/bookings')
      .then(res => setData(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = data?.bookings?.filter(b => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      b.booking_ref.toLowerCase().includes(q) ||
      b.attendee_name.toLowerCase().includes(q) ||
      b.attendee_email.toLowerCase().includes(q) ||
      b.home_team.toLowerCase().includes(q) ||
      b.away_team.toLowerCase().includes(q)
    );
  }) || [];

  const zoneMap = {};
  if (data?.zoneRevenue) {
    for (const z of data.zoneRevenue) zoneMap[z.zone] = z;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="bg-gray-900 text-white rounded-lg p-2">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-500">Platform overview and booking management</p>
          </div>
        </div>

        {loading && <PageLoader />}

        {error && (
          <div className="card card-body text-red-600 text-sm">
            Failed to load admin data: {error}
          </div>
        )}

        {!loading && !error && data && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                icon={Ticket}
                label="Total Bookings"
                value={data.stats.total_bookings}
                color="blue"
              />
              <StatCard
                icon={PoundSterling}
                label="Total Revenue"
                value={`£${Number(data.stats.total_revenue).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`}
                color="green"
              />
              <StatCard
                icon={Users}
                label="Seats Sold"
                value={data.stats.total_seats}
                color="amber"
              />
              <StatCard
                icon={TrendingUp}
                label="Avg. Booking"
                value={data.stats.total_bookings > 0
                  ? `£${(data.stats.total_revenue / data.stats.total_bookings).toFixed(2)}`
                  : '—'
                }
                color="purple"
              />
            </div>

            {data.zoneRevenue.length > 0 && (
              <div className="card card-body">
                <h2 className="text-sm font-semibold text-gray-900 mb-3">Revenue by Zone</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {['VIP', 'Standard', 'Economy'].map(zone => {
                    const z = zoneMap[zone];
                    const zoneColors = {
                      VIP: 'bg-amber-50 border-amber-200 text-amber-800',
                      Standard: 'bg-blue-50 border-blue-200 text-blue-800',
                      Economy: 'bg-emerald-50 border-emerald-200 text-emerald-800',
                    };
                    return (
                      <div key={zone} className={`rounded-xl border p-4 ${zoneColors[zone]}`}>
                        <p className="text-xs font-semibold uppercase tracking-wider mb-1">{zone}</p>
                        <p className="text-xl font-bold">£{z ? Number(z.revenue).toLocaleString('en-GB', { minimumFractionDigits: 2 }) : '0.00'}</p>
                        <p className="text-xs mt-0.5 opacity-75">{z ? z.seats : 0} seats sold</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="card card-body">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-gray-900">All Bookings</h2>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    className="input-field pl-9 w-64 text-sm"
                    placeholder="Search bookings..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {filtered.length === 0 ? (
                <EmptyState
                  icon={Ticket}
                  title={search ? 'No results found' : 'No bookings yet'}
                  description={search ? 'Try a different search term' : 'Bookings will appear here once made'}
                />
              ) : (
                <div className="overflow-x-auto -mx-2">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        {['Reference', 'Match', 'Date', 'Attendee', 'Seats', 'Total', 'Status', 'Booked At'].map(h => (
                          <th key={h} className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filtered.map(b => (
                        <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-3 py-3 font-mono font-bold text-primary-700 text-xs">{b.booking_ref}</td>
                          <td className="px-3 py-3">
                            <div className="font-medium text-gray-900 whitespace-nowrap">{b.home_team} vs {b.away_team}</div>
                          </td>
                          <td className="px-3 py-3 text-gray-600 whitespace-nowrap">
                            <div className="flex items-center gap-1"><Calendar className="w-3 h-3 text-gray-400" />{formatDate(b.match_date)}</div>
                          </td>
                          <td className="px-3 py-3">
                            <div className="font-medium text-gray-900">{b.attendee_name}</div>
                            <div className="text-xs text-gray-400">{b.attendee_email}</div>
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-700 text-xs font-bold">{b.seat_count}</span>
                          </td>
                          <td className="px-3 py-3 font-semibold text-gray-900">£{Number(b.total_price).toFixed(2)}</td>
                          <td className="px-3 py-3">
                            <span className="badge-success">{b.payment_status}</span>
                          </td>
                          <td className="px-3 py-3 text-gray-500 text-xs whitespace-nowrap">{formatDateTime(b.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
