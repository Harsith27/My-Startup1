'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  capacity: number;
  imageUrl?: string;
  organiser: {
    id: string;
    name: string;
    email: string;
  };
  _count: {
    registrations: number;
  };
}

interface User {
  id: string;
  name: string;
  role: string;
}

export default function EventDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isOrganizerOfEvent, setIsOrganizerOfEvent] = useState(false);

  useEffect(() => {
    fetchUser();
    fetchEvent();
  }, [params.id]);

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/events/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setEvent(data.event);
        checkRegistration();
        checkBookmark();
        // Check if current user is the organizer
        const userResponse = await fetch('/api/auth/me');
        if (userResponse.ok) {
          const userData = await userResponse.json();
          setIsOrganizerOfEvent(userData.user.id === data.event.organiserId);
        }
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Failed to fetch event:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const checkRegistration = async () => {
    try {
      const response = await fetch(`/api/events/${params.id}/register`);
      if (response.ok) {
        const data = await response.json();
        setQrCode(data.qrCode);
        setIsRegistered(true);
      }
    } catch (error) {
      console.error('Failed to check registration:', error);
    }
  };

  const checkBookmark = async () => {
    try {
      const response = await fetch(`/api/events/${params.id}/bookmark`);
      if (response.ok) {
        const data = await response.json();
        setIsBookmarked(data.isBookmarked);
      }
    } catch (error) {
      console.error('Failed to check bookmark:', error);
    }
  };

  const handleRegister = async () => {
    try {
      const response = await fetch(`/api/events/${params.id}/register`, {
        method: 'POST',
      });

      if (response.ok) {
        const data = await response.json();
        setQrCode(data.qrCode);
        setIsRegistered(true);
        alert('Successfully registered for the event!');
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to register');
      }
    } catch (error) {
      console.error('Failed to register:', error);
      alert('Failed to register for event');
    }
  };

  const handleBookmarkToggle = async () => {
    try {
      const response = await fetch(`/api/events/${params.id}/bookmark`, {
        method: isBookmarked ? 'DELETE' : 'POST',
      });

      if (response.ok) {
        setIsBookmarked(!isBookmarked);
      } else {
        alert('Failed to update bookmark');
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
      alert('Failed to update bookmark');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-ink text-white flex items-center justify-center">
        <div>Event not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/50">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <Link href="/dashboard" className="text-neon hover:underline">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        {/* Event Title & Basic Info */}
        <div className="mb-8">
          <h1 className="text-4xl font-normal mb-4">{event.title}</h1>

          <div className="grid gap-4 md:grid-cols-2 mb-8">
            <div className="rounded-lg bg-black/40 border border-white/10 p-6">
              <p className="text-xs text-muted uppercase tracking-wider mb-2">Start Date & Time</p>
              <p className="text-lg">{new Date(event.startDate).toLocaleString()}</p>
            </div>
            <div className="rounded-lg bg-black/40 border border-white/10 p-6">
              <p className="text-xs text-muted uppercase tracking-wider mb-2">Location</p>
              <p className="text-lg">{event.location}</p>
            </div>
            <div className="rounded-lg bg-black/40 border border-white/10 p-6">
              <p className="text-xs text-muted uppercase tracking-wider mb-2">Capacity</p>
              <p className="text-lg">{event._count.registrations}/{event.capacity} Registered</p>
            </div>
            <div className="rounded-lg bg-black/40 border border-white/10 p-6">
              <p className="text-xs text-muted uppercase tracking-wider mb-2">Organizer</p>
              <p className="text-lg">{event.organiser.name}</p>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-lg bg-black/40 border border-white/10 p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">About This Event</h2>
            <p className="text-muted leading-relaxed">{event.description}</p>
          </div>

          {/* QR Code Section */}
          {isRegistered && qrCode && (
            <div className="rounded-lg bg-black/40 border border-white/10 p-6 mb-8">
              <h2 className="text-xl font-semibold mb-4">Your QR Code</h2>
              <div className="flex justify-center">
                <img src={qrCode} alt="Your event QR code" className="w-64 h-64 border-2 border-neon" />
              </div>
              <p className="text-center text-sm text-muted mt-4">
                Show this QR code at the event for check-in
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 flex-wrap">
            {!isRegistered ? (
              <button
                onClick={handleRegister}
                className="rounded-lg bg-neon text-black px-6 py-3 font-semibold hover:bg-neon/80 transition"
              >
                Register for Event
              </button>
            ) : (
              <div className="rounded-lg bg-green-500/20 border border-green-500/50 px-6 py-3 text-green-400">
                ✓ You are registered for this event
              </div>
            )}

            {isOrganizerOfEvent && (
              <Link
                href={`/events/${event.id}/edit`}
                className="rounded-lg border border-neon px-6 py-3 text-neon hover:bg-neon/10 transition font-semibold"
              >
                Edit Event
              </Link>
            )}

            <button
              onClick={handleBookmarkToggle}
              className={`rounded-lg px-6 py-3 font-semibold transition ${
                isBookmarked
                  ? 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-400'
                  : 'border border-white/10 hover:bg-white/5'
              }`}
            >
              {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
            </button>

            <Link
              href="/dashboard"
              className="rounded-lg border border-white/10 px-6 py-3 hover:bg-white/5 transition"
            >
              Back to Events
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
