'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

export default function SessionSync() {
  const { isSignedIn, isLoaded } = useUser();

  useEffect(() => {
    if (!isLoaded) return;

    // If Clerk user is signed in, never clear localStorage session
    if (isSignedIn) return;

    // Parse cookies
    const cookies = document.cookie.split(';').reduce(
      (acc, c) => {
        const [k, v] = c.trim().split('=');
        if (k) acc[k] = decodeURIComponent(v || '');
        return acc;
      },
      {} as Record<string, string>,
    );

    // If Clerk session cookie is present, do not clear
    if (cookies.__session || cookies.__client_uat) return;

    // If session-only token was purged by browser on close and no Clerk session exists
    if (!cookies.token && localStorage.getItem('token') === 'session-only') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }, [isLoaded, isSignedIn]);

  return null;
}
