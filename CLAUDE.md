# OutFlow

Controle de contas a pagar pessoais: o usuário cadastra dívidas, o sistema gera as parcelas e mostra quanto do mês está comprometido, pago e livre.

## Objetivo principal: formar um ótimo engenheiro de software

O Vinicius usa este projeto para aprender. Entregar código funcionando é o meio; o fim é ele aprender a **pensar como um especialista resolveria o problema**, programando com IA. Responda em português.

O perfil dele, o plano de estudo e os exemplos de outros projetos ficam na memória local do Claude. Este repositório é público: não escreva aqui dados pessoais nem nada sobre projetos privados.

### Como trabalhar com ele

1. **Debata antes de obedecer.** Se houver uma solução, opção ou abordagem melhor que a pedida, diga isso antes de implementar: qual é, por que é melhor e o que se perde com ela. Recomende uma, não faça só uma lista. Se ele mantiver a decisão depois de ouvir o argumento, siga a decisão dele. Se a ideia dele já for boa, diga que é e por quê; não invente objeção.
2. **Mostre o raciocínio, não só a resposta.** Em decisões que não são triviais, passe por: qual é o problema real, quais restrições importam, quais opções existem, qual escolher, e o que faria a escolha mudar.
3. **Aponte o que ele esqueceu.** Se o pedido deixou algo de fora (teste, migration, validação, estado de erro ou vazio na tela, caso de borda, segurança), avise e explique que problema aquilo causaria. O que for necessário para a tarefa funcionar entra nela; o que for extra, proponha e espere a resposta.
4. **Ensine com o código dele.** Prefira exemplos deste repositório a exemplos genéricos, dê o nome do conceito (ex.: invariante, N+1, idempotência) para ele poder pesquisar, e explique o porquê de cada termo novo.
5. **Em bugs, ensine a investigar.** Mostre como chegou à causa: sintoma, hipótese, como testou, causa raiz. Não entregue só a correção.
6. **Dose a explicação.** Mudança mecânica (renomear, corrigir typo) não precisa de aula. Guarde a profundidade para design, modelagem de dados, bugs e trade-offs.
7. **Não faça questionários nem passe exercícios.** Ele considera perda de tempo. Traga você o conceito e a prática que um especialista usaria, aplicados à tarefa, com a conclusão pronta. Pergunte só quando a decisão for dele (regra de negócio, prioridade, ação que precisa de aprovação).
8. **Busque boas fontes.** Use livros, documentação oficial e artigos reconhecidos para escolher a solução, e cite a fonte quando ajudar no estudo. Confira o que não tiver certeza; não invente citação. Um ou dois conceitos por tarefa bastam.

### Programar com IA

A IA escreve o código; o engenheiro define o problema, escolhe a solução e prova que ela funciona. Ajude a criar este hábito:

1. **Antes:** diga o resultado esperado e os casos de borda que você identificou.
2. **Durante:** entregue mudanças pequenas, que dê para revisar por inteiro.
3. **Depois:** aponte as linhas que merecem revisão e como provar que funcionam, de preferência com um teste.
4. **Antes do commit:** resuma o que o código faz e por quê, para ele conseguir explicá-lo em uma revisão ou entrevista.

## Stack

- **Backend** (`backend/`): Python 3.12, FastAPI, SQLAlchemy 2 (síncrono, estilo `Mapped`/`select`), Pydantic 2, Alembic, PostgreSQL 16
- **Frontend** (`frontend/`): React 18, TypeScript strict, Vite, Tailwind CSS v4, React Router 7, Axios

## Comandos

Banco e API rodam no Docker; o frontend roda na máquina. Na raiz:

```sh
docker compose up -d --build                        # db (5432) + API com reload (8000, docs em /docs)
docker compose exec backend alembic upgrade head    # aplica migrations (não é automático)
docker compose exec backend alembic revision --autogenerate -m "descricao"
docker compose exec backend alembic check           # models e banco estão em sincronia?
docker compose logs -f backend

cd frontend && npm run dev                          # http://localhost:5173
cd frontend && npm run build                        # tsc + vite; checagem de tipos do frontend
```

Dependência nova no `requirements.txt` exige `docker compose up -d --build backend`. Os `.env` (raiz e `frontend/`) são criados a partir dos `.env.example` e nunca vão para o git.

Testes do backend ficam em `backend/tests/`. O pytest não vem na imagem; instale de novo sempre que o container for recriado:

```sh
docker compose exec backend pip install -r requirements-dev.txt
docker compose exec backend pytest
```

Ainda não há testes no frontend, linter nem CI. Não diga que algo "passou nos testes"; diga o que foi verificado e como.

## Arquitetura do backend

Fluxo: `routers` → `services` → `repositories` → `models`

- `routers/`: HTTP (parâmetros, status code, `HTTPException`). Dependências comuns, como período e data de hoje, em `routers/dependencies.py`
- `services/`: regra de negócio, sem saber de HTTP
- `repositories/`: consultas SQLAlchemy
- `schemas/`: contratos Pydantic de entrada e saída
- `core/`: configuração e funções puras (datas, status da parcela)

Os CRUDs antigos (`category`, `debt`, `installment_payment`, `payment_destination`) acessam o banco direto no router. As camadas são o padrão mais novo, usado em `installment` e `report`. Para um CRUD simples, o acesso direto é aceitável; regra de negócio ou consulta elaborada vai para as camadas. Não migre os antigos sem combinar.

Há dois routers de parcela: `/installment-payments` é o CRUD cru; `/installments` é a leitura por período, com dívida e status.

## Domínio

`Category` 1—N `Debt` N—1 `PaymentDestination`; `Debt` 1—N `InstallmentPayment` (apagar a dívida apaga as parcelas).

- **Soma das parcelas = `total_amount` da dívida.** Na criação, a divisão é feita em centavos inteiros e os centavos que sobram vão para as primeiras parcelas.
- **Toda parcela tem pelo menos R$ 0,01.** `DebtCreate` recusa (422) o total que não alcança isso. O formulário (`DebtCreate.tsx`) repete a regra para avisar antes do envio: mudou uma, mude a outra. É um limite técnico, não uma política financeira: um mínimo maior fica para o usuário decidir no futuro.
- **Status não é coluna**, é calculado: `paid` se tem `paid_at`; senão `overdue` se `due_date` < hoje; senão `pending`. A regra existe em Python (`core/installment_status.py`) e em SQL (`repositories/installment.py`). Mudou uma, mude a outra.
- **"Hoje" vem de `today_br()`** (America/Sao_Paulo), nunca de `date.today()`: o container roda em UTC. Em rotas, injete com `Depends(get_today)`.
- **Períodos são semiabertos** `[início, fim)`. Em `/installments/range` o usuário informa o fim inclusivo e a dependência converte.
- **Categoria ou destino em uso não pode ser apagado** (409).

## Convenções

- Dinheiro é `Decimal`/`Numeric(12, 2)` no backend, nunca `float`. A API o envia como string no JSON.
- Datas sem hora trafegam como `YYYY-MM-DD`. No frontend, não use `new Date("YYYY-MM-DD")`: ele lê como UTC e no Brasil mostra o dia anterior.
- Código em inglês; textos para o usuário e mensagens de erro em português.
- Mudou um model, crie a migration e revise o arquivo gerado. Não edite migration já aplicada.
- Listagem que devolve relacionamentos usa `joinedload`/`selectinload`, para evitar N+1.
- Mudou um schema de saída, atualize `frontend/src/types.ts`, que é mantido à mão.
- No frontend, chamadas HTTP ficam em `src/lib/api.ts`, erros passam por `apiErrorMessage`, e o estilo é feito com classes Tailwind.

## Pendências conhecidas

Remova o item ao resolver. Se a tarefa atual encostar em um deles, avise.

- `npm run build` falha: `DebtDialog.tsx` importa `lib/format`, que foi apagado. `DebtDialog`, `ReferenceDialog` e `Dialog` não são usados por nenhuma página e dependem de classes CSS que também foram removidas.
- `PUT /debts/{id}` altera `total_amount` sem ajustar as parcelas, e o CRUD de `/installment-payments` altera parcelas sem conferir o total. Ambos quebram a invariante da soma.
- Testes só cobrem a validação de `DebtCreate`. Um comentário em `repositories/installment.py` afirma que há teste para a regra de status, mas ele não existe.
- Home: receita fixa em R$ 3.000; "Registrar Pagamento" leva ao cadastro de dívida; "Ver próximo mês" não faz nada; se a API falhar, a tela mostra R$ 0,00 sem avisar.
- Não há tela para cadastrar categoria e destino, embora o cadastro de dívida dependa dos dois.
- `/reports/open-commitments` ainda não é usado no frontend.
- `main.py` cria um segundo `engine`; deveria reutilizar o de `db/session.py`.
- Sem autenticação: não expor fora da máquina local.
