import api from './api';

/*
 * Validação pública (RF09): o mesmo código pode pertencer a um documento
 * emitido ou a um recibo de pagamento. Procura primeiro um documento e,
 * se não existir, um recibo.
 */
const verificationService = {
    async verify(code) {
        const value = String(code || '').trim().toUpperCase();

        try {
            const response = await api.get(`/verificar/${encodeURIComponent(value)}`);
            return { ...response.data, kind: 'document' };
        } catch (error) {
            if (error.response?.status !== 404) {
                throw error;
            }
        }

        const response = await api.get(`/verificar-recibo/${encodeURIComponent(value)}`);
        return { ...response.data, kind: 'receipt' };
    }
};

export default verificationService;
