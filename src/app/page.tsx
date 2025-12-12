'use client';
import { useState, useEffect } from 'react';
import LoginPage from '@/components/login-page';
import VisionaryCanvas from '@/components/visionary-canvas';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate checking for an auth token
    const token = localStorage.getItem('auth-token');
    if (token) {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const handleLogin = () => {
    // Simulate successful login
    localStorage.setItem('auth-token', 'dummy-token');
    setIsAuthenticated(true);
  };
  
  const handleLogout = () => {
    localStorage.removeItem('auth-token');
    setIsAuthenticated(false);
  }

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return <VisionaryCanvas onLogout={handleLogout} />;
}
