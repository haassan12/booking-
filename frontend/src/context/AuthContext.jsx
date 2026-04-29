import React, { createContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem('access');
            if (token) {
                try {
                    // Check if token is expired before asking the server
                    const decoded = jwtDecode(token);
                    if (decoded.exp * 1000 < Date.now()) {
                        throw new Error("Token expired");
                    }
                    const res = await api.get('/auth/profile/');
                    setUser(res.data);
                } catch (err) {
                    // If fetch profile fails (invalid token), context handles clearing it
                    setUser(null);
                }
            }
            setLoading(false);
        };
        loadUser();
    }, []);

    const login = async (email, password) => {
        const res = await api.post('/auth/login/', { email, password });
        localStorage.setItem('access', res.data.tokens.access);
        localStorage.setItem('refresh', res.data.tokens.refresh);
        setUser(res.data.user);
        return res.data;
    };

    const register = async (userData) => {
        const res = await api.post('/auth/register/', userData);
        localStorage.setItem('access', res.data.tokens.access);
        localStorage.setItem('refresh', res.data.tokens.refresh);
        setUser(res.data.user);
        return res.data;
    };

    const logout = async () => {
        try {
            const refresh = localStorage.getItem('refresh');
            if (refresh) {
                await api.post('/auth/logout/', { refresh });
            }
        } catch (err) {
            console.error("Logout failed:", err);
        } finally {
            localStorage.removeItem('access');
            localStorage.removeItem('refresh');
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
