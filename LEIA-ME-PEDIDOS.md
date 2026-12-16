# Versátil — pedidos com PDF por link

A loja inclui um serviço Node.js para salvar o PDF e colocar seu link na mensagem do WhatsApp.

## Como funciona

1. O consumidor monta o carrinho.
2. Ao clicar em "Enviar pedido no WhatsApp", o navegador gera o PDF com fotos.
3. O servidor salva o relatório e devolve um endereço exclusivo.
4. O site abre o WhatsApp com o link e os dados do pedido na mensagem.
5. O consumidor confirma o envio no WhatsApp.
6. O vendedor abre o link e consulta ou baixa o PDF.

O link abre o documento. O PDF não é anexado automaticamente à mensagem, e o site não envia mensagens sem confirmação do consumidor.

## Demonstração no computador

Requer Node.js 22 ou superior. Na pasta do projeto, execute:

    npm start

Abra http://localhost:3000.

Sem PUBLIC_BASE_URL, o site gera um link para conferir o PDF localmente e não encaminha esse endereço de demonstração ao vendedor.

O HTML aberto com dois cliques continua funcionando como protótipo e baixa o PDF para anexar manualmente. Um arquivo HTML isolado não hospeda PDFs.

## Publicação

Hospede estes arquivos em um serviço que execute Node.js:

- public/ (frontend e recursos)
- server/ (serviço de pedidos e arquivos públicos)
- server.cjs
- package.json

O ZIP também inclui a logo e este guia.

Configure as variáveis do servidor conforme .env.example. O arquivo de exemplo não é carregado automaticamente por npm start. Configure as variáveis no painel da hospedagem ou, localmente, copie o exemplo para .env, edite os valores e execute:

    node --env-file=.env server.cjs

- HOST deve ser 0.0.0.0 na hospedagem.
- PORT deve ser a porta indicada pelo provedor.
- PUBLIC_BASE_URL deve ser o endereço HTTPS real da loja, sem caminho. Exemplo ilustrativo: https://loja.exemplo.com.
- ORDER_STORAGE_DIR deve apontar para um volume persistente. O provedor precisa manter esse volume entre reinícios e publicações.
- ORDER_RETENTION_DAYS controla a validade dos PDFs. O padrão escolhido é 7 dias.

O domínio deve encaminhar o site, /api/pedidos e /pedidos para este mesmo servidor. Não publique somente o HTML em uma hospedagem estática para usar esta função.

Nesta versão, o armazenamento é local ao servidor. Use uma única instância com disco persistente. Várias instâncias ou hospedagem sem disco persistente exigem adaptar para um armazenamento compartilhado, como um serviço de objetos.

## Relatórios

O serviço entrega links com identificadores aleatórios, sem listagem pública. Quem receber o link pode abrir o relatório durante sua validade. Links vencidos deixam de entregar o documento, e os arquivos são removidos na limpeza.

O limite por PDF é 4 MB. O armazenamento está limitado a 512 MB nesta versão e há limitação de frequência por conexão. Revise a capacidade conforme o volume real da loja.

Os relatórios são resumos enviados pelo consumidor para conferência. Valores, disponibilidade e entrega devem ser confirmados pela equipe. Eles não comprovam pagamento.

Os preços, o frete e as fotos do catálogo do protótipo continuam demonstrativos.

