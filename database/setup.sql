-- Criação dos bancos e do usuário de acesso da aplicação.
-- Execute uma única vez com um usuário administrador do MySQL (ex.: root):
--   mysql -u root -p < database/setup.sql
-- Antes de executar, troque 'TROQUE_ESTA_SENHA' por uma senha forte e use a
-- mesma senha na variável DB_PASSWORD do arquivo backend/.env.

CREATE DATABASE IF NOT EXISTS controle_despesas
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

CREATE DATABASE IF NOT EXISTS controle_despesas_test
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

CREATE USER IF NOT EXISTS 'controle_app'@'localhost' IDENTIFIED BY 'TROQUE_ESTA_SENHA';
CREATE USER IF NOT EXISTS 'controle_app'@'127.0.0.1' IDENTIFIED BY 'TROQUE_ESTA_SENHA';

GRANT ALL PRIVILEGES ON controle_despesas.* TO 'controle_app'@'localhost';
GRANT ALL PRIVILEGES ON controle_despesas_test.* TO 'controle_app'@'localhost';
GRANT ALL PRIVILEGES ON controle_despesas.* TO 'controle_app'@'127.0.0.1';
GRANT ALL PRIVILEGES ON controle_despesas_test.* TO 'controle_app'@'127.0.0.1';

FLUSH PRIVILEGES;
