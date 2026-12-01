import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Layout } from '../components/Layout';
import { useDadosApi } from '../hooks/useDadosApi';
import { CadastroPage } from '../pages/CadastroPage';
import { LoginPage } from '../pages/LoginPage';
import { RotaProtegida, RotaPublica } from '../routes/RotaProtegida';
import { resumoService } from '../services/resumoService';
import { lerSessaoSalva, salvarSessao } from '../services/sessaoStorage';
import type { Sessao } from '../types/api';
import { ApiFalsa } from './apiFalsa';
import { ProvedoresDeTeste } from './ProvedoresDeTeste';

const SESSAO: Sessao = {
  token: 'token-valido',
  usuario: {
    id: 1,
    nome: 'Maria Silva',
    email: 'maria@email.com',
    criadoEm: '2026-10-09T17:18:08Z',
  },
};

function PaginaProtegida() {
  return (
    <Layout titulo="Página protegida">
      <p>Conteúdo protegido</p>
    </Layout>
  );
}

/** Página protegida que consulta a API ao abrir (usada no teste de sessão expirada). */
function PaginaQueConsultaApi() {
  const { dados } = useDadosApi(resumoService.obter);
  return <p>{dados ? 'Resumo carregado' : 'Consultando...'}</p>;
}

function renderizarAplicacao(caminho: string) {
  const usuario = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[caminho]}>
      <ProvedoresDeTeste>
        <Routes>
          <Route element={<RotaPublica />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/cadastro" element={<CadastroPage />} />
          </Route>
          <Route element={<RotaProtegida />}>
            <Route path="/" element={<PaginaProtegida />} />
            <Route path="/consulta" element={<PaginaQueConsultaApi />} />
          </Route>
        </Routes>
      </ProvedoresDeTeste>
    </MemoryRouter>,
  );
  return usuario;
}

describe('login (US02)', () => {
  it('CT03: valida campos vazios sem chamar a API', async () => {
    const api = new ApiFalsa();
    const usuario = renderizarAplicacao('/login');

    await usuario.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByText('Informe o e-mail.')).toBeInTheDocument();
    expect(screen.getByText('Informe a senha.')).toBeInTheDocument();
    expect(api.requisicoes).toHaveLength(0);
  });

  it('CT02: exibe a mensagem de credenciais inválidas', async () => {
    const api = new ApiFalsa();
    api.responderErro(
      'POST',
      '/auth/login',
      401,
      'CREDENCIAIS_INVALIDAS',
      'E-mail ou senha inválidos.',
    );
    const usuario = renderizarAplicacao('/login');

    await usuario.type(screen.getByLabelText('E-mail'), 'maria@email.com');
    await usuario.type(screen.getByLabelText('Senha'), 'errada');
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('E-mail ou senha inválidos.')).toBeInTheDocument();
    expect(lerSessaoSalva()).toBeNull();
  });

  it('CT01: entra, guarda a sessão e abre a página inicial', async () => {
    const api = new ApiFalsa();
    api.responder('POST', '/auth/login', SESSAO);
    const usuario = renderizarAplicacao('/login');

    await usuario.type(screen.getByLabelText('E-mail'), 'maria@email.com');
    await usuario.type(screen.getByLabelText('Senha'), 'senha-segura');
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Conteúdo protegido')).toBeInTheDocument();
    expect(api.feitas('POST', '/auth/login')[0].corpo).toEqual({
      email: 'maria@email.com',
      senha: 'senha-segura',
    });
    expect(lerSessaoSalva()?.token).toBe('token-valido');
  });

  it('informa falha de conexão com o servidor', async () => {
    const api = new ApiFalsa();
    api.falharConexao('POST', '/auth/login');
    const usuario = renderizarAplicacao('/login');

    await usuario.type(screen.getByLabelText('E-mail'), 'maria@email.com');
    await usuario.type(screen.getByLabelText('Senha'), 'senha-segura');
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText(/Não foi possível conectar ao servidor/)).toBeInTheDocument();
  });
});

describe('sessão e proteção de rotas', () => {
  it('sem sessão, uma página protegida leva ao login', () => {
    const api = new ApiFalsa();
    renderizarAplicacao('/');

    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument();
    expect(api.requisicoes).toHaveLength(0);
  });

  it('a sessão salva é restaurada ao reabrir a aplicação', () => {
    const api = new ApiFalsa();
    salvarSessao(SESSAO);

    renderizarAplicacao('/');

    expect(screen.getByText('Conteúdo protegido')).toBeInTheDocument();
    expect(api.requisicoes).toHaveLength(0);
  });

  it('com sessão, a página de login leva à página inicial', () => {
    const api = new ApiFalsa();
    salvarSessao(SESSAO);

    renderizarAplicacao('/login');

    expect(screen.getByText('Conteúdo protegido')).toBeInTheDocument();
    expect(api.requisicoes).toHaveLength(0);
  });

  it('as requisições levam o token da sessão restaurada', async () => {
    const api = new ApiFalsa();
    api.responder('GET', '/resumo', { receitas: 0, despesas: 0, saldo: 0 });
    salvarSessao(SESSAO);

    renderizarAplicacao('/consulta');

    expect(await screen.findByText('Resumo carregado')).toBeInTheDocument();
    expect(api.feitas('GET', '/resumo')[0].cabecalhos.Authorization).toBe('Bearer token-valido');
  });

  it('o botão Sair encerra a sessão e volta ao login', async () => {
    const api = new ApiFalsa();
    salvarSessao(SESSAO);
    const usuario = renderizarAplicacao('/');

    await usuario.click(screen.getByRole('button', { name: 'Sair (Maria Silva)' }));

    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    expect(lerSessaoSalva()).toBeNull();
    expect(api.requisicoes).toHaveLength(0);
  });

  it('token expirado leva ao login com aviso', async () => {
    const api = new ApiFalsa();
    api.responderErro('GET', '/resumo', 401, 'SESSAO_INVALIDA', 'Sessão inválida ou expirada.');
    salvarSessao(SESSAO);

    renderizarAplicacao('/consulta');

    expect(await screen.findByText('Sua sessão expirou. Entre novamente.')).toBeInTheDocument();
    expect(lerSessaoSalva()).toBeNull();
  });
});

describe('cadastro (US01)', () => {
  it('valida nome, e-mail e senha', async () => {
    const api = new ApiFalsa();
    const usuario = renderizarAplicacao('/cadastro');

    await usuario.type(screen.getByLabelText('E-mail'), 'maria');
    await usuario.type(screen.getByLabelText('Senha'), '123');
    await usuario.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(screen.getByText('Informe o nome.')).toBeInTheDocument();
    expect(screen.getByText('Informe um e-mail válido.')).toBeInTheDocument();
    expect(screen.getByText('A senha deve ter pelo menos 8 caracteres.')).toBeInTheDocument();
    expect(api.requisicoes).toHaveLength(0);
  });

  it('cadastra e leva ao login com confirmação e e-mail preenchido', async () => {
    const api = new ApiFalsa();
    api.responder('POST', '/auth/register', SESSAO.usuario, 201);
    const usuario = renderizarAplicacao('/cadastro');

    await usuario.type(screen.getByLabelText('Nome'), 'Maria Silva');
    await usuario.type(screen.getByLabelText('E-mail'), 'maria@email.com');
    await usuario.type(screen.getByLabelText('Senha'), 'senha-segura');
    await usuario.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(
      await screen.findByText('Cadastro concluído. Entre com seu e-mail e senha.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toHaveValue('maria@email.com');
    expect(api.feitas('POST', '/auth/register')[0].corpo).toEqual({
      nome: 'Maria Silva',
      email: 'maria@email.com',
      senha: 'senha-segura',
    });
  });

  it('exibe e-mail já cadastrado', async () => {
    const api = new ApiFalsa();
    api.responderErro(
      'POST',
      '/auth/register',
      409,
      'EMAIL_JA_CADASTRADO',
      'Este e-mail já está cadastrado.',
    );
    const usuario = renderizarAplicacao('/cadastro');

    await usuario.type(screen.getByLabelText('Nome'), 'Maria Silva');
    await usuario.type(screen.getByLabelText('E-mail'), 'maria@email.com');
    await usuario.type(screen.getByLabelText('Senha'), 'senha-segura');
    await usuario.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeInTheDocument();
  });
});
