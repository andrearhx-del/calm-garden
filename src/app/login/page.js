"use client";

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Leaf, Mail, Lock, User, ArrowRight, Loader2, X } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  
  // State to toggle between Login and Register modes
  const [isLogin, setIsLogin] = useState(true);
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (isLogin) {
      // === LOGIN LOGIC ===
      const res = await signIn('credentials', {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError('Invalid email or password');
        setIsLoading(false);
      } else {
        router.push('/'); // Redirect to profile on success
      }
    } else {
      // === REGISTER LOGIC ===
      try {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Failed to register');
          setIsLoading(false);
          return;
        }

        // If registration is successful, instantly log them in!
        const loginRes = await signIn('credentials', {
          redirect: false,
          email,
          password,
        });

        if (!loginRes?.error) {
          router.push('/');
        }
      } catch (err) {
        setError('An unexpected error occurred');
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center py-12 px-4 sm:px-6 relative overflow-hidden">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-10 left-10 text-9xl opacity-5 transform -rotate-12">🍃</div>
      <div className="absolute bottom-10 right-10 text-9xl opacity-5 transform rotate-12">🪴</div>

      {/* Main Auth Card */}
      <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 md:p-10 shadow-xl border border-calm-accent/20 relative z-10 mx-4">
        
        <Link 
          href="/" 
          className="absolute top-6 right-6 text-gray-400 hover:text-calm-primary transition-colors p-2 hover:bg-calm-bg rounded-full"
          title="Back to Garden"
        >
          <X size={20} />
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-calm-accent/20 rounded-full flex items-center justify-center mx-auto mb-4 text-calm-primary shadow-sm border border-calm-accent/30">
            <Leaf size={32} />
          </div>
          <h2 className="text-2xl font-bold text-calm-text">
            {isLogin ? 'Welcome back' : 'Join Calm Garden'}
          </h2>
          <p className="text-sm text-calm-textLight mt-2">
            {isLogin ? 'Take a deep breath and log in.' : 'Start your journey to a calmer mind.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Error Message Display */}
          {error && (
            <div className="bg-red-50 text-red-500 text-sm p-3 rounded-xl text-center border border-red-100">
              {error}
            </div>
          )}

          {/* Name Input (Only show if registering) */}
          <div className={`transition-all duration-300 overflow-hidden ${isLogin ? 'max-h-0 opacity-0' : 'max-h-24 opacity-100'}`}>
            <label className="text-xs font-semibold text-calm-textLight ml-1 mb-1 block">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Alex Johnson"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLogin}
                className="w-full bg-calm-bg/50 border border-gray-200 rounded-2xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/40 transition-shadow"
              />
            </div>
          </div>

          {/* Email Input */}
          <div>
            <label className="text-xs font-semibold text-calm-textLight ml-1 mb-1 block">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="email"
                placeholder="alex@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-calm-bg/50 border border-gray-200 rounded-2xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/40 transition-shadow"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="text-xs font-semibold text-calm-textLight ml-1 mb-1 block">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-calm-bg/50 border border-gray-200 rounded-2xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/40 transition-shadow"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-calm-primary text-white py-3.5 rounded-2xl text-sm font-bold hover:bg-[#5A7A5E] transition-all duration-200 shadow-sm hover:shadow flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <>
                {isLogin ? 'Log In' : 'Create Account'}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* Toggle Mode Button */}
        <div className="mt-8 text-center">
          <p className="text-sm text-calm-textLight">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(''); // Clear errors when switching
              }}
              className="text-calm-primary font-bold hover:underline"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}