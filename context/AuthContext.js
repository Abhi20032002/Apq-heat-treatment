import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for persisted login state
        const loadAuthState = async () => {
            try {
                const value = await AsyncStorage.getItem('isAuthenticated');
                if (value === 'true') {
                    setIsAuthenticated(true);
                }
            } catch (e) {
                console.error('Failed to load auth state', e);
            } finally {
                setIsLoading(false);
            }
        };
        loadAuthState();
    }, []);

    const login = async (username, password) => {
        // Hardcoded credentials for now
        if (username === 'manager' && password === '1234') {
            setIsAuthenticated(true);
            await AsyncStorage.setItem('isAuthenticated', 'true');
            return true;
        }
        return false;
    };

    const logout = async () => {
        setIsAuthenticated(false);
        await AsyncStorage.removeItem('isAuthenticated');
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
