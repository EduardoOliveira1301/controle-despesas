import { Link } from 'react-router';
import { EstadoVazio } from '../components/EstadoVazio';
import { CAMINHOS } from '../routes/caminhos';

export function PaginaNaoEncontrada() {
  return (
    <main>
      <EstadoVazio
        icone="aviso"
        mensagem="O endereço acessado não existe."
        acao={
          <Link to={CAMINHOS.inicio} className="botao botao--primario">
            Ir para a página inicial
          </Link>
        }
      />
    </main>
  );
}
