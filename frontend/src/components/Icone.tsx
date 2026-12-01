// Ícones simples em SVG, desenhados com traço e herdando a cor do texto.

const CAMINHOS = {
  entrada: 'M12 19V5M5 12l7-7 7 7',
  saida: 'M12 5v14M5 12l7 7 7-7',
  mais: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  menu: 'M4 7h16M4 12h16M4 17h16',
  fechar: 'M6 6l12 12M18 6L6 18',
  voltar: 'M19 12H5M11 18l-6-6 6-6',
  sair: 'M9 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3M16 17l5-5-5-5M21 12H9',
  lixeira: 'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3',
  carteira: 'M3 7h18v12H3zM3 7l2-3h12l2 3M16 13h2',
  etiqueta: 'M3 12V4h8l10 10-8 8L3 12zM7.5 7.5h.01',
  aviso:
    'M12 9v4M12 17h.01M10.3 4.2L2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z',
  sucesso: 'M20 6L9 17l-5-5',
  semConexao:
    'M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.7M19 13a10 10 0 0 0-2.1-1.5M12 20h.01',
  vazio: 'M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6l2-8z',
  seta: 'M9 6l6 6-6 6',
} as const;

export type NomeIcone = keyof typeof CAMINHOS;

interface IconeProps {
  nome: NomeIcone;
  tamanho?: number;
}

export function Icone({ nome, tamanho = 20 }: IconeProps) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={CAMINHOS[nome]} />
    </svg>
  );
}
