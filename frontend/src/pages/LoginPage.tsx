import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Alerta } from '../components/Alerta';
import { AuthCard } from '../components/AuthCard';
import { BotaoCarregando } from '../components/BotaoCarregando';
import { CampoFormulario } from '../components/CampoFormulario';
import { CampoSenha } from '../components/CampoSenha';
import type { EstadoLogin } from '../contexts/AuthContext';
import { useAuth } from '../hooks/useAuth';
import { CAMINHOS } from '../routes/caminhos';
import { paraApiError, type ApiError } from '../services/apiError';
import { possuiErros, validarEmail, validarObrigatorio } from '../utils/validacoes';

type ErrosLogin = {
  email: string | null;
  senha: string | null;
};

const SEM_ERROS: ErrosLogin = { email: null, senha: null };

export function LoginPage() {
  const { entrar } = useAuth();
  const navegar = useNavigate();
  const estado = (useLocation().state ?? {}) as EstadoLogin;

  const [email, setEmail] = useState(estado.email ?? '');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<ErrosLogin>(SEM_ERROS);
  const [erroApi, setErroApi] = useState<ApiError | null>(null);
  const [entrando, setEntrando] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const novosErros: ErrosLogin = {
      email: validarEmail(email),
      senha: validarObrigatorio(senha, 'a senha'),
    };
    setErros(novosErros);
    if (possuiErros(novosErros)) return;

    setEntrando(true);
    setErroApi(null);
    try {
      await entrar(email, senha);
      navegar(CAMINHOS.inicio, { replace: true });
    } catch (erro) {
      setErroApi(paraApiError(erro));
      setEntrando(false);
    }
  }

  return (
    <AuthCard
      titulo="Controle de Despesas"
      subtitulo="Entre para acompanhar suas receitas e despesas."
      rodape={<Link to={CAMINHOS.cadastro}>Não tem conta? Cadastre-se</Link>}
    >
      <form className="formulario" onSubmit={enviar} noValidate>
        {erroApi ? (
          <Alerta mensagem={erroApi.message} detalhes={erroApi.detalhes} />
        ) : (
          estado.mensagem && (
            <Alerta mensagem={estado.mensagem} tipo={estado.tipoMensagem ?? 'sucesso'} />
          )
        )}
        <CampoFormulario rotulo="E-mail" erro={erros.email}>
          <input
            className="campo__controle"
            type="email"
            value={email}
            autoComplete="email"
            onChange={(evento) => setEmail(evento.target.value)}
          />
        </CampoFormulario>
        <CampoSenha
          valor={senha}
          aoAlterar={setSenha}
          erro={erros.senha}
          autoComplete="current-password"
        />
        <BotaoCarregando type="submit" carregando={entrando}>
          Entrar
        </BotaoCarregando>
      </form>
    </AuthCard>
  );
}
