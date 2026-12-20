# Pré-inscrição UNITEC / POLITEC — Fase 1

Website de pré-inscrição em 4 passos (dados → instituição/modalidade → curso → confirmação e WhatsApp).

## Arranque

```bash
npm i
npm run dev
```

## Configuração

Tudo o que muda por ambiente está em `.env.local` (ver `config/routes.ts`):

| Variável | Para quê |
| --- | --- |
| `NEXT_PUBLIC_POLITEC_CURSOS_URL` | GET dos cursos do POLITEC |
| `NEXT_PUBLIC_UNITEC_CURSOS_URL` | GET dos cursos da UNITEC (vazio até o backend estar pronto) |
| `NEXT_PUBLIC_WHATSAPP_POLITEC` / `_UNITEC` | Número de destino (formato internacional, sem `+`) |
| `LEADS_FORWARD_URL` | (servidor) backend onde gravar o registo |

## Notas

- Logo: `public/logo.png`.
- Cores e tipografia: `app/globals.css` (tokens `--primary`, `--darkBlue`, etc.).
- Parâmetros UTM (`utm_source`, `utm_campaign`, …) são lidos da URL e enviados com o registo.
- O formato de cada curso deve ser `{ id, nome, duracao?, mensalidade?, descricao?, preco? }`.
- Persistência: `app/api/leads/route.ts` ainda não grava numa base de dados; ver o TODO no ficheiro.
