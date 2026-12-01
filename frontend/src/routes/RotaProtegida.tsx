import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { CAMINHOS } from './caminhos';

/** Exige sessão: sem ela, leva ao login. */
export function RotaProtegida() {
  const { autenticado } = useAuth();
  return autenticado ? <Outlet /> : <Navigate to={CAMINHOS.login} replace />;
}

/** Login e cadastro: com sessão ativa, leva à página inicial. */
export function RotaPublica() {
  const { autenticado } = useAuth();
  return autenticado ? <Navigate to={CAMINHOS.inicio} replace /> : <Outlet />;
}
