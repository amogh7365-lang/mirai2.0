"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User, signOut, deleteUser } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc, onSnapshot, deleteDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { 
  getGuestSession, 
  clearGuestSession, 
  createGuestSession, 
  updateGuestProfile,
  GuestSession 
} from "@/lib/guestSession";

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  title: string;
  bio: string;
  level: number;
  avatarColor: string;
  // Subscription fields
  plan: 'free' | 'plus' | 'elite';
  cycle: 'daily' | 'monthly' | 'yearly';
  walletBalance: number;
  trialEnd: string;
  hasPaymentMethod: boolean;
  paymentLast4: string;
  hasSeenOnboarding: boolean;
  // Professional traits
  skills: { name: string; value: number }[];
  primaryStack: string;
  experienceYears: number;
  resumeText: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  isGuest: boolean;
  guestSession: GuestSession | null;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  startGuestSession: () => void;
  convertGuestToUser: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isConfigured: false,
  isGuest: false,
  guestSession: null,
  logout: async () => { },
  refreshProfile: async () => { },
  deleteAccount: async () => { },
  startGuestSession: () => { },
  convertGuestToUser: () => { }
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [guestSession, setGuestSession] = useState<GuestSession | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const router = useRouter();

  const refreshProfile = async () => {
    if (isGuest && guestSession) {
      // For guest users, just refresh from localStorage
      const session = getGuestSession();
      if (session) {
        setProfile(session.profile);
      }
      return;
    }
    
    if (!user || !db) return;
    const docRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      setProfile(docSnap.data() as UserProfile);
    }
  };

  const logout = async () => {
    if (isGuest) {
      // Clear guest session
      clearGuestSession();
      setGuestSession(null);
      setIsGuest(false);
      setProfile(null);
      router.push("/");
      return;
    }
    
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setProfile(null);
    router.push("/");
  };

  const startGuestSession = () => {
    const session = createGuestSession();
    setGuestSession(session);
    setProfile(session.profile);
    setIsGuest(true);
    setLoading(false);
    router.push('/dashboard');
  };

  const convertGuestToUser = () => {
    // Clear guest session and redirect to signup
    clearGuestSession();
    setGuestSession(null);
    setIsGuest(false);
    setProfile(null);
    router.push('/signup');
  };

  const deleteAccount = async () => {
    if (!user || !db || !auth?.currentUser) return;
    
    // 1. Delete Firestore profile
    const userDocRef = doc(db, "users", user.uid);
    await deleteDoc(userDocRef);
    
    // 2. Delete Auth user
    if (auth?.currentUser) {
      await deleteUser(auth.currentUser);
    }
    
    setProfile(null);
    setUser(null);
    router.push("/");
  };

  useEffect(() => {
    // Check for existing guest session first
    const existingGuestSession = getGuestSession();
    if (existingGuestSession) {
      setGuestSession(existingGuestSession);
      setProfile(existingGuestSession.profile);
      setIsGuest(true);
      setLoading(false);
      return;
    }

    if (!auth) {
      setLoading(false);
      return;
    }

    let unsubscribeProfile: (() => void) | null = null;

    // Safety timeout to prevent page loader hangs if Firestore or Auth takes too long to connect/respond
    const safetyTimeout = setTimeout(() => {
      console.warn("Auth/Firestore initialization timed out. Bypassing loading screen.");
      setLoading(false);
    }, 2000);

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // 1. Immediately clean up previous profile listener
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      // 2. Reset states for new user
      setUser(firebaseUser);
      setProfile(null);
      setIsGuest(false);
      setGuestSession(null);

      if (firebaseUser && db) {
        const userDocRef = doc(db, "users", firebaseUser.uid);

        // 3. Start fresh listener for the new user
        try {
            unsubscribeProfile = onSnapshot(userDocRef, async (docSnap) => {
              clearTimeout(safetyTimeout);
              if (docSnap.exists()) {
                setProfile(docSnap.data() as UserProfile);
                setLoading(false);
              } else {
                // Create default profile if it doesn't exist
                const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-rose-500'];
                const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
                const trialEndDate = new Date();
                trialEndDate.setDate(trialEndDate.getDate() + 30);
    
                const newProfile: UserProfile = {
                  uid: firebaseUser.uid,
                  displayName: firebaseUser.displayName || 'New Builder',
                  email: firebaseUser.email || '',
                  title: 'Apprentice Developer',
                  bio: 'Setting up my Mirai workspace...',
                  level: 1,
                  avatarColor: randomColor,
                  plan: 'free',
                  cycle: 'monthly',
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
                try {
                    await setDoc(userDocRef, newProfile);
                    setProfile(newProfile);
                } catch (e) {
                    console.error("Failed to create profile:", e);
                    // Fallback to local profile if Firestore is blocked
                    setProfile(newProfile);
                }
                setLoading(false);
              }
            }, (error) => {
              clearTimeout(safetyTimeout);
              console.error("Profile sync error:", error);
              // CRITICAL: If Firestore fails (e.g. database not found), don't stay in loading forever
              setLoading(false);
            });
        } catch (err) {
            clearTimeout(safetyTimeout);
            console.error("Firestore initialization failed:", err);
            setLoading(false);
        }
      } else {
        clearTimeout(safetyTimeout);
        setLoading(false);
      }
    });

    return () => {
      clearTimeout(safetyTimeout);
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      isConfigured: !!auth,
      isGuest,
      guestSession,
      logout,
      refreshProfile,
      deleteAccount,
      startGuestSession,
      convertGuestToUser
    }}>
      {loading ? (
        <div className="fixed inset-0 bg-[#0d1515] z-[9999] flex flex-col items-center justify-center font-mono p-4">
          {/* Subtle cyber background grid/effects */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#00dce508_1px,transparent_1px),linear-gradient(to_bottom,#00dce508_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
          
          <div className="relative flex flex-col items-center gap-6 max-w-sm w-full">
            {/* Hologram loading glow */}
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border border-[#00dce5]/20 rounded-lg animate-ping"></div>
              <div className="absolute inset-0 border-2 border-[#00dce5] rounded-lg animate-[spin_3s_linear_infinite]"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[#00dce5] text-xs font-black tracking-widest animate-pulse">M</span>
              </div>
            </div>

            {/* Boot log / connection statuses */}
            <div className="w-full border border-[#00dce5]/20 bg-[#0d1515]/90 rounded p-4 text-[10px] text-slate-400 select-none shadow-[0_0_30px_rgba(0,220,229,0.05)] font-mono">
              <div className="flex justify-between items-center text-[#00dce5] font-bold mb-2 uppercase tracking-widest">
                <span>MIRAI PROTOCOL</span>
                <span className="animate-pulse text-xs">•</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span>[SYS] INITIATING NEURAL CONNECT...</span>
                  <span className="text-emerald-400">OK</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>[AUTH] SYNCHRONIZING SECURE KEY...</span>
                  <span className="text-yellow-400 animate-pulse font-bold">PENDING</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>[DATA] RETRIEVING PROFILE...</span>
                  <span className="text-slate-500">WAIT</span>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1.5 justify-center text-slate-500 text-[9px] uppercase tracking-widest">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00dce5] animate-ping"></span>
                Establishing Sandbox...
              </div>
            </div>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
