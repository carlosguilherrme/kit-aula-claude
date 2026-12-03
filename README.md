# Kit da aula · Claude do básico ao avançado

Modelos prontos da aula ao vivo da EVOLV (14/12). Servem para quem ficou para trás em algum bloco: você pega o modelo, troca pelo que é seu e volta a acompanhar a turma.

| Pasta | O que tem | Quando usar |
|---|---|---|
| `landing/` | Landing page pronta, já com o formulário que manda e-mail | Sua página travou ou ficou pela metade |
| `reel/` | Os pedidos do bloco de vídeo, na ordem | Seu Reel travou ou você quer refazer depois |

Você precisa do que já preparou para a aula: Claude Code aberto na pasta `aula-claude` e as contas no GitHub, na Vercel e no Resend.

---

## Landing page em 4 passos

### 1. Traga o modelo para a sua pasta

Cole no Claude Code, na pasta `aula-claude`:

```
Baixa a pasta landing deste repositório para dentro da minha pasta, numa pasta chamada site: github.com/carlosguilherrme/kit-aula-claude. Depois troca os textos, as cores e os contatos pelos da minha empresa, usando o meu CLAUDE.md. Tudo que precisa mudar está marcado com a palavra TROQUE. Usa as fotos da minha pasta no lugar das fotos de exemplo. Abre no navegador para eu ver.
```

### 2. Ajuste conversando

Um ajuste por vez, olhando a prévia depois de cada um. Exemplos:

```
O título está grande demais no celular. Diminui.
```

```
Troca os depoimentos de exemplo por estes: [cole os seus]. Se eu ainda não tiver, apaga a seção.
```

### 3. Publique

```
Sobe a pasta site para um repositório novo no meu GitHub chamado site-[nome da empresa]. Se faltar alguma instalação, instala e me guia passo a passo.
```

Na Vercel: **Add New › Project › escolha o repositório › Deploy**. Em uns 30 segundos o link está no ar.

### 4. Ligue o formulário

O formulário já vem pronto. Falta só dizer à Vercel qual é a sua chave do Resend e o seu e-mail.

1. No Resend: **API Keys › Create API Key**. Copie a chave.
2. Na Vercel, abra o projeto do site, clique na aba **Settings** (no topo) e, no menu da esquerda, em **Environment Variables**. Em cada uma, preencha **Key** e **Value** e clique em **Save**:
   - Key `RESEND_API_KEY`, Value a chave que você copiou
   - Key `EMAIL_AVISO`, Value o e-mail da sua conta do Resend

   Não achou a tela? O endereço é `vercel.com/[sua-conta]/[seu-projeto]/settings/environment-variables`.

   Qual é o e-mail da conta do Resend? No Resend, clique no seu nome, no canto de baixo à esquerda. É o e-mail que aparece ali. Tem que ser exatamente esse.
3. Ainda na Vercel: **Deployments › três pontinhos do último › Redeploy**.
4. Abra o site, preencha o formulário com o seu próprio e-mail e confira a caixa de entrada. Chegam dois e-mails: o aviso e as boas-vindas.

**Regra de segurança:** a chave do Resend fica só na Vercel. Nunca no código, nunca no GitHub, nunca no chat. Quem tem a chave manda e-mail em seu nome.

**Sem domínio próprio, o Resend só entrega para o e-mail da sua conta.** Para o teste, basta. Para o formulário responder qualquer pessoa, cadastre o seu domínio no Resend (Domains › Add Domain) e crie na Vercel a variável `EMAIL_REMETENTE`, por exemplo `Sua Empresa <contato@suaempresa.com.br>`.

Variável opcional: `NOME_EMPRESA`, que aparece no assunto e na assinatura dos e-mails.

### Se algo não funcionar

| O que aparece | O que fazer |
|---|---|
| "Falta configurar RESEND_API_KEY e EMAIL_AVISO" | Crie as duas variáveis na Vercel e faça o Redeploy |
| "Sem domínio cadastrado, o Resend só entrega para o e-mail da sua conta" | O `EMAIL_AVISO` está com um e-mail diferente do da conta do Resend. Troque na Vercel e faça o Redeploy. É o erro mais comum |
| "A chave do Resend não foi aceita" | A chave foi colada errada ou apagada. Crie outra e troque na Vercel |
| "O Resend recusou o envio (código ...)" | Na Vercel, abra **Logs** do projeto: a linha "Resend recusou o envio" diz o motivo. Cole no Claude Code |
| O aviso chega, as boas-vindas não | Você testou com um e-mail diferente do da sua conta do Resend. Sem domínio cadastrado é assim |
| "O envio funciona depois de publicar" | Você abriu a página direto do computador. O envio só roda no link da Vercel |

Ou cole o erro no Claude Code e peça: `me ajuda a resolver isso`.

---

## Reel

Os pedidos do bloco de vídeo estão em [`reel/PEDIDOS.md`](reel/PEDIDOS.md), na ordem em que a gente fez na aula.

---

## O que tem dentro de `landing/`

```
landing/
  index.html        a página inteira (texto, visual e formulário) num arquivo só
  api/contato.js    a função que recebe o formulário e manda os dois e-mails
  fotos/            três imagens de exemplo, para você trocar pelas suas
```

Tudo é de uma empresa inventada. Use, mude e publique à vontade. O "Powered by EVOLV" do rodapé é opcional.

Dúvida depois da aula: [coevolv.studio](https://coevolv.studio).
