# Relatório da Fase D — evolução funcional controlada

**Data:** 06/12/2026
**Branch de desenvolvimento:** `v2-rebuild`
**Escopo:** perfil completo, integração com calculadoras e regressões de preservação local.

## Entregue

A V2 passou a permitir criar e editar o perfil completo portado da V1: nome, sexo, peso, altura, idade, nível de atividade e preferência de reutilização nas calculadoras. Peso aceita vírgula decimal e é normalizado com duas casas. Os campos são persistidos em `marsbGym_v2_preview.profile`.

A migração explícita da V1 continua somente leitura na origem `marsbGym_v2`. O mapeamento usa `profile.metrics.sex`, `weightKg`, `heightCm`, `age` e `allowReuse`, além de `dietPrefs.restrictions` e `dietPrefs.allergies`. A normalização valida limites e mantém campos desconhecidos. A reutilização do perfil preenche peso, altura, idade, sexo e atividade nas calculadoras de macros, porções e planejador; quando desativada, os formulários não são preenchidos automaticamente.

Nenhum treino, sessão, dieta, histórico, programa salvo ou chave da V1 é reinstalado, apagado ou sobrescrito.

## Proteção e reversibilidade

- Backup V1 confirmado: `/home/ubuntu/MARBS-GYM-v1-before-v2-production-20261108T2140-0300.tar.gz`.
- SHA-256 V1: `dea26be367b250a94fda466a535b5c97ab0e55101c87ca88f84ae7fbc6642ecb`.
- Backup integral pré-Fase D: `/tmp/MARBS-GYM-phaseD-before-20261206T1215Z.tar.gz`.
- SHA-256 backup Fase D: `ddc9c00bc2587fa8772f9dbeebecd9b3dbad3c3786848e2eadad59dd661bf605`.
- Tag pré-alteração: `backup-before-phase-d-20261206T1215Z`.
- `marsbGym_v2` permaneceu somente leitura; `marsbGym_v2_preview` permaneceu o único destino da V2.

## Testes

A regressão nova `tests/phase-d-profile-check.mjs` validou persistência dos campos completos, reutilização nas calculadoras, migração/cancelamento sem alteração das chaves e preservação de treino, sessão e histórico. Também foram executados os testes estáticos de migração, contrato e sintaxe.

A suíte completa executada em `v2-rebuild` terminou com **64 testes aprovados e 0 falhas**, incluindo acessibilidade mobile, migração, calculadoras, dieta, progresso, treino guiado, timer, atualização do PWA e preservação local.

## Limitações

A validação foi automatizada em viewport móvel de 390×844. Não foi declarada validação física em iPhone ou Android; o teste prático no aparelho permanece com o usuário após a publicação.
