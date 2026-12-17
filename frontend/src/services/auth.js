
import api from "./api";
import { errorMessage } from "../utils/notify";
import settingsService from "./settingsService";

/**
 * LOGIN
 * Estudante: número de estudante
 * Funcionário: número de funcionário
 * Administrador: email
 */
export async function login(login, password) {
    try {
        const response = await api.post("/login", {
            login,
            password
        });

        localStorage.setItem("token", response.data.token);

        localStorage.setItem(
            "user",
            JSON.stringify(response.data.user)
        );

        // Cada conta tem o seu próprio tema.
        settingsService.applyUserTheme();

        return response.data.user;

    } catch (error) {
        throw new Error(
            errorMessage(error, "Erro ao efectuar login.")
        );
    }
}

/**
 * LOGOUT
 */
export async function logout() {
    try {
        await api.post("/logout");
    } catch {
        // Limpa a sessão local mesmo que o token tenha expirado.
    } finally {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        settingsService.applyUserTheme();
    }
}

/**
 * UTILIZADOR AUTENTICADO
 */
export function getUser() {
    try {
        const user = localStorage.getItem("user");
        return user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
}

/**
 * VERIFICAR AUTENTICAÇÃO
 */
export function isAuthenticated() {
    return !!localStorage.getItem("token");
}

/**
 * PERFIL DO UTILIZADOR
 */
export function getRole() {
    return getUser()?.role || null;
}

/**
 * SOLICITAR RECUPERAÇÃO DA PALAVRA-PASSE
 */
export async function forgotPassword(email) {
    try {
        const response = await api.post("/forgot-password", {
            email
        });

        return response.data;

    } catch (error) {
        throw new Error(
            error.response?.data?.message ||
            "Não foi possível solicitar a recuperação da palavra-passe."
        );
    }
}

/**
 * REDEFINIR PALAVRA-PASSE
 */
export async function resetPassword(data) {
    try {
        const response = await api.post("/reset-password", {
            email: data.email,
            token: data.token,
            password: data.password,
            password_confirmation: data.password_confirmation
        });

        return response.data;

    } catch (error) {
        throw new Error(
            error.response?.data?.message ||
            "Não foi possível redefinir a palavra-passe."
        );
    }
}

/**
 * ALTERAR PALAVRA-PASSE DO UTILIZADOR AUTENTICADO
 */
export async function changePassword(data) {
    try {
        const response = await api.put("/change-password", {
            current_password: data.current_password,
            password: data.password,
            password_confirmation: data.password_confirmation
        });

        return response.data;

    } catch (error) {
        throw new Error(
            error.response?.data?.message ||
            "Não foi possível alterar a palavra-passe."
        );
    }
}
