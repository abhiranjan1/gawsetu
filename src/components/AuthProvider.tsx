"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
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
  isAdmin: boolean;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const unsubscribeProfileRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    connectEmulatorsOnce();
    initAppCheckOnce();

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // A previous user's profile listener (if any) is no longer valid —
      // onAuthStateChanged's own return value is ignored by Firebase, so
      // this has to be torn down explicitly or it leaks on every sign-in.
      unsubscribeProfileRef.current?.();
      unsubscribeProfileRef.current = null;

      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      // The "admin" custom claim is set only by a Cloud Function (Stage 6),
      // never by the client. Force-refresh so a newly granted claim shows up
      // without requiring a fresh sign-in.
      const tokenResult = await firebaseUser.getIdTokenResult(true);
      setIsAdmin(tokenResult.claims.admin === true);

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

      unsubscribeProfileRef.current = onSnapshot(ref, (snap) => {
        const data = snap.data();
        setProfile({
          phone: data?.phone ?? firebaseUser.phoneNumber ?? null,
          preferredLanguage: data?.preferredLanguage ?? "hi",
          status: data?.status ?? "active",
        });
        setLoading(false);
      });
    });

    return () => {
      unsubscribeAuth();
      unsubscribeProfileRef.current?.();
    };
  }, []);

  async function logout() {
    await signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
