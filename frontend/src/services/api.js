import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

// Adiciona automaticamente o token em todas as requisições
api.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;

});

// Trata erros comuns em todos os pedidos
api.interceptors.response.use(

    (response) => response,

    (error) => {

        const status = error.response?.status;

        // Sessão expirada ou token inválido: volta ao login com aviso.
        if (status === 401 && localStorage.getItem("token")) {

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            sessionStorage.setItem(
                "sigar_login_notice",
                "A sua sessão expirou. Inicie sessão novamente."
            );

            window.location.href = "/login";

        }

        // Mensagens claras para erros sem resposta útil do servidor.
        if (error.response?.data && typeof error.response.data === "object" && !error.response.data.message) {
            if (status === 403) error.response.data.message = "Não tem permissão para realizar esta operação.";
            if (status === 404) error.response.data.message = "O registo pedido não foi encontrado.";
            if (status === 429) error.response.data.message = "Demasiadas tentativas. Aguarde um momento e tente novamente.";
            if (status >= 500) error.response.data.message = "Erro interno do servidor. Tente novamente dentro de instantes.";
        }

        return Promise.reject(error);

    }

);

export default api;
