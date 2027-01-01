"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="nav-links">
        <Link href="/" className="logo">Tracker wyzwań</Link>
        <Link href="/challenges">Wyzwania</Link>
      </div>
      <div className="nav-links">
        {loading ? null : user ? (
          <>
            <span>{user.name} ({user.role})</span>
            <button onClick={logout}>Wyloguj</button>
          </>
        ) : (
          <>
            <Link href="/login">Zaloguj</Link>
            <Link href="/register">Zarejestruj</Link>
          </>
        )}
      </div>
    </nav>
  );
}