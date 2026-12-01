import { BrowserRouter } from 'react-router';
import { AuthProvider } from './contexts/AuthContext';
import { NotificacaoProvider } from './contexts/NotificacaoContext';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter>
      <NotificacaoProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </NotificacaoProvider>
    </BrowserRouter>
  );
}
