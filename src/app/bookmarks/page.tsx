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

export default function BookmarkedEventsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserAndBookmarks();
  }, []);

  const fetchUserAndBookmarks = async () => {
    try {
      // Fetch user
      const userResponse = await fetch('/api/auth/me');
      if (!userResponse.ok) {
        router.push('/login');
        return;
      }
      const userData = await userResponse.json();
      const currentUser = userData.data?.user || userData.user;
      setUser(currentUser);

      // Fetch bookmarks
      const response = await fetch('/api/bookmarks');
      if (response.ok) {
        const data = await response.json();
        setEvents(data.bookmarks || []);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Header */}
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-normal mb-2">Bookmarked Events</h1>
          <p className="text-muted">Events you've saved for later</p>
        </div>

        {events.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <Link
                key={event.id}
                href={`/events/${event.id}`}
                className="group rounded-lg border border-white/10 bg-black/40 p-6 hover:border-neon/50 transition"
              >
                <h3 className="font-semibold group-hover:text-neon transition mb-2">
                  {event.title}
                </h3>
                <p className="text-sm text-muted line-clamp-2 mb-4">{event.description}</p>
                <div className="space-y-2 text-xs text-muted">
                  <p>📍 {event.location}</p>
                  <p>📅 {new Date(event.startDate).toLocaleDateString()}</p>
                  <p>👥 {event._count.registrations} registered</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-white/10 bg-black/40 p-12 text-center">
            <p className="text-muted mb-4">You haven't bookmarked any events yet</p>
            <Link
              href="/dashboard"
              className="inline-block px-6 py-2 bg-neon text-black rounded-lg hover:bg-neon/80 transition"
            >
              Browse Events
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
