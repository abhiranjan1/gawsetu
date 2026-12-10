"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, connectEmulatorsOnce, db, initAppCheckOnce } from "@/lib/firebase";

export type Profile = {
  phone: string | null;
  preferredLanguage: "hi" | "en";
  status: "active" | "blocked";
};

type AuthContextValue = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  loading: true,
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    connectEmulatorsOnce();
    initAppCheckOnce();

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      // Ensure a profiles/{uid} doc exists the first time someone verifies OTP.
      // Fields beyond this are filled in later (location, village, etc.).
      const ref = doc(db, "profiles", firebaseUser.uid);
      await setDoc(
        ref,
        {
          phone: firebaseUser.phoneNumber ?? null,
          lastSeenAt: serverTimestamp(),
        },
        { merge: true }
      );

      const unsubscribeProfile = onSnapshot(ref, (snap) => {
        const data = snap.data();
        setProfile({
          phone: data?.phone ?? firebaseUser.phoneNumber ?? null,
          preferredLanguage: data?.preferredLanguage ?? "hi",
          status: data?.status ?? "active",
        });
        setLoading(false);
      });

      return () => unsubscribeProfile();
    });

    return () => unsubscribeAuth();
  }, []);

  async function logout() {
    await signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
