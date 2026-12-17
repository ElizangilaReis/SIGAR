import api from './api';

const settingsService = {
async get() {
const response = await api.get('/settings');
return response.data.data;
},

async update(data) {
    const response = await api.put('/settings', data);
    return response.data;
},

async uploadLogo(file) {
    const formData = new FormData();
    formData.append('logo', file);

    const response = await api.post(
        '/settings/logo',
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }
    );

    return response.data;
},

async backup() {
    const response = await api.get(
        '/settings/backup',
        {
            responseType: 'blob',
        }
    );

    const url = window.URL.createObjectURL(response.data);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'backup.sql';

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);
},

/*
 * Tema por utilizador: a escolha fica guardada para a conta com sessão
 * iniciada (chave sigar_theme_<id>), e não para o navegador inteiro.
 * Sem sessão (login, páginas públicas) usa-se sempre o tema claro.
 */
themeKey() {
    try {
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        return user?.id ? `sigar_theme_${user.id}` : null;
    } catch {
        return null;
    }
},

applyTheme(theme, { save = true } = {}) {
    const key = this.themeKey();

    if (save && key) {
        localStorage.setItem(key, theme);
    }

    let appliedTheme = theme;

    if (theme === 'system') {
        appliedTheme = window.matchMedia(
            '(prefers-color-scheme: dark)'
        ).matches
            ? 'dark'
            : 'light';
    }

    document.body.classList.remove(
        'theme-light',
        'theme-dark'
    );

    document.body.classList.add(
        `theme-${appliedTheme}`
    );
},

getCurrentTheme() {
    const key = this.themeKey();
    return (key && localStorage.getItem(key)) || 'light';
},

/* Aplica o tema da conta que acabou de entrar (ou o claro, sem sessão). */
applyUserTheme() {
    this.applyTheme(this.getCurrentTheme(), { save: false });
},

};

export default settingsService;
