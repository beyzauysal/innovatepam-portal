const TOKEN_KEY = 'innovatepam_token';
const USER_KEY = 'innovatepam_user';

const isBrowser = () => typeof window !== 'undefined';

const readJson = (value) => {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const getToken = () => {
  if (!isBrowser()) {
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token) => {
  if (!isBrowser()) {
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
};

export const removeToken = () => {
  if (!isBrowser()) {
    return;
  }
  localStorage.removeItem(TOKEN_KEY);
};

export const getStoredUser = () => {
  if (!isBrowser()) {
    return null;
  }
  return readJson(localStorage.getItem(USER_KEY));
};

export const setStoredUser = (user) => {
  if (!isBrowser()) {
    return;
  }
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const removeStoredUser = () => {
  if (!isBrowser()) {
    return;
  }
  localStorage.removeItem(USER_KEY);
};

export const persistAuth = ({ token, user }) => {
  setToken(token);
  setStoredUser(user);
};

export const clearPersistedAuth = () => {
  removeToken();
  removeStoredUser();
};

export const getPersistedAuth = () => ({
  token: getToken(),
  user: getStoredUser(),
});
