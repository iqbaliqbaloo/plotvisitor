"use client";

import { useEffect, useState } from "react";
import {
  getApps
} from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  type User
} from "firebase/auth";

import Logo from "./Logo";
import PlotVisitorNavbar from "../layout/PlotVisitorNavbar";

const ANDROID_URL =
  "https://play.google.com/store/apps/details?id=com.plot.visitor";

const Navbar = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const app = getApps()[0];

    if (!app) {
      // Authentication must be initialized by the existing app.
      const timer = window.setTimeout(
        () => setAuthReady(true), 0
      );
      return () => window.clearTimeout(timer);
    }

    const auth = getAuth(app);

    const unsubscribe = onAuthStateChanged(
      auth,
      currentUser => {
        setUser(currentUser);
        setAuthReady(true);
      },
      error => {
        console.error("Navbar authentication:", error);
        setAuthReady(true);
      }
    );

    return () => unsubscribe();
  }, []);

  async function logout() {
    const app = getApps()[0];
    if (!app) return;

    await signOut(getAuth(app));
    setUser(null);
  }

  return (
    <PlotVisitorNavbar
      logo={<Logo />}
      user={
        user
          ? {
              name: user.displayName,
              photoURL: user.photoURL
            }
          : null
      }
      onLogout={logout}
      routes={{
        home: "/",
        properties: "/portal/properties",
        projects: "/portal/projects",
        dealers: "/portal/dealers",
        about: "/about-us",
        blogs: "/content/blogs",
        news: "/content/news",
        downloadApp: ANDROID_URL,
        compare: "/portal/properties/compare",
        calculators: "/calculators",
        contact: "/contact-us",
        login: "/auth",
        profile: "/portal/account",
        savedProperties: "/portal/account/saved",
        mapSearch: "/portal/properties/search?view=map",
        addProperty: "/portal/account/my-listings/add"
      }}
    />
  );
};

export default Navbar;



