import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Trophy, Clock, Ticket } from 'lucide-react';
import Layout from '../components/Layout';
import { PageLoader } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { api } from '../lib/api';

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function MatchCard({ match }) {
  const navigate = useNavigate();

  return (
    <div className="card hover:shadow-md transition-all duration-200 hover:border-primary-200 cursor-pointer group"
         onClick={() => navigate(`/matches/${match.id}/seats`)}>
      <div className="card-body">
        <div className="flex items-start justify-between mb-4">
          <span className="badge-primary text-xs">Upcoming</span>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            {formatTime(match.match_date)}
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex flex-col items-center gap-1.5 flex-1">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm">
              {match.home_team.charAt(0)}
            </div>
            <span className="text-sm font-semibold text-gray-900 text-center leading-tight">{match.home_team}</span>
            <span className="text-xs text-gray-400">Home</span>
          </div>

          <div className="flex flex-col items-center px-4">
            <span className="text-2xl font-black text-gray-300">VS</span>
          </div>

          <div className="flex flex-col items-center gap-1.5 flex-1">
            <div className="w-12 h-12 bg-gradient-to-br from-gray-500 to-gray-700 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm">
              {match.away_team.charAt(0)}
            </div>
            <span className="text-sm font-semibold text-gray-900 text-center leading-tight">{match.away_team}</span>
            <span className="text-xs text-gray-400">Away</span>
          </div>
        </div>

        <div className="space-y-2 mb-5">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <span>{formatDate(match.match_date)}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <MapPin className="w-3.5 h-3.5 text-gray-400" />
            <span>{match.stadium}</span>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-4">
          <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Tickets from</p>
          <div className="flex gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 text-amber-700 text-xs font-semibold">
              VIP £{match.price_vip}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary-50 text-primary-700 text-xs font-semibold">
              Std £{match.price_standard}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-gray-100 text-gray-600 text-xs font-semibold">
              Eco £{match.price_economy}
            </span>
          </div>
        </div>

        <button className="btn-primary w-full mt-4 group-hover:bg-primary-700">
          <Ticket className="w-4 h-4 mr-1.5" />
          Book Tickets
        </button>
      </div>
    </div>
  );
}

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/matches')
      .then(res => setMatches(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Upcoming Matches</h1>
          <p className="mt-1 text-gray-500">Browse fixtures and book your seats</p>
        </div>

        {loading && <PageLoader />}

        {error && (
          <div className="card card-body">
            <div className="flex items-center gap-3 text-red-600">
              <span className="text-sm font-medium">Failed to load matches: {error}</span>
              <button className="btn-secondary text-xs" onClick={() => window.location.reload()}>Retry</button>
            </div>
          </div>
        )}

        {!loading && !error && matches.length === 0 && (
          <EmptyState
            icon={Trophy}
            title="No upcoming matches"
            description="Check back soon for fixtures."
          />
        )}

        {!loading && !error && matches.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map(match => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
