import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { configureAuth } from './auth';
import App from './App';
import './index.css';

configureAuth({
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
admin_first_name