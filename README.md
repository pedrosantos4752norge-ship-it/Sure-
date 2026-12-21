# AutoFlow Pro

Projeto inicial de atendimento digital com formulário em etapas, captura de leads, parâmetros UTM, integração opcional com Meta Pixel e painel administrativo com Firebase Authentication.

## Arquivos
- `index.html`, `styles.css`, `app.js`: página pública e formulário responsivo.
- `admin.html`, `admin.css`, `admin.js`: painel restrito para consultar leads.
- `firebase-config.example.js`: modelo de configuração do Firebase.
- `firestore.rules`: regras iniciais de acesso ao Firestore.

## Importante antes de publicar
O formulário funciona em modo de demonstração e salva no armazenamento local do navegador enquanto o Firebase não estiver configurado. Nesse modo, os registros não são enviados para você e não aparecem em outros dispositivos.

## Configurar Firebase
1. Crie um projeto no Firebase e adicione um aplicativo Web.
2. Copie `firebase-config.example.js` para `firebase-config.js` e preencha os dados do aplicativo.
3. Ative o Firestore Database e o Authentication por e-mail/senha.
4. Publique as regras de `firestore.rules` no Firestore.
5. Crie o usuário administrador no Firebase Authentication.
6. Para o painel funcionar com segurança, atribua a custom claim `admin: true` ao usuário administrador usando um ambiente confiável com Firebase Admin SDK. Nunca faça isso no navegador.
7. Sirva os arquivos por HTTPS (GitHub Pages, Firebase Hosting ou outro host). Módulos JavaScript e Firebase não devem ser testados abrindo o HTML como arquivo local.

## Configurações
No arquivo `firebase-config.js`, ajuste:
- `whatsappNumber`: número com código do país e DDD, somente dígitos.
- `metaPixelId`: ID do Meta Pixel, se aplicável.
- `conversionApiUrl`: endpoint HTTPS de uma função de servidor que implemente a Meta Conversions API. Não coloque token de acesso da Meta no navegador.

## Rastreamento e privacidade
O formulário registra UTMs e página de origem junto ao lead. Configure aviso de privacidade, base legal, prazo de retenção e processo para atender solicitações dos titulares conforme a LGPD antes de receber dados reais. Não envie dados pessoais em parâmetros de URL ou eventos do Pixel.

## Limitações desta primeira versão
- A Conversions API depende de uma função de servidor segura, ainda não implantada.
- O painel requer Firebase Authentication e custom claim administrativa.
- O modo local é apenas para demonstração; não é um banco de leads centralizado.
- Integrações de WhatsApp, Pixel e Firebase precisam das credenciais/configurações do responsável pelo projeto.

## Publicar no GitHub Pages
Em Settings → Pages, escolha Deploy from a branch, selecione `main` e a pasta `/ (root)`. Depois da publicação, use a URL HTTPS exibida pelo GitHub.
