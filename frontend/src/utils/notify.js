import { toast } from "react-toastify";

/*
 * Mensagens do sistema (avisos no canto do ecrã).
 * Use em vez de alert():
 *   notify.success("Pedido criado com sucesso.");
 *   notify.error(error, "Não foi possível criar o pedido.");
 */

// Extrai a mensagem mais útil de um erro do Axios/Laravel.
export function errorMessage(error, fallback = "Ocorreu um erro inesperado. Tente novamente.") {
    if (!error) return fallback;
    if (typeof error === "string") return error;

    const data = error.response?.data;

    if (data?.errors && typeof data.errors === "object") {
        const first = Object.values(data.errors).flat()[0];
        if (first) return first;
    }

    if (data?.message) return data.message;

    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        return "Sem ligação ao servidor. Verifique a sua internet ou se a API está em execução.";
    }

    return fallback;
}

const base = { toastId: undefined };

export const notify = {
    success(message, options = {}) {
        return toast.success(message, { ...base, ...options });
    },
    info(message, options = {}) {
        return toast.info(message, { ...base, ...options });
    },
    warning(message, options = {}) {
        return toast.warning(message, { ...base, ...options });
    },
    // Aceita um texto ou o próprio erro do pedido HTTP.
    error(errorOrMessage, fallback, options = {}) {
        const message = errorMessage(errorOrMessage, fallback);
        return toast.error(message, { toastId: message, ...options });
    },
};

export default notify;
