# MarginPilot — painel de gestão de e-commerce

Aplicação web em Next.js para demonstrar um painel de gestão de vendedores e produtos de marketplaces, com foco em indicadores de margem, custos, anúncios e desempenho.

## Funcionalidades presentes na interface

- Dashboard com indicadores de faturamento, lucro, margem média e ROAS.
- Visualização e edição de produtos.
- Organização de produtos por vendedor e plataforma.
- Telas de vendedores, conexão e configurações.
- Cálculo de margem com base em preço, custo, taxas e despesas.
- Gráficos e tabelas para análise dos dados.

## Tecnologias

- Next.js 15 e React 19
- TypeScript
- Firebase / Cloud Firestore (regras de segurança incluídas)
- Tailwind CSS e componentes Radix UI
- Recharts
- React Hook Form e Zod
- Genkit

## Executar localmente

Requer uma versão compatível do Node.js.

```bash
npm install
npm run dev
```

A aplicação inicia na porta 9002, conforme o script definido em `package.json`.

Outros scripts disponíveis:

```bash
npm run build
npm run start
npm run typecheck
npm run genkit:dev
```

## Estado atual e limitações importantes

Este repositório deve ser tratado como **protótipo demonstrativo**, não como plataforma pronta para operar lojas reais.

- A camada atual em `src/lib/db.ts` utiliza dados de demonstração mantidos em memória.
- As rotas em `src/app/api/` expõem operações sobre essa camada simulada e ainda não implementam autenticação/autorização de usuários.
- Os indicadores de faturamento e lucro do dashboard incluem valores simulados; não representam vendas reais.
- A integração com Firestore e as regras em `firestore.rules` não tornam automaticamente as rotas de API seguras. A aplicação precisa integrar autenticação e autorização no servidor antes de receber dados reais.
- As regras Firestore foram ajustadas para restringir leitura e escrita aos documentos cujo `ownerId` corresponde ao usuário autenticado. Consultas de listagem devem filtrar pelo `ownerId`; as regras ainda precisam ser validadas no Firebase Emulator Suite antes de qualquer implantação.

## Antes de usar em produção

1. Integrar autenticação no servidor e validar a identidade em todas as rotas de API.
2. Substituir os dados em memória por persistência real e validar as regras de acesso.
3. Implementar integrações oficiais com marketplaces e tratamento seguro de tokens.
4. Remover métricas simuladas e alimentar os indicadores com dados verificados.
5. Executar lint, typecheck, testes e build de produção.
6. Configurar variáveis de ambiente fora do repositório.

## Estrutura

- `src/app/`: páginas e rotas de API.
- `src/components/dashboard/`: componentes do painel.
- `src/lib/`: cálculos e camada de dados demonstrativa.
- `firestore.rules`: regras de acesso do Cloud Firestore.
- `docs/`: blueprint e documentação do projeto.
