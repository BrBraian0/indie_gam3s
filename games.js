// Lista de jogos da vitrine.
// Para adicionar um jogo, copie um bloco abaixo e edite os campos.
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
    jogar: "jogos/simulador-voo/index.html",
    cor1: "#2f80ff", cor2: "#bfe6ff", emoji: "✈️"
  }
];
