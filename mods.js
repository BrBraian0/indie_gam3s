// Lista de mods da vitrine.
// Para adicionar um mod, copie o bloco de exemplo abaixo (sem as barras //), cole dentro dos colchetes e edite.
//
// titulo, jogo, autor: obrigatórios
// versao: versão do mod · loader: o que precisa para rodar (ex.: "BepInEx", "Fabric")
// categoria: Gameplay, Visual, Interface, Construção, Conteúdo, Ferramentas ou Outro
// link: página do mod (Thunderstore, Nexus, CurseForge, Modrinth, GitHub...)
// arquivo: download direto — "mods/arquivos/nome.zip" (arquivo neste repositório) ou um link https
// instalar: passo a passo curto · capa: imagem em "img/" · tags: lista de palavras
// Informe pelo menos um entre link e arquivo.
window.MODS = [
  {
    titulo: "Northlight",
    jogo: "Valheim",
    autor: "Braian",
    loader: "BepInEx 5 + Jötunn",
    categoria: "Visual",
    descricao: "Modo foto para Valheim, com a interface no estilo nativo do jogo. Funciona no cliente.",
    instalar: "Instale pelo r2modman ou pelo Thunderstore Mod Manager (ele já baixa o BepInEx).",
    cor1: "#2f80ff", cor2: "#bfe6ff", emoji: "📸",
    tags: ["modo foto", "câmera", "interface"]
  },
  {
    titulo: "Whisper of the World",
    jogo: "Valheim",
    autor: "Braian",
    loader: "BepInEx + Jötunn",
    categoria: "Conteúdo",
    descricao: "Adiciona a dungeon procedural Uriel's Whisper, com entrada na Black Forest.",
    instalar: "Instale pelo r2modman ou pelo Thunderstore Mod Manager (ele já baixa o BepInEx).",
    cor1: "#7c3aed", cor2: "#ef4444", emoji: "🕯️",
    tags: ["dungeon", "procedural", "Black Forest"]
  }
];
