import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { getToken, getStoredUser, removeToken, setToken, setStoredUser, StoredUser } from '../utils/auth';

interface AuthState {
  user: StoredUser | null;
  token: string | null;
}

type AuthAction =
  | { type: 'LOGIN'; user: StoredUser; token: string }
  | { type: 'LOGOUT' };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return { user: action.user, token: action.token };
    case 'LOGOUT':
      return { user: null, token: null };
    default:
      return state;
  }
}

interface AuthContextValue {
  user: StoredUser | null;
  token: string | null;
  login: (user: StoredUser, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: getStoredUser(),
    token: getToken(),
  });

  useEffect(() => {
    if (state.token) {
      setToken(state.token);
    }
    if (state.user) {
      setStoredUser(state.user);
    }
  }, [state]);

  function login(user: StoredUser, token: string) {
    setToken(token);
    setStoredUser(user);
    dispatch({ type: 'LOGIN', user, token });
  }

  function logout() {
    removeToken();
    dispatch({ type: 'LOGOUT' });
  }

  return (
    <AuthContext.Provider value={{ user: state.user, token: state.token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
