'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: string;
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

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        const currentUser = data.data?.user || data.user;
        setUser(currentUser);
        fetchEvents();
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events');
      if (response.ok) {
        const data = await response.json();
        setEvents(data.events || []);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Header */}
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-normal mb-2">Welcome, {user.name}!</h1>
          <p className="text-muted">Browse and register for upcoming events</p>
        </div>

        {((user.role === 'ORGANIZER' && user.status === 'ACTIVE') || user.role === 'ADMIN') && (
          <div className="mb-8">
            <Link
              href="/events/create"
              className="inline-block rounded-lg border-strong bg-white/10 px-6 py-3 text-sm font-medium hover:bg-white/20 transition"
            >
              + Create Event
            </Link>
          </div>
        )}

        {/* Events Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.length > 0 ? (
            events.map((event) => (
              <Link
                key={event.id}
                href={`/events/${event.id}`}
                className="group rounded-lg border border-white/10 bg-black/40 p-6 hover:border-neon/50 transition"
              >
                <h3 className="text-lg font-semibold group-hover:text-neon transition">
                  {event.title}
                </h3>
                <p className="text-sm text-muted mt-2 line-clamp-2">
                  {event.description}
                </p>
                <div className="mt-4 space-y-2 text-xs text-soft">
                  <p>📅 {new Date(event.startDate).toLocaleDateString()}</p>
                  <p>📍 {event.location}</p>
                  <p>👥 {event._count.registrations}/{event.capacity} registered</p>
                  <p>By: {event.organiser.name}</p>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-muted">No events available yet</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
