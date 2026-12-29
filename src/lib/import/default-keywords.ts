export type KeywordGroup = { category: string; kind: "expense" | "income"; keywords: string[] };

/**
 * Common merchants in Brazil, grouped by seeded category name. Matched as whole words, longest first.
 * Write keywords in lowercase, without accents or punctuation ("McDonald's" -> "mcdonald s").
 * Banks cut or join names, so add those spellings too ("crunchyro", "youtubepremium").
 * Leave out words that are ambiguous on their own, such as "mercado" (Mercado Pago) or "claro".
 */
export const DEFAULT_KEYWORDS: KeywordGroup[] = [
  {
    category: "Groceries",
    kind: "expense",
    keywords: [
      "supermercado", "supermercados", "hipermercado", "minimercado", "mini mercado", "mercadinho", "mercearia",
      "hortifruti", "sacolao", "quitanda", "acougue", "peixaria", "atacadista", "carrefour", "assai", "atacadao",
      "pao de acucar", "sams club", "sam s club", "zaffari", "st marche",
    ],
  },
  {
    category: "Restaurants",
    kind: "expense",
    keywords: [
      "ifood", "rappi", "uber eats", "ubereats", "99food", "restaurante", "lanchonete", "pizzaria", "hamburgueria",
      "churrascaria", "cafeteria", "sorveteria", "padaria", "panificadora", "confeitaria", "mcdonalds",
      "mc donalds", "mcdonald s", "burger king", "bk brasil", "subway", "habibs", "habib s", "starbucks",
      "outback", "kfc", "giraffas", "spoleto", "china in box", "pizza hut", "dominos", "domino s",
    ],
  },
  {
    category: "Transport",
    kind: "expense",
    keywords: [
      "uber", "uberrides", "99app", "99pop", "99 tecnologia", "cabify", "buser", "clickbus", "posto",
      "combustivel", "combustiveis", "shell box", "sem parar", "conectcar", "veloe", "pedagio", "estacionamento",
      "estapar", "metro", "cptm", "sptrans", "bilhete unico", "latam", "gol linhas aereas", "azul linhas aereas",
      "localiza", "movida", "nutag", "yelum", "yelumseg",
    ],
  },
  {
    category: "Housing",
    kind: "expense",
    keywords: ["aluguel", "condominio", "quintoandar", "quinto andar", "imobiliaria"],
  },
  {
    category: "Utilities",
    kind: "expense",
    keywords: [
      "enel", "cemig", "copel", "cpfl", "celesc", "energisa", "equatorial energia", "neoenergia", "light servicos",
      "energia eletrica", "conta de luz", "sabesp", "copasa", "sanepar", "corsan", "cedae", "caesb", "embasa",
      "saneamento", "conta de agua", "comgas", "vivo fibra", "telefonica brasil", "claro s a", "claro sa",
      "tim s a", "tim sa", "oi fibra",
    ],
  },
  {
    category: "Health",
    kind: "expense",
    keywords: [
      "farmacia", "farmacias", "drogaria", "drogarias", "drogasil", "droga raia", "raia drogasil", "pague menos",
      "ultrafarma", "panvel", "hospital", "clinica", "laboratorio", "odontologia", "unimed", "hapvida", "fleury",
      "academia", "smart fit", "smartfit",
    ],
  },
  {
    category: "Entertainment",
    kind: "expense",
    keywords: [
      "cinema", "cinemark", "cinepolis", "kinoplex", "teatro", "ingresso com", "sympla", "eventim", "ingresse",
      "steam", "steamgames", "playstation", "xbox", "nintendo",
    ],
  },
  {
    category: "Subscriptions",
    kind: "expense",
    keywords: [
      "netflix", "spotify", "deezer", "disney plus", "hbo max", "globoplay", "paramount", "crunchyroll",
      "crunchyro", "amazonprimebr", "youtubepremium", "diario catarinense",
      "amazon prime", "prime video", "youtube premium", "google one", "icloud", "apple com bill", "chatgpt",
      "openai", "claude ai", "github",
    ],
  },
  {
    category: "Shopping",
    kind: "expense",
    keywords: [
      "mercado livre", "mercadolivre", "amazon", "shopee", "shein", "aliexpress", "temu", "magalu",
      "magazine luiza", "americanas", "casas bahia", "kabum", "lojas renner", "riachuelo", "pernambucanas",
      "zara", "decathlon", "centauro", "netshoes", "havan", "daiso", "leroy merlin", "petz", "cobasi", "livraria",
    ],
  },
  {
    category: "Taxes",
    kind: "expense",
    keywords: ["imposto", "impostos", "iptu", "ipva", "iof", "darf", "receita federal", "simples nacional", "detran"],
  },
  {
    category: "Investments",
    kind: "expense",
    keywords: ["aplicacao rdb", "aplicacao cdb", "aplicacao fundo", "tesouro direto", "nuinvest", "xp investimentos"],
  },
  {
    category: "Salary",
    kind: "income",
    keywords: ["salario", "folha de pagamento", "proventos"],
  },
];
