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
- As rotas em `src/app/api/` operam sobre essa camada simulada. As rotas verificadas de produtos e vendedores não validam sessão ou identidade de usuário; não devem ser expostas como API de produção.
- A rota `/api/sync-products` altera preços aleatoriamente para simular uma sincronização. Não consulta Shopee ou Mercado Livre.
- Os indicadores de faturamento e lucro do dashboard incluem valores simulados; não representam vendas reais.
- O projeto contém configuração de cliente Firebase em `src/firebase/config.ts`. A chave de API de aplicações web Firebase normalmente é identificador público do cliente, não uma credencial de servidor. Ainda assim, deve ter restrições apropriadas no Google Cloud/Firebase e nunca ser confundida com uma chave privada ou token de serviço.
- As regras em `firestore.rules` restringem documentos por `ownerId`, mas não protegem automaticamente as rotas Next.js que atualmente usam dados em memória. Consultas de listagem Firestore devem filtrar por `ownerId`; as regras ainda precisam ser validadas no Firebase Emulator Suite antes de qualquer implantação.
- A integração com Firestore não torna automaticamente as rotas de API seguras. A aplicação precisa validar autenticação e autorização no servidor antes de receber dados reais.

## Antes de usar em produção

1. Integrar autenticação no servidor e validar a identidade em todas as rotas de API.
2. Substituir os dados em memória por persistência real e validar as regras de acesso.
3. Implementar integrações oficiais com marketplaces e tratamento seguro de tokens.
4. Remover métricas e alterações de preço simuladas; alimentar indicadores com dados verificados.
5. Executar lint, typecheck, testes e build de produção.
6. Restringir a chave de API Firebase às APIs e origens necessárias; manter credenciais privadas exclusivamente no servidor e fora do repositório.
7. Configurar variáveis de ambiente fora do repositório.

## Estrutura

- `src/app/`: páginas e rotas de API.
- `src/components/dashboard/`: componentes do painel.
- `src/lib/`: cálculos e camada de dados demonstrativa.
- `src/firebase/`: inicialização e contexto do Firebase.
- `firestore.rules`: regras de acesso do Cloud Firestore.
- `docs/`: blueprint e documentação do projeto.
