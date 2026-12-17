import './styles/professional.css';
import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import settingsService from './services/settingsService';

// Remove a chave antiga, que guardava um tema único para todo o navegador.
localStorage.removeItem('theme');
settingsService.applyUserTheme();

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);