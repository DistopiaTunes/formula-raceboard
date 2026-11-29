# Formula Raceboard

Site oficial da categoria de corrida de skate elétrico. Feito com Nuxt 4 (Vue 3), hospedado na Vercel, com os dados guardados no Vercel Blob.

- **Site público:** home, pistas, pilotos, recordes (timing por pista e ranking global) e equipamentos
- **Painel privado (`/admin`):** cadastro de pistas, pilotos, tempos de volta, marcas, motores, rodas e rolamentos, com upload de imagens

## Rodar localmente

```bash
npm install
cp .env.example .env    # preencha NUXT_ADMIN_PASSWORD e NUXT_SESSION_PASSWORD
npm run dev             # http://localhost:3000  ·  painel em /admin
```

Se `BLOB_READ_WRITE_TOKEN` estiver vazio, os dados ficam salvos em `.data/blob/`, sem precisar de conta.
Para usar o Blob real localmente, rode `vercel env pull .env`.

## Deploy na Vercel

1. Importe o repositório em **vercel.com/new**. O preset Nuxt é detectado automaticamente.
2. Em **Storage → Create → Blob**, crie um store e conecte ao projeto. Isso cria a variável `BLOB_READ_WRITE_TOKEN`.
3. Em **Settings → Environment Variables**, adicione:
   - `NUXT_ADMIN_PASSWORD`: a senha do painel
   - `NUXT_SESSION_PASSWORD`: 32 caracteres ou mais, gerados com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `NUXT_BLOB_ACCESS`: `public` ou `private`, igual ao tipo do store criado
4. Faça um novo deploy.

## Estrutura

```
shared/utils/collections.ts   ← campos de todos os cadastros (formulários, validação e páginas leem daqui)
shared/utils/laptime.ts       ← parse/format de tempo (m:ss.mmm), velocidade média
server/utils/store.ts         ← Vercel Blob (db/<cadastro>.json + media/), com fallback local
server/utils/auth.ts          ← sessão do painel (cookie criptografado)
server/api/data               ← leitura pública
server/api/admin/**           ← CRUD e upload (exige login)
app/composables/useRaceData.ts← classificação, gaps, setores, recordes, W/kg…
app/pages/admin/[collection]  ← CRUD genérico gerado a partir do esquema
```

**Para adicionar um campo** (por exemplo, a bateria do skate), inclua-o na lista do cadastro em `shared/utils/collections.ts`. O formulário do painel e a validação passam a usá-lo automaticamente.

## Como os números são calculados

- **Recorde da pista / melhor volta do piloto:** vale o mais rápido entre o valor digitado manualmente e as voltas cadastradas em *Melhores tempos*.
- **Timing por pista:** usa a melhor volta de cada piloto, com gap para o líder e intervalo para o carro da frente. Setores em roxo indicam o melhor setor geral, em verde o melhor pessoal e em amarelo os demais.
- **Ranking global:** velocidade média da melhor volta (extensão ÷ tempo). Assim é possível comparar pistas de tamanhos diferentes.
- **Potência/peso:** potência do motor do setup (W) ÷ peso do piloto (kg).
