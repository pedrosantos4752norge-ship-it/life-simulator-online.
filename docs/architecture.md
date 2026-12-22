# Arquitetura — EVOLUÇÃO

## Cliente
React + TypeScript + Vite. A primeira fase usa canvas 2D com raycasting para produzir perspectiva em primeira pessoa sem motor 3D. O mapa lógico continua sendo uma grade 2D, separando simulação e apresentação.

## Módulos planejados
- Player: posição, direção, movimentação e resistência.
- World: mapa, colisões, biomas, objetos e carregamento por região.
- Interaction: foco, coleta e uso de objetos.
- Inventory: itens, quantidades e armazenamento.
- Crafting: receitas, dependências e requisitos.
- Survival: saúde, fome, sede, energia e temperatura.
- Environment: horário, clima, água e fenômenos.
- Ecosystem: espécies, necessidades e comportamento.
- Building: encaixe, apoio, estabilidade e materiais.
- Season: eventos coletivos, evolução e transições.

## Persistência
A v0.1.0 usa armazenamento local no navegador para o protótipo. Supabase Auth e a estrutura de dados existente são preservados. A sincronização online de estado de jogo deverá ser implementada com validação server-side; o cliente nunca será autoridade para inventário compartilhado, economia ou estado multiplayer.

## Desempenho
- Resolução interna limitada pelo tamanho do canvas e DPR máximo 1.5.
- Raycasts com número de colunas proporcional à largura da tela.
- Atualização de simulação em delta limitado.
- Evitar física e IA em objetos fora da região ativa.
- Considerar controles touch como parte da interface principal.
