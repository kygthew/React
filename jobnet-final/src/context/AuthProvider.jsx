import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./contexts";
import { logOut, signIn, signUp, subscribeToAuth } from "../services/authService";
import { isFirebaseConfigured } from "../services/firebase";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(isFirebaseConfigured);

  useEffect(
    () =>
      subscribeToAuth((nextUser) => {
        setUser(nextUser);
        setInitializing(false);
      }),
    []
  );

  const login = useCallback((values) => signIn(values), []);

  const signup = useCallback(async (values) => {
    const created = await signUp(values);
    setUser(created);
    return created;
  }, []);

  const logout = useCallback(() => logOut(), []);

  const value = useMemo(
    () => ({ user, initializing, isConfigured: isFirebaseConfigured, login, signup, logout }),
    [user, initializing, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
