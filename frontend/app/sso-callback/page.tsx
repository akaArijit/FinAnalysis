import { AuthenticateWithRedirectCallback } from '@clerk/nextjs';
import { Suspense } from 'react';

export default function SSOCallbackPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent">
      <Suspense fallback={<div className="text-sm font-sans text-muted-foreground">Authenticating...</div>}>
        <AuthenticateWithRedirectCallback />
      </Suspense>
    </div>
  );
}
