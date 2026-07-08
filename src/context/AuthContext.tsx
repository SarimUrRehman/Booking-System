import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { UserProfile } from "../types";

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(() => {
    try {
      const storedUser = localStorage.getItem("slate_razor_user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  const [profile, setProfile] = useState<UserProfile | null>(() => {
    try {
      const storedProfile = localStorage.getItem("slate_razor_profile");
      return storedProfile ? JSON.parse(storedProfile) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  const fetchProfile = async (uid: string): Promise<UserProfile | null> => {
    try {
      const userRef = doc(db, "users", uid);
      const docSnap = await getDoc(userRef);
      if (docSnap.exists()) {
        return docSnap.data() as UserProfile;
      }
    } catch (err) {
      console.error("Error fetching user profile from Firestore:", err);
    }
    return null;
  };

  const refreshProfile = async () => {
    if (user && user.uid) {
      const updatedProfile = await fetchProfile(user.uid);
      if (updatedProfile) {
        setProfile(updatedProfile);
        localStorage.setItem("slate_razor_profile", JSON.stringify(updatedProfile));
      }
    }
  };

  const signInWithEmail = async (emailInput: string, passwordInput: string) => {
    setLoading(true);
    const email = emailInput.trim().toLowerCase();

    // Verification of authorized manager credentials
    const isAdminEmail = email === "admin@123" || email === "admin@123.com" || email === "sarim.ur.rehman2006@gmail.com";
    const isCorrectPassword = passwordInput === "Admin123@";

    if (isAdminEmail && isCorrectPassword) {
      const mockUid = "admin-session-uid";
      const mockUser = {
        uid: mockUid,
        email: "admin@123.com",
        displayName: "Admin Manager",
        emailVerified: true,
      };

      const mockProfile: UserProfile = {
        uid: mockUid,
        name: "Admin Manager",
        email: "admin@123.com",
        phone: "+1 (555) SLATE-RAZOR",
        role: "admin",
        createdAt: new Date().toISOString(),
      };

      // Set session
      localStorage.setItem("slate_razor_user", JSON.stringify(mockUser));
      localStorage.setItem("slate_razor_profile", JSON.stringify(mockProfile));

      // Attempt to save to Firestore users collection so admin document exists
      try {
        await setDoc(doc(db, "users", mockUid), mockProfile, { merge: true });
      } catch (firestoreErr) {
        console.warn("Could not write profile to Firestore users table (rules might limit unauth writes), proceeding with local admin state:", firestoreErr);
      }

      setUser(mockUser);
      setProfile(mockProfile);
      setLoading(false);
      return;
    }

    // Support client logging in as standard customer if they want, with local registration on first use
    if (email && passwordInput.length >= 6) {
      const clientUid = `client-${email.replace(/[^a-zA-Z0-9]/g, "-")}`;
      const mockUser = {
        uid: clientUid,
        email: email,
        displayName: email.split("@")[0],
        emailVerified: false,
      };

      const mockProfile: UserProfile = {
        uid: clientUid,
        name: email.split("@")[0].toUpperCase(),
        email: email,
        phone: "",
        role: "customer",
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem("slate_razor_user", JSON.stringify(mockUser));
      localStorage.setItem("slate_razor_profile", JSON.stringify(mockProfile));

      try {
        await setDoc(doc(db, "users", clientUid), mockProfile, { merge: true });
      } catch (firestoreErr) {
        console.warn("Could not write customer profile to Firestore users table:", firestoreErr);
      }

      setUser(mockUser);
      setProfile(mockProfile);
      setLoading(false);
      return;
    }

    // If verification failed
    setLoading(false);
    const errorWithCode = new Error("Invalid credentials");
    (errorWithCode as any).code = "auth/invalid-credential";
    throw errorWithCode;
  };

  const logout = async () => {
    setLoading(true);
    try {
      localStorage.removeItem("slate_razor_user");
      localStorage.removeItem("slate_razor_profile");
      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signInWithEmail, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
