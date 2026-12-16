# Versátil Moda Masculina

Use Node.js 22 ou superior. A loja e os testes básicos usam apenas os módulos do Node. O jsPDF e as fontes acompanham o projeto.

## Trabalhar no VS Code

Abra o terminal na raiz e execute `npm run dev`. Acesse [a loja local](http://localhost:3000). Salve as alterações no frontend e recarregue a página. O servidor reinicia quando o código do backend muda.

| Para alterar | Abra |
| --- | --- |
| Estrutura da página e textos | public/index.html |
| Cores e layout | public/css/ |
| Produtos, preços, fotos e contato | public/js/catalog.js |
| Estilos de roupa, destaques e combinações | public/js/shopping.js |
| Filtros e vitrine | public/js/collection.js e controls.js |
| Carrinho | public/js/cart.js e public/css/cart.css |
| Relatório e envio | public/js/pdf.js e checkout.js |
| Fotos, fontes e vídeos | public/assets/ |
| Serviço de pedidos e arquivos públicos | server/index.cjs e server/static.cjs |

Os scripts da loja compartilham o escopo do navegador e são carregados na ordem declarada em index.html. A inicialização fica em public/js/main.js.

## Comandos

- `npm start` inicia o servidor.
- `npm test` verifica arquivos públicos, isolamento e expiração de pedidos.
- `npm run build` gera Versatil.html na raiz para demonstrações offline. Edite os fontes em public e gere o HTML novamente quando precisar. A versão offline baixa o PDF para anexo manual.

## Publicação

Envie public/, server/, server.cjs e package.json para uma hospedagem Node com disco persistente. Veja [a configuração dos pedidos](LEIA-ME-PEDIDOS.md). O exemplo de ambiente é .env.example. Evite versionar dados de pedidos, credenciais e materiais pessoais.

O catálogo e o frete são demonstrativos. O servidor recebe o PDF preparado pelo navegador. A equipe precisa conferir os valores, a disponibilidade e o pagamento.

## Contas de clientes

O cadastro por e-mail funciona com Node 22.13 ou superior e o servidor da loja. A senha é protegida com scrypt e sal aleatório. Um cookie HttpOnly mantém a sessão por 30 dias. Defina PUBLIC_BASE_URL com HTTPS em produção e coloque ACCOUNT_STORAGE_DIR em volume persistente. O navegador pode oferecer salvar as credenciais conforme as preferências do cliente.

Para login social, habilite Google e/ou Apple no Firebase Authentication, autorize o domínio da loja e preencha as três variáveis FIREBASE do exemplo de ambiente. Para Apple, configure também o Services ID, Team ID, Key ID e chave privada no painel do provedor, registrando a URL de retorno indicada pelo Firebase. Em LOGIN_PROVIDERS informe google,apple ou apenas o provedor ativo. Reinicie o servidor. A configuração pública do aplicativo web é enviada ao navegador. Chaves privadas ficam no provedor. Contas sociais são identificadas pelo usuário do Firebase e não são vinculadas automaticamente a contas de senha com o mesmo e-mail.
