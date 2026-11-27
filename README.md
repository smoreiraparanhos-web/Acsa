# ACSA — Boutique digital

Site da ACSA: vestidos confeccionados à mão por Juliana Menezes, bijuterias e acessórios femininos.
Feito em HTML5, CSS3 e JavaScript puro, sem frameworks, sem build e sem dependências.

> **Antes de publicar:** os 14 produtos, as descrições, os tamanhos e as fotografias (Unsplash) ocupam o lugar das
> peças reais. Nenhum preço, estoque, contato ou política foi inventado: esses campos estão vazios e o site mostra
> "Valor sob consulta" ou "em breve" até serem preenchidos.

## Direção de arte

- **Tema:** o ateliê de vestidos de Juliana Menezes. Seções: diferenciais, assinatura, vestidos em destaque,
  como nasce um vestido (modelagem, corte, costura, acabamento), complementos, como encomendar, vitrine,
  essência, dúvidas frequentes, Instagram e lista de novidades.
- **Sem números soltos:** cada seção e cada etapa é identificada por um ícone delicado de traço fino
  (agulha, tesoura, fita métrica, manequim, carretel, cabide…), definidos no sprite SVG no topo do `index.html`.
- **Cores:** seções brancas e claras alternadas com rosa mais escuro (`--rose`) e destaques em `--berry`.
- **Cabeçalho centralizado:** logotipo com a assinatura "ateliê de vestidos", navegação centralizada entre
  costuras tracejadas e um cabeçalho compacto que desce ao rolar (telas grandes).
- **Faixa superior animada:** uma agulha atravessa cada frase e "costura" o texto e o pesponto; as frases se
  alternam a cada poucos segundos, pausam com o mouse em cima e respeitam o modo de movimento reduzido.
  As frases ficam em `initAnnounce()`, no `js/main.js`.
- **Vitrine:** a página segue sempre o mesmo ritmo — banner editorial, prateleira de produtos (carrossel com setas),
  bloco de história — e um **fio condutor** liga tudo: uma costura que desce pela lateral conforme a rolagem
  (telas grandes) e pespontos verticais que conectam cada seção à anterior.
- **Vinho e dourado:** `--wine`, `--gold` e `--gold-light` dão contraste ao rosa e ao branco no lookbook e no rodapé,
  com degradês suaves entre os tons.
- **Lookbook em livro:** capa de veludo vinho que se abre; cada capítulo é uma página dupla (foto e texto) que vira
  com clique, arraste ou setas do teclado. No celular, as páginas deslizam lado a lado. Os capítulos (título, texto,
  foto e link) ficam em `lookbook` no `js/config.js`.
- **Toques de cinema:** as etapas de "Como encomendar" são ingressos com picote, e o rodapé é uma ficha de
  créditos finais (Elenco, Bastidores, Atendimento, Figurino) com a lista de novidades integrada.
- **Formas:** fotos em arco (janela de ateliê), detalhes em círculo e oval, botões e campos em pílula.
- **Fotografias do ateliê:** `assets/images/atelie/` reúne as fotos reais (hero, detalhes de renda e babados,
  ocasiões, essência) e as texturas de tule e chiffon usadas no fundo das seções. Na foto das alianças, o convite
  foi desfocado para não expor nomes e endereço.
- **Juliana nos bastidores:** o nome dela não aparece no site por enquanto; a assinatura visual é o "feito à mão"
  manuscrito, que se escreve sozinho no hero e no ateliê.
- **Tipografia:** Bodoni Moda em corte encorpado e peso 500 (títulos e logotipo), Jost 400 (textos e interface),
  Pinyon Script (assinaturas).
- **Animações escolhidas:** a segunda foto do card sobe como uma saia no hover; "feito à mão" se escreve letra por
  letra; lupa que segue o cursor na foto da peça; linhas dos títulos surgem por trás de uma máscara.
- **Movimento:** skills `animate`, `emil-design-eng` e `choreograph` (Emil Kowalski): curvas ease-out fortes,
  saídas mais rápidas que entradas, camadas com transições interrompíveis, `:active` em todo elemento pressionável.
- **Mobile:** skill `mobile-native` — sem destaque cinza ao tocar, `:hover` só com mouse, inputs com 16px,
  áreas seguras do iPhone, `svh`/`dvh`, `overscroll-behavior: contain` nas camadas.

---

## 1. Estrutura

```
acsa/
├── index.html            Página única: home + views de catálogo, produto e políticas
├── css/
│   ├── style.css         Tokens (cores, fontes, espaçamentos), componentes e seções
│   ├── responsive.css    Ajustes para notebook, tablet e smartphone
│   └── animations.css    Entradas, transições, feedbacks e prefers-reduced-motion
├── js/
│   ├── config.js         ← Marca, WhatsApp, Instagram, e-mail, políticas, newsletter
│   ├── products.js       ← Categorias e produtos
│   ├── cart.js           Sacola (localStorage) e montagem da mensagem do pedido
│   └── main.js           Interface: rotas, catálogo, produto, sacola, pesquisa, animações
└── assets/
    ├── images/editorial/   Hero, categorias, seções institucionais
    ├── images/produtos/    Fotos dos produtos (2 por produto)
    ├── images/instagram/   Galeria do Instagram
    ├── images/og-acsa.jpg  Imagem de compartilhamento (redes sociais)
    ├── icons/favicon.svg
    └── logo/acsa-logo.svg
```

Os scripts são clássicos (não módulos), na ordem `config → products → cart → main`. Por isso o site também
funciona ao abrir o `index.html` direto pelo navegador, sem servidor.

### Rotas (URLs)

| Endereço                              | Conteúdo                         |
|---------------------------------------|----------------------------------|
| `#/`                                  | Home                             |
| `#/colecao/todos`                     | Catálogo completo                |
| `#/colecao/vestidos` (bijuterias, acessorios) | Catálogo por categoria   |
| `#/colecao/bijuterias?tipo=brincos`   | Filtros na URL (tipo, tamanho, q, ordem) |
| `#/produto/vestido-aurora`            | Página do produto                |
| `#/pagina/trocas` · `#/pagina/privacidade` | Políticas                   |
| `#essencia` · `#contato`              | Âncoras da home e do rodapé      |

---

## 2. Rodar localmente

Basta abrir o `index.html`. Para simular um servidor real:

```bash
cd acsa
python3 -m http.server 8000
```

Depois acesse http://localhost:8000

---

## 3. Configurar contatos (WhatsApp, Instagram, e-mail)

Edite **`js/config.js`**:

```js
contact: {
  whatsappNumber: '5511999999999',   // DDI + DDD + número, só dígitos
  instagramUser: 'acsa.boutique',    // sem @
  email: 'contato@seudominio.com.br',
  serviceHours: 'Segunda a sexta, das 9h às 18h',
  serviceNote: '',
},
```

O que muda automaticamente:

- **WhatsApp preenchido:** ativa o botão "Enviar pelo WhatsApp" na sacola, o link "Tirar uma dúvida" na página do
  produto e o contato no rodapé. Enquanto vazio, a sacola avisa que o envio ainda não está configurado e oferece
  "Copiar mensagem".
- **Instagram preenchido:** a galeria vira link para o perfil, o título mostra o @ e aparece o botão "Seguir no Instagram".
- Itens vazios não aparecem no rodapé.

---

## 4. Finalização do pedido (WhatsApp)

Não existe pagamento online. A cliente:

1. adiciona peças à sacola (escolhendo tamanho/aro quando houver);
2. clica em **Revisar solicitação de pedido**;
3. informa nome e observações (opcionais) e vê a mensagem completa;
4. clica em **Enviar pelo WhatsApp**, que abre a conversa com o texto pronto:

```
Olá! Gostaria de fazer uma solicitação de pedido na ACSA.
Meu nome é Maria.

Itens:
1. Vestido Aurora
   Tamanho: M
   Quantidade: 2
   Valor: R$ 579,80

Subtotal: R$ 579,80
...
```

Produtos sem preço entram como "Valor sob consulta", e o subtotal indica que esses valores serão confirmados
no atendimento. A sacola fica salva no navegador (localStorage) e é sincronizada entre abas.

---

## 5. Cadastrar ou editar produtos

Edite **`js/products.js`**. Cada produto é um objeto da lista `products`:

```js
{
  slug: 'vestido-aurora',            // único, sem acento/espaço (vira a URL)
  name: 'Vestido Aurora',
  category: 'vestidos',              // vestidos | bijuterias | acessorios
  type: 'longo',                     // um dos "types" da categoria
  price: 289.9,                      // número, ou null = "Valor sob consulta"
  availability: 'disponivel',        // disponivel | sob-encomenda | esgotado | null
  featured: true,                    // aparece na "Coleção em destaque"
  demo: false,                       // true mostra o selo "Exemplo"
  images: [
    { src: 'assets/images/produtos/vestido-aurora-1.webp', alt: 'Descrição da foto principal' },
    { src: 'assets/images/produtos/vestido-aurora-2.webp', alt: 'Descrição do detalhe' },
  ],
  description: 'Texto curto sobre a peça.',
  details: ['Comprimento longo', 'Alças finas'],
  variants: { name: 'Tamanho', options: ['P', 'M', 'G'] },   // ou null
}
```

- `availability: 'esgotado'` desativa o botão de compra.
- Para criar um tipo novo (ex.: "Lenços" em acessórios), adicione-o em `categories[].types`.
- `demoMode: true` em `config.js` exibe a etiqueta "exemplo" e avisos nas peças com `demo: true` (útil para homologação).
- A disponibilidade só aparece quando preenchida. Para exibir "Disponibilidade a confirmar" nas peças sem esse dado,
  use `showUnknownAvailability: true`.
- Vestidos recebem automaticamente a etiqueta "feito à mão".
- Os filtros de tipo e tamanho, as contagens ("6 peças") e a busca se atualizam sozinhos.

---

## 6. Substituir fotografias

As imagens atuais vêm do [Unsplash](https://unsplash.com/license) (uso livre, sem atribuição obrigatória) e devem ser
trocadas pelas fotos da ACSA. Para creditar um fotógrafo no rodapé, preencha `photoCredit` em `config.js`.

| Uso                 | Proporção | Tamanho recomendado | Arquivo |
|---------------------|-----------|---------------------|---------|
| Hero                | 4:5       | 1200 × 1500         | `editorial/hero.webp` |
| Categorias          | 3:4       | 800 × 1067          | `editorial/categoria-*.webp` (caminho em `products.js → categories`) |
| Produtos            | 4:5       | 900 × 1125          | `produtos/<slug>-1.webp`, `-2.webp` |
| Ateliê              | 3:4 e 1:1 | 800 × 1067 / 800 × 800 / 700 × 700 | `editorial/artesanal-atelie.webp`, `atelie-costura.webp`, `artesanal-detalhe.webp` |
| Bijuterias (seção)  | 4:5       | 900 × 1125          | `editorial/bijuterias-<tipo>.webp` |
| Nossa essência      | 3:4 e 4:5 | 900 × 1200 / 700 × 875 | `editorial/essencia-*.webp` |
| Instagram           | 1:1       | 600 × 600           | `instagram/ig-01…06.webp` |
| Compartilhamento    | 1,91:1    | 1200 × 630 (JPG)    | `og-acsa.jpg` |

Dicas para manter a unidade visual:

- luz natural, fundos claros, sem filtros fortes;
- a segunda foto do produto funciona melhor como **detalhe** (costura, textura, fecho);
- exporte em **WebP** (qualidade 75–80): no Squoosh (squoosh.app) ou com `cwebp -q 78 foto.jpg -o foto.webp`;
- mantendo o mesmo nome de arquivo, basta substituir. Ao mudar o nome, atualize o caminho no HTML ou no `products.js`;
- **atualize o texto alternativo (`alt`)** para descrever a nova foto.

---

## 7. Newsletter

O formulário valida o e-mail e mostra a resposta. **Sem integração não há armazenamento**: enquanto
`newsletter.endpoint` estiver vazio, o site informa que o cadastro ainda não está ativo.

Para ativar, informe uma URL que aceite `POST` com o campo `email` (multipart/form-data). Por exemplo,
um formulário do Formspree:

```js
newsletter: { endpoint: 'https://formspree.io/f/SEU_ID' },
```

Com Mailchimp, RD Station ou similares, use o endpoint de formulário deles ou uma função serverless intermediária.

---

## 8. Políticas

Preencha `policies.privacidade.content` e `policies.trocas.content` em `config.js`. Separe os parágrafos com
uma linha em branco (`\n\n`). Enquanto vazias, as páginas informam que estão em elaboração.

---

## 9. Publicar

É um site estático: qualquer hospedagem de arquivos serve.

- **Netlify:** arraste a pasta `acsa` em app.netlify.com/drop.
- **Vercel:** `npx vercel` dentro da pasta, ou importe o repositório (framework: "Other", sem build).
- **GitHub Pages:** envie os arquivos para um repositório → Settings → Pages → branch `main`, pasta raiz.
- **Hospedagem tradicional (cPanel/FTP):** envie o conteúdo da pasta para `public_html`.

Depois de publicar, com o domínio definido:

1. Em `index.html`, troque `og:image` por uma URL absoluta (`https://seudominio.com.br/assets/images/og-acsa.jpg`)
   e adicione `<link rel="canonical" href="https://seudominio.com.br/">`.
2. Crie um `robots.txt` e cadastre o site no Google Search Console.

**Sobre SEO:** a home (todo o conteúdo institucional) é HTML estático e indexável. As páginas de catálogo e produto
são geradas no navegador com rotas `#/`, que os buscadores tendem a tratar como uma única página. Se o
posicionamento de páginas de produto for prioridade no futuro, o caminho é gerar páginas estáticas por produto
ou migrar para uma plataforma de e-commerce. Não há garantia de posicionamento.

---

## 10. Identidade visual (referência rápida)

| Token            | Valor     | Uso |
|------------------|-----------|-----|
| `--white`        | `#FFFFFF` | Base das seções claras |
| `--cream`        | `#FBF6F3` | Instagram, rodapé, fundo das fotos |
| `--blush`        | `#F6DCE2` | Rosa claro: hero, ateliê, essência |
| `--rose`         | `#EBC1CB` | Rosa mais escuro: faixa superior, assinatura, como encomendar, newsletter |
| `--rose-line`    | `#D9A3B0` | Costuras tracejadas e bordas |
| `--berry`        | `#8E4A5C` | Botões, ícones e palavras em itálico (6,4:1 no branco) |
| `--berry-dark`   | `#7A3D4E` | Destaques sobre o rosa mais escuro (5:1) |
| `--ink`          | `#2A1E22` | Textos |
| `--muted-strong` | `#6E5A60` | Texto secundário nas seções claras |
| `--on-rose`      | `#5E4A50` | Texto secundário sobre o rosa mais escuro |

Para trocar as cores, edite apenas esses tokens no início de `css/style.css`.

## 11. Acessibilidade e desempenho

- HTML semântico, um `h1` por view, link "Pular para o conteúdo" e foco visível;
- menu, sacola, pesquisa, filtros e visualização rápida usam `<dialog>` nativo (foco preso, Esc fecha);
- variantes com rádios nativos; vitrine com abas navegáveis pelas setas do teclado;
- `prefers-reduced-motion` desativa animações;
- imagens em WebP (9–124 KB), com `width`/`height` definidos e `loading="lazy"` fora da primeira dobra;
- nenhuma biblioteca JavaScript.
