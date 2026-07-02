import { Link, useLocation } from 'react-router-dom';
import { Trophy } from 'lucide-react';

const navLinks = [
  { to: '/matches', label: 'Matches' },
  { to: '/admin', label: 'Admin' },
];

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/matches" className="flex items-center gap-2.5 text-primary-600 hover:text-primary-700 transition-colors">
              <div className="bg-primary-600 text-white rounded-lg p-1.5">
                <Trophy className="w-5 h-5" />
              </div>
              <span className="font-bold text-gray-900 text-lg">MatchDay Tickets</span>
            </Link>
            <nav className="flex items-center gap-1">
              {navLinks.map(link => {
                const active = location.pathname.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-sm text-gray-400">
          &copy; {new Date().getFullYear()} MatchDay Tickets. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
