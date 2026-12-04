
const TOKEN_KEY = "ticketflow_token";

// Save JWT token
export const setToken = (token) => {
    localStorage.setItem(TOKEN_KEY, token);
};

// Retrieve JWT token
export const getToken = () => {
    return localStorage.getItem(TOKEN_KEY);
};

// Remove JWT token
export const removeToken = () => {
    localStorage.removeItem(TOKEN_KEY);
};

// Check whether a token exists
export const hasToken = () => {
    return Boolean(getToken());
};
