import { useState, useEffect, useCallback } from 'react';
import { STORAGE_KEYS } from '../constants/budget.js';

const USERS_STORAGE_KEY = 'ebt_registered_users_v1';
const SESSION_STORAGE_KEY = 'ebt_active_session_v1';

const SUPER_ADMIN_EMAIL = (
  import.meta.env.VITE_SUPER_ADMIN_EMAIL || ''
)
  .trim()
  .toLowerCase();

const SHARED_GUEST_ACCOUNT = {
  id: 'shared_guest_user',
  name: 'Guest User',
  email: 'guest@ledgerflow.app',
  password: 'Guest@1234',
  role: 'user',
  isFreshGuest: true,
  createdAt: '2026-01-01T00:00:00.000Z',
};

function clearPreviousGuestData() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (
        key &&
        (key.startsWith(`${STORAGE_KEYS.TRANSACTIONS}_shared_guest_`) ||
          key.startsWith(`${STORAGE_KEYS.BUDGET}_shared_guest_`))
      ) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage access errors
  }
}

function readUsers() {
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];

    const hasGuest = list.some(
      (u) => u.email?.toLowerCase() === SHARED_GUEST_ACCOUNT.email
    );
    if (!hasGuest) {
      const updated = [SHARED_GUEST_ACCOUNT, ...list];
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    }

    return list;
  } catch {
    return [SHARED_GUEST_ACCOUNT];
  }
}

function writeUsers(users) {
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function sanitizeSessionUser(user) {
  const email = (user.email || '').toLowerCase();
  const isSuperAdmin =
    user.role === 'super_admin' ||
    (Boolean(SUPER_ADMIN_EMAIL) && email === SUPER_ADMIN_EMAIL);

  const isFreshGuest =
    Boolean(user.isFreshGuest) || email === SHARED_GUEST_ACCOUNT.email;

  return {
    id: isFreshGuest ? `shared_guest_${Date.now()}` : user.id,
    name: user.name,
    email: user.email,
    role: isSuperAdmin ? 'super_admin' : 'user',
    isSuperAdmin,
    isFreshGuest,
    isDemo: Boolean(user.isDemo),
  };
}

export function useAuth() {
  const [user, setUser] = useState(() => {
    try {
      readUsers();
      const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!rawSession) return null;
      return JSON.parse(rawSession);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [user]);

  const signUp = useCallback(async ({ name, email, password }) => {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, error: 'Please enter your full name (min. 2 characters).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' };
    }

    const users = readUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please Sign In.' };
    }

    const isSuperAdmin =
      Boolean(SUPER_ADMIN_EMAIL) && cleanEmail === SUPER_ADMIN_EMAIL;

    const newUser = {
      id: `user_${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password,
      role: isSuperAdmin ? 'super_admin' : 'user',
      createdAt: new Date().toISOString(),
    };

    writeUsers([...users, newUser]);
    setUser(sanitizeSessionUser(newUser));
    return { ok: true };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please enter both email and password.' };
    }

    const users = readUsers();
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!found) {
      return { ok: false, error: 'No account found with that email address.' };
    }
    if (found.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    if (cleanEmail === SHARED_GUEST_ACCOUNT.email) {
      clearPreviousGuestData();
    }

    setUser(sanitizeSessionUser(found));
    return { ok: true };
  }, []);

  const signInDemo = useCallback(() => {
    setUser(
      sanitizeSessionUser({
        id: 'demo_user_local',
        name: 'Demo Workspace',
        email: 'demo@ledgerflow.app',
        role: 'user',
        isDemo: true,
      })
    );
  }, []);

  const signOut = useCallback(() => {
    clearPreviousGuestData();
    setUser(null);
  }, []);

  return {
    user,
    authLoading: false,
    signUp,
    signIn,
    signInDemo,
    signOut,
  };
}
