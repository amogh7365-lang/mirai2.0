"use client";

import { useAuth } from "./AuthContext";
import { formatGuestSessionTimeRemaining } from "@/lib/guestSession";
import { Clock, UserPlus, X } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function GuestBanner() {
  const { isGuest, convertGuestToUser } = useAuth();
  const [timeRemaining, setTimeRemaining] = useState("");
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (!isGuest) return;

    // Update time remaining every minute
    const updateTime = () => {
      setTimeRemaining(formatGuestSessionTimeRemaining());
    };

    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [isGuest]);

  if (!isGuest || isDismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-purple-600/95 via-pink-600/95 to-purple-600/95 backdrop-blur-sm border-b border-white/10 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="flex items-center gap-2 text-white">
              <Clock className="h-4 w-4 animate-pulse" />
              <span className="text-sm font-bold">Guest Mode</span>
            </div>
            <div className="hidden sm:block text-white/90 text-sm">
              {timeRemaining} • Full access trial
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={convertGuestToUser}
              className="bg-white text-purple-600 px-4 py-2 rounded-xl font-bold text-sm hover:bg-purple-50 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Create Account</span>
              <span className="sm:hidden">Sign Up</span>
            </button>

            <button
              onClick={() => setIsDismissed(true)}
              className="text-white/80 hover:text-white transition-colors p-1"
              aria-label="Dismiss banner"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
