# EcoConecta Foz

Cartilha de boas práticas e guia de descarte de pilhas e eletrônicos em Foz do Iguaçu, desenvolvida como trabalho do **Projeto Multidisciplinar II** (2026), do curso de **Engenharia de Software**.

- **Site publicado:** https://ecoconecta-foz.vercel.app
- **Autor:** Henrique Paes de Almeida Washington
- **Tema global da instituição:** Inclusão Social e Sustentabilidade

## O problema

Em Foz do Iguaçu, muitos moradores e pequenos empreendedores não sabem onde nem como descartar pilhas, baterias e eletrônicos. Quando esse material vai para o lixo comum, pode contaminar o solo e a água. Ao mesmo tempo, as informações sobre os pontos de coleta costumam estar espalhadas e nem sempre são fáceis de encontrar, sobretudo pelo celular.

## A solução

Um site público, sem login e sem cookies de rastreamento, que reúne em uma única página:

- uma **cartilha de boas práticas** sobre sustentabilidade, pegada ecológica, consumo consciente e os 5 Rs;
- um **guia passo a passo** para preparar eletrônicos e pilhas antes do descarte;
- os **pontos de coleta** verificados, com endereço, horário informado, materiais aceitos e não aceitos e a fonte de cada informação;
- uma seção para **pequenos empreendedores**, com checklist de descarte responsável;
- um espaço de **depoimentos, dicas e sugestões**, com moderação antes da publicação.

Escolhi o formato eletrônico para a cartilha porque ele chega ao público pelo celular, que é o principal meio de acesso de parte dos moradores.

## Como o trabalho atende ao manual

| Etapa | O que o manual pede | Onde está |
|---|---|---|
| Etapa 4, atividade 1 | Cartilha de Boas Práticas com as seções: Apresentação, Algumas palavras sobre Sustentabilidade, Pegada Ecológica, Consumo consciente, Os 5 Rs e Ações de Sustentabilidade | Seção [Cartilha](https://ecoconecta-foz.vercel.app/#cartilha) do site |
| Etapa 4, atividade 2 | Roteiro para divulgar a cartilha, com o formato escolhido | Formato eletrônico (site). Relatório da atividade entregue como documento separado |
| Etapas 1, 2 e 3 | Textos, relatório final e relatório de atividades | Documentos separados, não incluídos neste repositório |

Os textos da cartilha seguem as referências citadas no site. Trechos que ainda estão em revisão estão marcados no código-fonte.

## Estrutura do site

O site é uma página única (`index.html`) com menu de navegação por âncoras:

- **Início**: apresentação do projeto e atalhos para os pontos de coleta e para os depoimentos.
- **Cartilha**: conteúdo exigido pela Etapa 4.
- **Como descartar**: passo a passo e tabela "pode ou não pode".
- **Pontos de coleta**: Lixotec e Ponto da Fibra (Vila A), com a fonte de cada informação. Quando um dado não foi informado pela fonte, o site mostra "Confirme antes de ir", em vez de preencher com suposições.
- **Empresas**: orientações para empreendedores.
- **Depoimentos**: formulário e lista de comentários aprovados.
- **Referências**: fontes em formato ABNT.

Um bloco específico sobre pilhas deixa claro que os pontos listados **não recebem pilhas comuns**, e explica como encontrar o coletor de pilhas em lojas e assistências, pela logística reversa da Lei 12.305/2010.

## Acessibilidade

Como o tema do projeto é inclusão, procurei seguir as boas práticas de acessibilidade:

- HTML semântico, com um único `h1` e link para pular ao conteúdo;
- botões para aumentar e diminuir a fonte e um modo de alto contraste, com a preferência salva no navegador;
- layout mobile first, com ajustes para telas a partir de 768 px e 1280 px;
- todos os campos de formulário com rótulo, mensagens de erro em texto e área de status para leitores de tela;
- telefone e WhatsApp como links clicáveis;
- navegação completa pelo teclado, com foco visível.

## Tecnologias

- HTML5, CSS3 e JavaScript puro, sem framework e sem etapa de build.
- **Supabase** (PostgreSQL) para armazenar os depoimentos, acessado pelo navegador com a chave pública.
- **GitHub** para o código e **Vercel** para a publicação.

## Depoimentos e moderação

Os comentários enviados pelo formulário ficam ocultos até serem aprovados. A aprovação é feita manualmente, no painel do Supabase, alterando o campo `aprovado` da tabela `depoimentos`. As regras de banco estão em [supabase/schema.sql](supabase/schema.sql):

- visitantes podem **inserir** comentários, somente como não aprovados;
- visitantes podem **ler** somente os comentários aprovados;
- não há permissão para alterar nem apagar pelo site.

Nenhum depoimento foi criado para exibição. A seção mostra apenas comentários reais aprovados.

## Como rodar localmente

Não é preciso instalar nada. Basta abrir o arquivo `index.html` no navegador.

Para que o formulário de depoimentos funcione, é preciso preencher `js/config.js` com a URL e a chave pública (anon) do projeto Supabase. Sem isso, o site continua funcionando e mostra um aviso na seção de depoimentos.

## Estrutura de arquivos

```
index.html            página única com todas as seções
css/style.css         estilos responsivos e modo de alto contraste
js/config.js          URL e chave pública do Supabase
js/main.js            menu mobile, tamanho da fonte e alto contraste
js/depoimentos.js     formulário e lista de depoimentos
supabase/schema.sql   tabela e políticas de segurança dos depoimentos
img/                  pasta reservada para imagens com licença de uso
```

## Referências

As referências completas, em formato ABNT, estão na seção [Referências](https://ecoconecta-foz.vercel.app/#referencias) do site.

---

Projeto desenvolvido para fins acadêmicos, Engenharia de Software, Projeto Multidisciplinar II, 2026.
As informações sobre os pontos de coleta podem mudar. Confirme com o local antes de ir.
