import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Info, ShoppingCart, MapPin, Calendar } from 'lucide-react';
import Layout from '../components/Layout';
import { PageLoader } from '../components/ui/Loading';
import { api } from '../lib/api';

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
}

function SeatButton({ seat, isSelected, onToggle }) {
  const isBooked = seat.status === 'booked';

  let baseClass = 'w-6 h-6 rounded text-xs font-bold border transition-all duration-100 focus:outline-none';
  if (isBooked) {
    baseClass += ' bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed';
  } else if (isSelected) {
    baseClass += ' bg-primary-600 border-primary-700 text-white shadow-sm scale-110';
  } else {
    const zoneColors = {
      VIP: 'bg-amber-100 border-amber-300 text-amber-700 hover:bg-amber-300 hover:border-amber-500 cursor-pointer',
      Standard: 'bg-blue-100 border-blue-300 text-blue-700 hover:bg-blue-200 hover:border-blue-400 cursor-pointer',
      Economy: 'bg-emerald-100 border-emerald-300 text-emerald-700 hover:bg-emerald-200 hover:border-emerald-400 cursor-pointer',
    };
    baseClass += ' ' + (zoneColors[seat.zone] || 'bg-gray-100 border-gray-300 cursor-pointer');
  }

  return (
    <button
      className={baseClass}
      onClick={() => !isBooked && onToggle(seat)}
      disabled={isBooked}
      title={isBooked ? 'Booked' : `${seat.zone} Row ${seat.row} Seat ${seat.number} — £${seat.price}`}
    />
  );
}

function ZoneSection({ zone, rows, seatsByRowMap, selectedIds, onToggle, zoneColor }) {
  return (
    <div className="mb-6">
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold mb-3 ${zoneColor}`}>
        {zone} Zone
      </div>
      <div className="space-y-1.5">
        {rows.map(row => {
          const rowSeats = seatsByRowMap[row] || [];
          return (
            <div key={row} className="flex items-center gap-2">
              <span className="text-xs font-mono text-gray-400 w-4 text-right shrink-0">{row}</span>
              <div className="flex gap-1 flex-wrap">
                {rowSeats.map(seat => (
                  <SeatButton
                    key={seat.id}
                    seat={seat}
                    isSelected={selectedIds.has(seat.id)}
                    onToggle={onToggle}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SeatSelectionPage() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get(`/matches/${matchId}`),
      api.get(`/seats?match_id=${matchId}`),
    ])
      .then(([matchRes, seatsRes]) => {
        setMatch(matchRes.data);
        setSeats(seatsRes.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [matchId]);

  const { vipRows, stdRows, ecoRows, seatsByZoneRow } = useMemo(() => {
    const byZoneRow = {};
    const vipSet = new Set();
    const stdSet = new Set();
    const ecoSet = new Set();

    for (const seat of seats) {
      const key = `${seat.zone}__${seat.row}`;
      if (!byZoneRow[key]) byZoneRow[key] = [];
      byZoneRow[key].push(seat);

      if (seat.zone === 'VIP') vipSet.add(seat.row);
      else if (seat.zone === 'Standard') stdSet.add(seat.row);
      else ecoSet.add(seat.row);
    }

    const sortRows = set => [...set].sort();
    return {
      vipRows: sortRows(vipSet),
      stdRows: sortRows(stdSet),
      ecoRows: sortRows(ecoSet),
      seatsByZoneRow: byZoneRow,
    };
  }, [seats]);

  const selectedIds = useMemo(() => new Set(selectedSeats.map(s => s.id)), [selectedSeats]);
  const totalPrice = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  function toggleSeat(seat) {
    setSelectedSeats(prev =>
      prev.find(s => s.id === seat.id)
        ? prev.filter(s => s.id !== seat.id)
        : [...prev, seat]
    );
  }

  function handleProceed() {
    sessionStorage.setItem('checkout', JSON.stringify({
      matchId: match.id,
      match,
      seats: selectedSeats,
    }));
    navigate('/checkout');
  }

  if (loading) return <Layout><PageLoader /></Layout>;

  if (error) {
    return (
      <Layout>
        <div className="card card-body text-center text-red-600">
          <p className="mb-3">Failed to load seat map: {error}</p>
          <Link to="/matches" className="btn-secondary inline-flex">Back to Matches</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link to="/matches" className="btn-secondary p-2">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {match.home_team} <span className="text-gray-400">vs</span> {match.away_team}
            </h1>
            <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(match.match_date)}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{match.stadium}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="card card-body">
              <div className="bg-emerald-600 rounded-lg py-2 text-center text-white text-sm font-bold tracking-widest mb-6 shadow-inner">
                ⬛ PITCH ⬛
              </div>

              <ZoneSection
                zone="VIP"
                rows={vipRows}
                seatsByRowMap={Object.fromEntries(
                  vipRows.map(r => [r, seatsByZoneRow[`VIP__${r}`] || []])
                )}
                selectedIds={selectedIds}
                onToggle={toggleSeat}
                zoneColor="bg-amber-100 text-amber-700"
              />

              <ZoneSection
                zone="Standard"
                rows={stdRows}
                seatsByRowMap={Object.fromEntries(
                  stdRows.map(r => [r, seatsByZoneRow[`Standard__${r}`] || []])
                )}
                selectedIds={selectedIds}
                onToggle={toggleSeat}
                zoneColor="bg-blue-100 text-blue-700"
              />

              <ZoneSection
                zone="Economy"
                rows={ecoRows}
                seatsByRowMap={Object.fromEntries(
                  ecoRows.map(r => [r, seatsByZoneRow[`Economy__${r}`] || []])
                )}
                selectedIds={selectedIds}
                onToggle={toggleSeat}
                zoneColor="bg-emerald-100 text-emerald-700"
              />

              <div className="border-t border-gray-100 pt-4 flex flex-wrap gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-amber-100 border border-amber-300" />
                  <span className="text-gray-600">VIP — £{match.price_vip}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-blue-100 border border-blue-300" />
                  <span className="text-gray-600">Standard — £{match.price_standard}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-emerald-100 border border-emerald-300" />
                  <span className="text-gray-600">Economy — £{match.price_economy}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-primary-600 border border-primary-700" />
                  <span className="text-gray-600">Selected</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-gray-200 border border-gray-300" />
                  <span className="text-gray-600">Booked</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="card card-body sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingCart className="w-5 h-5 text-primary-600" />
                <h2 className="text-base font-semibold text-gray-900">Your Selection</h2>
              </div>

              {selectedSeats.length === 0 ? (
                <div className="text-center py-6 text-gray-400">
                  <Info className="w-6 h-6 mx-auto mb-2" />
                  <p className="text-sm">Click seats on the map to select them</p>
                </div>
              ) : (
                <div className="space-y-2 mb-4">
                  {selectedSeats.map(seat => (
                    <div key={seat.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">
                        {seat.zone} · Row {seat.row} · #{seat.number}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">£{seat.price}</span>
                        <button
                          onClick={() => toggleSeat(seat)}
                          className="text-gray-400 hover:text-red-500 transition-colors text-lg leading-none"
                          title="Remove"
                        >×</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedSeats.length > 0 && (
                <>
                  <div className="border-t border-gray-100 pt-3 mb-4">
                    <div className="flex justify-between items-center font-semibold">
                      <span className="text-gray-900">{selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''}</span>
                      <span className="text-lg text-primary-600">£{totalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                  <button className="btn-primary w-full" onClick={handleProceed}>
                    Proceed to Checkout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
