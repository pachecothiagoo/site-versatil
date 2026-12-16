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
