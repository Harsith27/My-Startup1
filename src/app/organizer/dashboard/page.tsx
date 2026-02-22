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

export default function OrganizerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          router.push('/login');
          return;
        }
        const data = await response.json();
        const currentUser = data.data?.user || data.user;
        setUser(currentUser);
      } catch (error) {
        console.error('Failed to load user:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [router]);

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
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-normal mb-2">Organizer Dashboard</h1>
          <p className="text-muted">Create and manage events for your organization.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/events/create"
            className="rounded-2xl border border-white/10 bg-black/40 p-6 transition hover:border-neon/50"
          >
            <h2 className="text-lg font-semibold">Create a new event</h2>
            <p className="mt-2 text-sm text-muted">Launch a new event for your community.</p>
          </Link>
          <Link
            href="/browse"
            className="rounded-2xl border border-white/10 bg-black/40 p-6 transition hover:border-neon/50"
          >
            <h2 className="text-lg font-semibold">View published events</h2>
            <p className="mt-2 text-sm text-muted">Track registrations and engagement.</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
