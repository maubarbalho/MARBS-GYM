# Relatório da Fase C — desempenho e manutenção

**Data:** 29/11/2026
**Projeto:** MARSB-GYM V2
**Branch de desenvolvimento:** `v2-rebuild`
**Escopo executado:** otimização segura do timer, redução de trabalho em segundo plano e regressão de preservação de dados.

## Pré-condições

A branch `v2-rebuild` estava limpa e sincronizada com `origin/v2-rebuild` no commit `eabf9391dee3c050b50996a02448848cf2160e95`. O clone de produção também estava limpo e sincronizado com `origin/main` no commit `fd8a14edb741b06bc28b42d2492f03e3ca63bb50`.

Foi criado o rollback `backup-before-phase-c-20261129T1204Z`, apontando para o commit anterior à Fase C.

Backup integral antes da alteração:

`/tmp/MARBS-GYM-phaseC-before-20261129T1204Z.tar.gz`

SHA-256:

`c24e377f822b5b70cb2adef7f73a6491f89002224b7c741e0edb7d3229f28d28`

O backup da V1 permaneceu disponível e íntegro:

`/home/ubuntu/MARBS-GYM-v1-before-v2-production-20261108T2140-0300.tar.gz`

SHA-256:

`dea26be367b250a94fda466a535b5c97ab0e55101c87ca88f84ae7fbc6642ecb`

## Alterações

- O timer visual passou de um intervalo de 250 ms para 1 segundo, compatível com a precisão exibida no formato `MM:SS`.
- Quando a página fica oculta, o ticker do timer é encerrado; ao retornar por `visibilitychange`, `pageshow` ou `focus`, o prazo absoluto `deadlineAt` é recalculado e o ticker é retomado.
- Em `pagehide`, o intervalo é encerrado e o estado ativo é persistido defensivamente.
- O cálculo não usa decremento cego: continua baseado em `deadlineAt`, preservando o comportamento ao sair e retornar ao PWA.
- O Service Worker foi versionado para `marsb-gym-v2-phase-c-20261129`, forçando a distribuição do código otimizado sem limpar o armazenamento local.
- Nenhuma chave de dados foi removida ou renomeada. `marsbGym_v2` continua somente leitura e `marsbGym_v2_preview` continua sendo o destino exclusivo da V2.

## Testes

- `phase-c-performance-check.mjs`: aprovado.
- `timer-background-check.mjs`: aprovado.
- `timer-notification-check.mjs`: aprovado.
- `workout-wave8-v2-check.mjs`: aprovado.
- `workout-wave8-v2-browser-check.mjs`: aprovado.
- `profile-workout-fix-check.mjs`: aprovado.
- `new-session-reset-check.mjs`: aprovado.
- Suíte completa: **63 testes executados, 0 falhas**.
- `git diff --check`: aprovado.
- Teste automatizado mobile em viewport de 390 × 844: aprovado.

## Limitações

A redução de polling não transforma o PWA em uma aplicação nativa. A entrega de notificações com tela bloqueada ou após suspensão no iOS continua dependente das limitações do Safari/PWA e precisa ser confirmada pelo usuário em um iPhone real. Não foi declarada validação física de iPhone ou Android.

A portabilidade integral dos campos de perfil da V1 — sexo, peso, altura, idade, nível de atividade e preferências — permanece pendência funcional para a Fase D, caso não seja concluída antes com segurança.

## Status de publicação

A publicação foi concluída após a confirmação final dos testes, integridade dos backups, branches limpas e promoção controlada para `main`, conforme o playbook semanal.

- Commit de desenvolvimento (`v2-rebuild`): `02d67234981106394166edefda5559798c5a7ce0`.
- Commit publicado (`main`): `5994496f9380440fd3da8f35c26d61af76261669`.
- Tag de rollback da Fase C: `backup-before-phase-c-20261129T1204Z`, apontando para `eabf9391dee3c050b50996a02448848cf2160e95`.
- Tag de rollback da produção: `backup-before-phase-c-production-20261129T1207Z`, apontando para `fd8a14edb741b06bc28b42d2492f03e3ca63bb50`.
- URL: <https://maubarbalho.github.io/MARBS-GYM/>.

O GitHub Pages confirmou o código do timer, o cache `marsb-gym-v2-phase-c-20261129` e a preservação das chaves V1/V2 em teste controlado. A validação física em iPhone ou Android permanece pendente do uso real pelo usuário.
