/**
 * Guest Session Management
 * Allows users to try the platform without authentication
 */

import { UserProfile } from "@/components/auth/AuthContext";

const GUEST_SESSION_KEY = "mirai_guest_session";
const GUEST_SESSION_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

export interface GuestSession {
  id: string;
  profile: UserProfile;
  createdAt: number;
  expiresAt: number;
  isGuest: true;
}

/**
 * Create a new guest session
 */
export function createGuestSession(): GuestSession {
  const guestId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const now = Date.now();
  
  const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-rose-500'];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  
  const trialEndDate = new Date();
  trialEndDate.setDate(trialEndDate.getDate() + 1); // 1 day trial for guests

  const guestProfile: UserProfile = {
    uid: guestId,
    displayName: 'Guest Explorer',
    email: 'guest@mirai.local',
    title: 'Trial User - Full Access',
    bio: 'Exploring Mirai with full access...',
    level: 1,
    avatarColor: randomColor,
    plan: 'free',
    cycle: 'daily',
    walletBalance: 0,
    trialEnd: trialEndDate.toISOString(),
    hasPaymentMethod: false,
    paymentLast4: '',
    hasSeenOnboarding: false,
    skills: [],
    primaryStack: '',
    experienceYears: 0,
    resumeText: ''
  };

  const session: GuestSession = {
    id: guestId,
    profile: guestProfile,
    createdAt: now,
    expiresAt: now + GUEST_SESSION_EXPIRY,
    isGuest: true
  };

  // Save to localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(session));
  }

  return session;
}

/**
 * Get existing guest session if valid
 */
export function getGuestSession(): GuestSession | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(GUEST_SESSION_KEY);
    if (!stored) return null;

    const session: GuestSession = JSON.parse(stored);
    
    // Check if session is expired
    if (Date.now() > session.expiresAt) {
      clearGuestSession();
      return null;
    }

    return session;
  } catch (error) {
    console.error('Failed to parse guest session:', error);
    clearGuestSession();
    return null;
  }
}

/**
 * Clear guest session
 */
export function clearGuestSession(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(GUEST_SESSION_KEY);
  }
}

/**
 * Check if current session is a guest session
 */
export function isGuestSession(): boolean {
  return getGuestSession() !== null;
}

/**
 * Get or create guest session
 */
export function getOrCreateGuestSession(): GuestSession {
  const existing = getGuestSession();
  if (existing) return existing;
  return createGuestSession();
}

/**
 * Update guest profile
 */
export function updateGuestProfile(updates: Partial<UserProfile>): void {
  const session = getGuestSession();
  if (!session) return;

  session.profile = {
    ...session.profile,
    ...updates
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(session));
  }
}

/**
 * Get time remaining in guest session (in milliseconds)
 */
export function getGuestSessionTimeRemaining(): number {
  const session = getGuestSession();
  if (!session) return 0;
  return Math.max(0, session.expiresAt - Date.now());
}

/**
 * Format time remaining as human-readable string
 */
export function formatGuestSessionTimeRemaining(): string {
  const ms = getGuestSessionTimeRemaining();
  if (ms === 0) return 'Expired';
  
  const hours = Math.floor(ms / (60 * 60 * 1000));
  const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
  
  if (hours > 0) {
    return `${hours}h ${minutes}m remaining`;
  }
  return `${minutes}m remaining`;
}
