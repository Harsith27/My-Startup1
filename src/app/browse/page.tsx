'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status?: string;
}

interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  location: string;
  capacity: number;
  organiser: {
    name: string;
  };
  _count: {
    registrations: number;
  };
}

export default function BrowseEventsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'popularity'>('date');

  useEffect(() => {
    checkAuth();
    fetchEvents();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        const currentUser = data.data?.user || data.user;
        if (currentUser) {
          setUser(currentUser);
        }
      }
    } catch (error) {
      // User not authenticated, that's fine for browse page
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events?published=true');
      if (response.ok) {
        const data = await response.json();
        setEvents(data.events || []);
        setFilteredEvents(data.events || []);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let results = events.filter(
      (event) =>
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortBy === 'date') {
      results.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    } else {
      results.sort((a, b) => b._count.registrations - a._count.registrations);
    }

    setFilteredEvents(results);
  }, [searchQuery, sortBy, events]);

  if (loading) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <div className="text-white">Loading events...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Header */}
      {user ? (
        <Navbar user={user} />
      ) : (
        <header className="sticky top-4 z-40">
          <div className="mx-auto w-full max-w-7xl px-6">
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/70 px-7 py-3.5 shadow-[0_20px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18),inset_1px_0_0_rgba(255,255,255,0.12),inset_-1px_0_0_rgba(255,255,255,0.12)] backdrop-blur">
              <Link href="/" className="flex items-center gap-3 text-lg font-medium hover:opacity-80 transition">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-strong text-neon">
                  E
                </span>
                <span className="font-display text-xl tracking-tight bg-gradient-to-r from-pink-400 via-red-500 to-orange-400 bg-clip-text text-transparent">
                  Eventura
                </span>
              </Link>
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="rounded-full border-thin px-4 py-2 text-sm text-muted transition hover:text-white hover:shadow-[0_0_0_2px_rgba(255,255,255,0.9)]"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg border-strong bg-white/10 px-4 py-2 text-sm text-white transition hover:shadow-[0_0_0_2px_rgba(255,255,255,0.9)]"
                >
                  Register
                </Link>
              </div>
            </div>
          </div>
        </header>
      )}

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-normal mb-2">Browse All Events</h1>
          <p className="text-muted">Discover and register for upcoming events</p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Search events by title, description, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-3 bg-black/40 border border-white/10 rounded-lg focus:outline-none focus:border-neon transition"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'popularity')}
            className="px-4 py-3 bg-black/40 border border-white/10 rounded-lg focus:outline-none focus:border-neon transition"
          >
            <option value="date">Sort by Date</option>
            <option value="popularity">Sort by Popularity</option>
          </select>
        </div>

        {/* Results Count */}
        <p className="text-sm text-muted mb-6">
          {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''} found
        </p>

        {/* Events Grid */}
        {filteredEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <Link
                key={event.id}
                href={`/events/${event.id}`}
                className="group rounded-lg border border-white/10 bg-black/40 p-6 hover:border-neon/50 transition"
              >
                <h3 className="font-semibold group-hover:text-neon transition mb-2 line-clamp-2">
                  {event.title}
                </h3>
                <p className="text-sm text-muted line-clamp-2 mb-4">{event.description}</p>
                <div className="space-y-2 text-xs text-muted">
                  <p>📍 {event.location}</p>
                  <p>📅 {new Date(event.startDate).toLocaleDateString()}</p>
                  <p>👤 by {event.organiser.name}</p>
                  <p>
                    👥 {event._count.registrations}/{event.capacity} registered
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-white/10 bg-black/40 p-12 text-center">
            <p className="text-muted mb-4">
              {searchQuery ? 'No events found matching your search' : 'No events available'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 bg-neon text-black rounded-lg hover:bg-neon/80 transition"
              >
                Clear Search
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
