import { create } from "zustand";

const useAuthStore = create((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,

    login: (userData, token) => {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userData));

        set({
            user: userData,
            token,
            isAuthenticated: true,
        });
    },

    updateUser: (userData) =>
        set((state) => {
            const mergedUser = {
                ...(state.user || {}),
                ...userData,
            };

            localStorage.setItem("user", JSON.stringify(mergedUser));

            return {
                ...state,
                user: mergedUser,
            };
        }),

    logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        set({
            user: null,
            token: null,
            isAuthenticated: false,
        });
    },

    loadFromStorage: () => {
        const token = localStorage.getItem("token");
        const userString = localStorage.getItem("user");

        if (!token || !userString) {
            return set({
                user: null,
                token: null,
                isAuthenticated: false,
            });
        }

        try {
            const user = JSON.parse(userString);
            return set({
                user,
                token,
                isAuthenticated: true,
            });
        } catch (error) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            return set({
                user: null,
                token: null,
                isAuthenticated: false,
            });
        }
    },
}));

export default useAuthStore;
