-- Estrutura do banco do Aplicativo de Controle de Despesas Pessoais.
-- O script é idempotente: pode ser executado novamente sem apagar dados.

CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT uq_usuarios_email UNIQUE (email)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(60) NOT NULL,
  tipo ENUM('receita', 'despesa') NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  -- Permite que movimentacoes referencie (categoria, usuário) juntos.
  CONSTRAINT uq_categorias_id_usuario UNIQUE (id, usuario_id),
  CONSTRAINT uq_categorias_usuario_tipo_nome UNIQUE (usuario_id, tipo, nome),
  CONSTRAINT fk_categorias_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS movimentacoes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  descricao VARCHAR(120) NOT NULL,
  valor DECIMAL(12, 2) NOT NULL,
  tipo ENUM('receita', 'despesa') NOT NULL,
  data DATE NOT NULL,
  categoria_id INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_movimentacoes_usuario_data (usuario_id, data),
  CONSTRAINT ck_movimentacoes_valor_positivo CHECK (valor > 0),
  -- A chave composta garante no próprio banco que a categoria pertence ao mesmo usuário.
  CONSTRAINT fk_movimentacoes_categoria_usuario FOREIGN KEY (categoria_id, usuario_id)
    REFERENCES categorias (id, usuario_id),
  CONSTRAINT fk_movimentacoes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
