// Lista de jogos da vitrine.
// Para adicionar um jogo, copie um bloco abaixo e edite os campos.
// OBS: os jogos abaixo são EXEMPLOS fictícios — troque pelos jogos reais.
//
// status: "Lançado" | "Em desenvolvimento" | "Demo"
// cor1/cor2: cores do degradê da capa; emoji: ícone da capa
// capa (opcional): caminho/URL de uma imagem (png, jpg, svg) — se existir, substitui o degradê
// jogar (opcional): caminho de uma página jogável no navegador (ex.: "jogos/meu-jogo/index.html")
window.GAMES = [
  {
    titulo: "Voo sobre Terreno Low-Poly",
    capa: "img/simulador-voo.svg",
    dev: "Braian",
    generos: ["Simulação", "Exploração"],
    plataformas: ["Navegador", "Android", "PC"],
    ano: 2026,
    status: "Em desenvolvimento",
    descricao: "Simulador de voo 3D low-poly com terreno procedural, biomas, rios, ruínas, sobrevivência e exploração a pé. Roda direto no navegador (Three.js), inclusive no celular.",
    tags: ["3D", "Three.js", "mundo procedural", "mobile"],
    link: "https://github.com/BrBraian0/indie_gam3s",
    // jogar: "jogos/simulador-voo/index.html",   // ← ative quando o HTML do simulador estiver no repositório
    cor1: "#2f80ff", cor2: "#bfe6ff", emoji: "✈️"
  },
  {
    titulo: "Estrada Neon",
    capa: "img/estrada-neon.svg",
    dev: "Estúdio Exemplo",
    generos: ["Corrida", "Arcade"],
    plataformas: ["PC", "Android"],
    ano: 2026,
    status: "Em desenvolvimento",
    descricao: "Corrida arcade em uma cidade futurista com drift, nitro e trilha synthwave.",
    tags: ["single-player", "synthwave"],
    link: "https://itch.io",
    cor1: "#ff3d81", cor2: "#5b2bff", emoji: "🏎️"
  },
  {
    titulo: "Reino de Cinzas",
    capa: "img/reino-cinzas.svg",
    dev: "Dev Exemplo",
    generos: ["RPG", "Ação"],
    plataformas: ["PC"],
    ano: 2025,
    status: "Lançado",
    descricao: "Action RPG isométrico sobre um reino em ruínas, com combate rápido e exploração.",
    tags: ["isométrico", "fantasia"],
    link: "https://itch.io",
    cor1: "#ff9f43", cor2: "#c0392b", emoji: "⚔️"
  },
  {
    titulo: "Pequeno Farol",
    capa: "img/pequeno-farol.svg",
    dev: "Time Exemplo",
    generos: ["Aventura", "Puzzle"],
    plataformas: ["PC", "Android", "iOS"],
    ano: 2026,
    status: "Demo",
    descricao: "Uma aventura calma de puzzles em ilhas, guiada por luz e sombra.",
    tags: ["relaxante", "pixel art"],
    link: "https://itch.io",
    cor1: "#19d3a2", cor2: "#1e6fff", emoji: "🏝️"
  },
  {
    titulo: "Reino em Construção",
    capa: "img/reino-construcao.svg",
    dev: "Estúdio Exemplo",
    generos: ["Estratégia", "Simulação"],
    plataformas: ["PC", "Android"],
    ano: 2026,
    status: "Em desenvolvimento",
    descricao: "Recrute aldeões, construa e defenda seu reino em um mundo 2D lateral.",
    tags: ["2D", "construção"],
    link: "https://itch.io",
    cor1: "#f6d365", cor2: "#fda085", emoji: "🏰"
  }
];
