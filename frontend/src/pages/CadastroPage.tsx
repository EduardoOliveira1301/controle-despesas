import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Alerta } from '../components/Alerta';
import { AuthCard } from '../components/AuthCard';
import { BotaoCarregando } from '../components/BotaoCarregando';
import { CampoFormulario } from '../components/CampoFormulario';
import { CampoSenha } from '../components/CampoSenha';
import type { EstadoLogin } from '../contexts/AuthContext';
import { CAMINHOS } from '../routes/caminhos';
import { paraApiError, type ApiError } from '../services/apiError';
import { authService } from '../services/authService';
import {
  TAMANHO_MINIMO_SENHA,
  possuiErros,
  validarEmail,
  validarNovaSenha,
  validarObrigatorio,
} from '../utils/validacoes';

type ErrosCadastro = {
  nome: string | null;
  email: string | null;
  senha: string | null;
};

const SEM_ERROS: ErrosCadastro = { nome: null, email: null, senha: null };

export function CadastroPage() {
  const navegar = useNavigate();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<ErrosCadastro>(SEM_ERROS);
  const [erroApi, setErroApi] = useState<ApiError | null>(null);
  const [cadastrando, setCadastrando] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const novosErros: ErrosCadastro = {
      nome: validarObrigatorio(nome, 'o nome'),
      email: validarEmail(email),
      senha: validarNovaSenha(senha),
    };
    setErros(novosErros);
    if (possuiErros(novosErros)) return;

    setCadastrando(true);
    setErroApi(null);
    try {
      const usuario = await authService.cadastrar({ nome, email, senha });
      const estado: EstadoLogin = {
        mensagem: 'Cadastro concluído. Entre com seu e-mail e senha.',
        email: usuario.email,
      };
      navegar(CAMINHOS.login, { replace: true, state: estado });
    } catch (erro) {
      setErroApi(paraApiError(erro));
      setCadastrando(false);
    }
  }

  return (
    <AuthCard
      titulo="Criar conta"
      subtitulo="Seus registros ficam separados dos de outros usuários."
      rodape={<Link to={CAMINHOS.login}>Já tem conta? Entrar</Link>}
    >
      <form className="formulario" onSubmit={enviar} noValidate>
        {erroApi && <Alerta mensagem={erroApi.message} detalhes={erroApi.detalhes} />}
        <CampoFormulario rotulo="Nome" erro={erros.nome}>
          <input
            className="campo__controle"
            value={nome}
            maxLength={100}
            autoComplete="name"
            onChange={(evento) => setNome(evento.target.value)}
          />
        </CampoFormulario>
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
          ajuda={`Mínimo de ${TAMANHO_MINIMO_SENHA} caracteres.`}
          autoComplete="new-password"
        />
        <BotaoCarregando type="submit" carregando={cadastrando}>
          Cadastrar
        </BotaoCarregando>
      </form>
    </AuthCard>
  );
}
