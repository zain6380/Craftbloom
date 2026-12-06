import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Outlet } from "react-router-dom";
import {
  supabase,
  supabaseConfigurationError,
} from "../../services/supabase.js";
import "../../styles/admin/admin.css";

const AdminAuthContext = createContext(null);

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return context;
}

export default function AdminAuthProvider() {
  const [auth, setAuth] = useState({
    session: null,
    isAdmin: false,
    role: null,
    loading: true,
    error: null,
  });
  const configured = Boolean(supabase);

  useEffect(() => {
    if (!supabase) {
      setAuth({
        session: null,
        isAdmin: false,
        role: null,
        loading: false,
        error: supabaseConfigurationError,
      });
      return undefined;
    }

    let active = true;

    const applySession = async (session) => {
      if (!active) return;
      setAuth((current) => ({
        ...current,
        session,
        loading: true,
        error: null,
      }));

      if (!session) {
        setAuth({
          session: null,
          isAdmin: false,
          role: null,
          loading: false,
          error: null,
        });
        return;
      }

      const { data, error } = await supabase
        .from("admin_users")
        .select("user_id, role")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (!active) return;
      setAuth({
        session,
        isAdmin: Boolean(data),
        role: data?.role ?? null,
        loading: false,
        error: error?.message ?? null,
      });
    };

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          if (active) {
            setAuth({
              session: null,
              isAdmin: false,
              role: null,
              loading: false,
              error: error.message,
            });
          }
          return;
        }
        return applySession(data.session);
      })
      .catch((error) => {
        if (active) {
          setAuth({
            session: null,
            isAdmin: false,
            role: null,
            loading: false,
            error: error.message,
          });
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => {
        applySession(session).catch((error) => {
          if (active) {
            setAuth({
              session,
              isAdmin: false,
              role: null,
              loading: false,
              error: error.message,
            });
          }
        });
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    if (!supabase) {
      throw new Error(
        supabaseConfigurationError ??
          "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;

    const { data: membership, error: membershipError } = await supabase
      .from("admin_users")
      .select("user_id, role")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (membershipError || !membership) {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        throw new Error(
          `Admin access was not granted, and sign-out failed: ${signOutError.message}`
        );
      }
      if (membershipError) throw membershipError;
      throw new Error("This account is not authorized to access the admin area.");
    }

    setAuth({
      session: data.session,
      isAdmin: true,
      role: membership.role,
      loading: false,
      error: null,
    });
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setAuth({
      session: null,
      isAdmin: false,
      role: null,
      loading: false,
      error: null,
    });
  }, []);

  const value = useMemo(
    () => ({
      ...auth,
      configured,
      signIn,
      signOut,
    }),
    [auth, configured, signIn, signOut]
  );

  return (
    <AdminAuthContext.Provider value={value}>
      <Outlet />
    </AdminAuthContext.Provider>
  );
}
