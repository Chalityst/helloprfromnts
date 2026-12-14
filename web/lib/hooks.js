"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { ApiError, getSession, me } from "./api";

/** The signed-in user (from localStorage), kept in sync across tabs and on login/logout. null if signed out. */
export function useSession() {
  // undefined until mounted, so server and first client render agree.
  const [session, setSession] = React.useState(undefined);
  React.useEffect(() => {
    const sync = () => setSession(getSession());
    sync();
    window.addEventListener("helloprfromnts-auth", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("helloprfromnts-auth", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return session;
}

/**
 * For signed-in-only screens: sends signed-out visitors to /login and returns
 * the current user once the token checks out (null while checking).
 */
export function useRequireUser() {
  const router = useRouter();
  const session = useSession();
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    if (session === undefined) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    setUser(session.user);
    // Confirms the token is still good (refreshing it if needed) and picks up profile changes.
    me().then(setUser).catch((e) => {
      if (e instanceof ApiError && e.status === 401) router.replace("/login");
    });
  }, [session, router]);

  return user;
}

/** Runs an async loader; returns { data, error, loading, reload }. */
export function useLoad(loader, deps) {
  const [state, setState] = React.useState({ data: undefined, error: null, loading: true });
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    loader()
      .then((data) => live && setState({ data, error: null, loading: false }))
      .catch((error) => live && setState((s) => ({ data: s.data, error, loading: false })));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = React.useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

/** Short-lived toast message, matching the screens' existing toast pattern. */
export function useToast(ms = 2600) {
  const [toast, setToast] = React.useState("");
  const timer = React.useRef(null);
  const flash = React.useCallback((msg) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), ms);
  }, [ms]);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  return [toast, flash];
}

/** Calls `onEscape` when Escape is pressed while `active` (dialogs, lightboxes, popovers). */
export function useEscape(onEscape, active = true) {
  const ref = React.useRef(onEscape);
  ref.current = onEscape;
  React.useEffect(() => {
    if (!active) return;
    const onKey = (e) => { if (e.key === "Escape") ref.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);
}
