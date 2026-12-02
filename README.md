# Presente de Fé (presente.teatrodabiblia.online)

Site estático + funções da Vercel. Banco e fotos no Supabase, pagamento na Cakto, e-mail no Resend, música pela API do Spotify.

## Como funciona
1. A pessoa monta o presente (5 etapas) e vê a prévia com a cortina.
2. Ao clicar em pagar, o presente é salvo como `pending` e ela vai para o checkout da Cakto com `?callback=<id do presente>`.
3. A Cakto chama `/api/cakto-webhook` com `purchase_approved`. O presente vira `paid`, e o QR Code aparece na tela (a página consulta o status a cada 4 s) e chega por e-mail.
4. O QR Code abre `/p/<slug>`, a página do presente. Reembolso ou chargeback deixam o presente `cancelled` e a página sai do ar.

Se o `callback` não vier no webhook, o sistema liga a compra ao presente pendente mais recente com o mesmo e-mail.

## 1. Supabase
SQL Editor → New query → cole `supabase/schema.sql` → Run. Cria a tabela `presentes` e a pasta pública `presentes` para as fotos.

## 2. Spotify
https://developer.spotify.com/dashboard → Create app. Nome: Presente de Fé. Redirect URI: `https://presente.teatrodabiblia.online` (não é usado, mas é obrigatório). Marque "Web API". Copie o Client ID e o Client Secret.

## 3. Cakto
- Produto "Presente de Fé em QR Code", pagamento único, R$ 19,90. Copie o link do checkout.
- Webhook: URL `https://presente.teatrodabiblia.online/api/cakto-webhook`, evento "Compra aprovada" (e reembolso/chargeback), só para esse produto. Copie o secret.

## 4. Vercel (variáveis de ambiente)
| Variável | Valor |
|---|---|
| `SUPABASE_URL` | Project URL do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (secreta) |
| `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` | do app do Spotify |
| `CAKTO_CHECKOUT_URL` | link do checkout do produto |
| `CAKTO_WEBHOOK_SECRET` | secret do webhook |
| `RESEND_API_KEY` | chave do Resend (envio do e-mail com o QR) |
| `SITE_URL` | `https://presente.teatrodabiblia.online` |
| `EMAIL_FROM` | opcional, padrão `Presente de Fé <nao-responda@teatrodabiblia.online>` |

Domains → adicione `presente.teatrodabiblia.online` e crie o CNAME `presente` na Hostinger apontando para o valor que a Vercel mostrar.

## 5. Teste
Use "Enviar evento de teste" no webhook da Cakto e depois faça uma compra real de R$ 19,90 (dá para reembolsar).
