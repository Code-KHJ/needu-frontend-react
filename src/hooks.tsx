import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { api, client, errorMessage } from "./api";
import { demo, demoEnabled } from "./demo";
import type { Profile } from "./types";
export function useData<T>(
  resource: string,
  params: Record<string, unknown> = {},
  enabled = true,
) {
  const [data, setData] = useState<T | null>(null),
    [loading, setLoading] = useState(enabled),
    [error, setError] = useState(""),
    [revision, setRevision] = useState(0);
  const key = JSON.stringify(params);
  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    let live = true;
    setLoading(true);
    setError("");
    api
      .read<T>(resource, JSON.parse(key), controller.signal)
      .then((value) => {
        if (live) setData(value);
      })
      .catch((e) => {
        if (live) setError(errorMessage(e));
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
      controller.abort();
    };
  }, [resource, key, enabled, revision]);
  return { data, loading, error, reload: () => setRevision((x) => x + 1) };
}
const AuthContext = createContext<{
  profile: Profile | null;
  loading: boolean;
  refresh: () => Promise<void>;
  error: string;
}>({ profile: null, loading: true, refresh: async () => {}, error: "" });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const version = useRef(0);
  const profileRef = useRef<Profile | null>(null);
  const refresh = useCallback(async () => {
    const request = ++version.current;
    if (!profileRef.current) setLoading(true);
    try {
      let me = await api.read<Profile | null>("me");
      if (me?.policy_accepted && (me.email_verified || me.phone_verified)) {
        try {
          await api.command("attendance");
          me = await api.read<Profile | null>("me");
        } catch {
          /* Missing SMS verification must not prevent account settings. Writes still enforce DB policy. */
        }
      }
      if (request === version.current) {
        profileRef.current = me;
        setProfile(me);
        setError("");
      }
    } catch (e) {
      if (request === version.current) {
        profileRef.current = null;
        setProfile(null);
        setError(errorMessage(e));
      }
    } finally {
      if (request === version.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
    let unsubscribe: (() => void) | undefined;
    if (demoEnabled)
      unsubscribe = demo.listen(() => {
        setLoading(true);
        void refresh();
      });
    else if (client) {
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        if (session?.user.id !== profileRef.current?.id) setLoading(true);
        setTimeout(() => void refresh(), 0);
      });
      unsubscribe = () => data.subscription.unsubscribe();
    }
    return () => {
      version.current++;
      unsubscribe?.();
    };
  }, [refresh]);
  return (
    <AuthContext.Provider value={{ profile, loading, refresh, error }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
export function useTask() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const run = async (task: () => Promise<string | void>) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      setMessage((await task()) ?? "");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, message, run, setMessage };
}
