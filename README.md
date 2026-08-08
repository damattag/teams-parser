# Teams Parser

Parser de arquivos JSONL contendo dados de clubes de futebol e seus jogadores. Lê o arquivo de entrada, valida os dados e gera dois arquivos CSV no padrão **RFC 4180**: um para clubes e outro para jogadores.

## Pré-requisitos

- **Node.js** `v24.19.0` (ver `.nvmrc`)
- **pnpm** `>= 11.20.0` ou `npm >= 10.x`

## Instalação

### Com pnpm (recomendado)

```bash
pnpm install
```

### Com npm

```bash
npm install
```

## Como usar

### Com pnpm

```bash
pnpm start <caminho-do-arquivo.jsonl>
```

### Com npm

```bash
npm run start <caminho-do-arquivo.jsonl>
```

**Exemplo:**

### Com pnpm

```bash
pnpm start sample_clubes.jsonl
```

### Com npm

```bash
npm run start sample_clubes.jsonl
```

Os arquivos de saída são gerados no diretório `outputs/`:

| Arquivo              | Descrição                  |
| -------------------- | -------------------------- |
| `outputs/clubs.csv`  | Dados dos clubes válidos   |
| `outputs/players.csv`| Dados dos jogadores válidos|

## Formato de Entrada

O arquivo de entrada deve estar no formato [JSONL](https://jsonlines.org/) (uma linha JSON por registro). Cada linha representa um clube com seus jogadores:

```json
{
  "club_id": "SCCP",
  "name": "Sport Club Corinthians Paulista",
  "championship": "SERIE A",
  "founding_date": "1910-09-01",
  "city": "São Paulo",
  "state": "SP",
  "country": "Brasil",
  "stadium": "Neo Química Arena",
  "president": "Augusto Melo",
  "nickname": "Timão",
  "colors": ["preto", "branco"],
  "titles": 30,
  "players": [
    {
      "player_id": "SCCP-10",
      "name": "Rodrigo Garro",
      "age": 26,
      "goals": 8,
      "debut_date": "2024-01-18",
      "position": "Meia",
      "shirt_number": 10,
      "nationality": "Argentina",
      "market_value": 12000000
    }
  ]
}
```

## Formato de Saída

### `clubs.csv`

| Coluna            | Descrição                              |
| ----------------- | -------------------------------------- |
| Id do Clube       | Identificador do clube                 |
| Nome              | Nome completo do clube                 |
| Campeonato        | Campeonato disputado                   |
| Data de Fundação  | Data de fundação (formato `YYYY-MM-DD`)|
| Cidade            | Cidade-sede                            |
| Estado            | UF do estado                           |
| País              | País                                   |
| Estádio           | Nome do estádio                        |
| Presidente        | Nome do presidente                     |
| Apelido           | Apelido do clube (pode ser vazio)      |
| Cores             | Cores separadas por `\|`               |

### `players.csv`

| Coluna            | Descrição                              |
| ----------------- | -------------------------------------- |
| Id do Clube       | Identificador do clube do jogador      |
| Id do Jogador     | Identificador do jogador               |
| Nome              | Nome do jogador                        |
| Idade             | Idade do jogador                       |
| Gols              | Quantidade de gols                     |
| Data de Estreia   | Data de estreia (formato `YYYY-MM-DD`) |
| Posição           | Posição em campo                       |
| Número da Camisa  | Número da camisa                       |

## Regras de Validação

Os registros são validados antes da escrita. Um registro é considerado **inválido** e descartado se:

### Clubes
- Qualquer campo obrigatório estiver vazio (exceto `Apelido`, que é opcional)
- A data de fundação for inválida ou no futuro
- O campeonato não for `SERIE A` ou `SERIE B`

### Jogadores
- Qualquer campo de texto obrigatório estiver vazio
- Qualquer campo numérico (`age`, `goals`, `shirt_number`) for negativo ou ausente
- A data de estreia for inválida ou no futuro

> Linhas com JSON inválido no arquivo de entrada são ignoradas com uma mensagem de erro no console.

## Estrutura do Projeto

```
teams-parser/
├── src/
│   ├── main.ts              # Ponto de entrada — lê o JSONL e orquestra o processamento
│   ├── create-file.ts       # Escrita dos CSVs em batches (RFC 4180)
│   ├── write-lock.ts        # Mutex para lock na gravação de arquivos assíncronos
│   ├── interfaces/
│   │   └── input.ts         # Interfaces de entrada (InputTeam, InputPlayer)
│   └── models/
│       ├── base.ts          # Classe base com métodos de validação
│       ├── teams.ts         # Modelo Team
│       └── players.ts       # Modelo Player
├── outputs/                 # Diretório dos CSVs gerados
├── sample_clubes.jsonl      # Arquivo de exemplo
├── package.json
├── biome.json               # Configuração do Biome (linter/formatter)
└── .nvmrc                   # Versão do Node.js
```

## Performance e Concorrência

Para suportar arquivos grandes sem estourar o limite de memória e ao mesmo tempo extrair a máxima velocidade da CPU, a ferramenta processa em modelo **Producer-Consumer com Concorrência Limitada (Backpressure)**:

- **Agrupamento**: As linhas lidas são empacotadas em *batches* de 100 itens. O parser assíncrono trabalha múltiplos *batches* (até 10 ao mesmo tempo) em paralelo utilizando `Promises`.
- **Controle de Memória**: O `for await` do FileStream é travado através de `Promise.race()` para impedir Memory Leaks, limitando que a CPU carregue no máximo cerca de 160MB de memória RAM independentemente do tamanho do arquivo original.
- **Mutex (Lock Write)**: Ao finalizar cada validação assíncrona, a classe adquire um *lock* na fila de gravação (`writeLock`) para injetar seus dados nos CSVs de forma linear e limpa sem race conditions.

### Resultados de Tempo de Processamento CPU
Demonstrados em um teste para processamento da validação dos arquivos em disco:

| Arquivo de entrada          | Tempo Gasto | Estratégia de Processamento |
| --------------------------- | ----------- | --------------------------- |
| *sample_clubes.jsonl* (pequeno)| 7.309ms     | Sequencial     |
| *challenge_trash_big.jsonl* (10.60MB) | 463.368ms   | Sequencial     |
| *sample_clubes.jsonl* (pequeno)| 8.321ms     | Concorrente + Batches       |
| *challenge_trash_big.jsonl* (10.60MB) | **381.531ms** | **Concorrente + Batches** |

Como pode ser visto, embora a técnica simultânea tenha uma carga simbólica a mais de 1ms de organização em arquivos muito curtos (overhead), o ganho em escalar e dividir o processamento de longas listas nas _promises_ Node.js gerou uma expressiva economia de tempo para bases volumosas.
