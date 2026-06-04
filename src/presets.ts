import { ArtStyle, AspectRatioOption, ThematicElement, BibleVerse } from "./types";

export const PRESET_THEMES = [
  { id: "fe", name: "Fé & Confiança", description: "Cenários de luz, superação e caminhos espirituais" },
  { id: "paz", name: "Paz & Descanso", description: "Águas tranquilas, pores do sol serenos e campos abertos" },
  { id: "amor", name: "Amor & Misericórdia", description: "Cenas calorosas, corações simbólicos, pastor e ovelhas" },
  { id: "esperanca", name: "Esperança & Futuro", description: "Alvoreceres majestosos, arco-íris, sementes e brotos" },
  { id: "forca", name: "Apoio & Força", description: "Montanhas firmes, águias, escudos e fortalezas de pedra" },
  { id: "gratidao", name: "Gratidão & Louvor", description: "Mãos postas, campos cheios de flores, céus estelares" },
  { id: "sabedoria", name: "Sabedoria & Palavra", description: "Bíblias antigas abertas, lâmpadas de azeite, árvores frondosas" },
  { id: "custom", name: "Tema Personalizado ❖", description: "Crie seu próprio tema e digite palavras-chave de busca" },
];

export const PRESET_VERSES: Record<string, BibleVerse[]> = {
  fe: [
    { text: "Ora, a fé é o firme fundamento das coisas que se esperam, e a prova das coisas que se não veem.", reference: "Hebreus 11:1" },
    { text: "Tudo posso naquele que me fortalece.", reference: "Filipenses 4:13" },
    { text: "Jesus respondeu: Se podes? Tudo é possível ao que crê.", reference: "Marcos 9:23" },
    { text: "Porque vivemos por fé, e não pelo que vemos.", reference: "2 Coríntios 5:7" },
  ],
  paz: [
    { text: "Deixo-vos a paz, a minha paz vos dou; não vo-la dou como o mundo a dá. Não se turbe o vosso coração, nem se atemorize.", reference: "João 14:27" },
    { text: "O Senhor é o meu pastor, nada me faltará. Em verdes pastos me faz repousar, conduz-me benignamente a águas tranquilas.", reference: "Salmos 23:1-2" },
    { text: "E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos sentimentos em Cristo Jesus.", reference: "Filipenses 4:7" },
    { text: "Em paz me deitarei e dormirei, porque só tu, Senhor, me fazes habitar em segurança.", reference: "Salmos 4:8" },
  ],
  amor: [
    { text: "Nisto conhecemos o amor: que Cristo deu a sua vida por nós; e nós devemos dar a vida pelos irmãos.", reference: "1 João 3:16" },
    { text: "O amor é sofredor, é benigno; o amor não é invejoso; o amor não trata com leviandade, não se ensoberbece.", reference: "1 Coríntios 13:4" },
    { text: "Acima de tudo, porém, revistam-se do amor, que é o vínculo da perfeição.", reference: "Colossenses 3:14" },
    { text: "Nós amamos porque ele nos amou primeiro.", reference: "1 João 4:19" },
  ],
  esperanca: [
    { text: "Porque bem sei os pensamentos que tenho sobre vós, diz o Senhor; pensamentos de paz, e não de mal, para vos dar o fim que esperais.", reference: "Jeremias 29:11" },
    { text: "Mas os que esperam no Senhor renovarão as suas forças; subirão com asas como águias; correrão, e não se cansarão; caminharão, e não se fadigarão.", reference: "Isaías 40:31" },
    { text: "E a esperança não nos deixa decepcionados, porque Deus derramou seu amor em nossos corações.", reference: "Romanos 5:5" },
    { text: "O Deus da esperança os encha de toda alegria e paz, por sua confiança nele.", reference: "Romanos 15:13" },
  ],
  forca: [
    { text: "O Senhor é a minha força e o meu escudo; nele confiou o meu coração, e fui socorrido.", reference: "Salmos 28:7" },
    { text: "Não fui eu que lhe ordenei? Seja forte e corajoso! Não se apavore, nem desanime, pois o Senhor, o seu Deus, estará com você por onde você andar.", reference: "Josué 1:9" },
    { text: "O meu Deus guiará cada uma das suas necessidades conforme as suas gloriosas riquezas em Cristo Jesus.", reference: "Filipenses 4:19" },
    { text: "O Senhor dará força ao seu povo; o Senhor abençoará o seu povo com paz.", reference: "Salmos 29:11" },
  ],
  gratidao: [
    { text: "Dê graças ao Senhor, porque ele é bom; o seu amor dura para sempre.", reference: "Salmos 136:1" },
    { text: "Em tudo dai graças, porque esta é a vontade de Deus em Cristo Jesus para convosco.", reference: "1 Tessalonicenses 5:18" },
    { text: "Sejam agradecidos, cantando salmos, hinos e cânticos espirituais a Deus, com gratidão em vossos corações.", reference: "Colossenses 3:16" },
    { text: "Minha alma engrandece ao Senhor, e o meu espírito se alegra em Deus, meu Salvador.", reference: "Lucas 1:46-47" },
  ],
  sabedoria: [
    { text: "O temor do Senhor é o princípio da sabedoria, e o conhecimento do Santo é prudência.", reference: "Provérbios 9:10" },
    { text: "Lâmpada para os meus pés é tua palavra e luz, para o meu caminho.", reference: "Salmos 119:105" },
    { text: "E, se algum de vós tem falta de sabedoria, peça-a a Deus, que a todos dá liberalmente.", reference: "Tiago 1:5" },
    { text: "Toda a Escritura é divinamente inspirada, e proveitosa para ensinar, para redarguir, para corrigir, para instruir em justiça.", reference: "2 Timóteo 3:16" },
  ],
};

export const PRESET_STYLES: ArtStyle[] = [
  {
    id: "padrao",
    name: "Estilo Livre",
    promptAddition: "",
    description: "Deixa a inteligência artificial interpretar livremente o visual criativo.",
    icon: "Sparkles",
  },
  {
    id: "aquarela",
    name: "Aquarela Suave",
    promptAddition: "soft watercolor painting with beautiful color washes, delicate details, fluid wet-on-wet background texture, light-filled pastel color palette",
    description: "Cores suaves e fluidas com texturas de papel artístico molhado, ideal para paz e esperança.",
    icon: "Palette",
  },
  {
    id: "vitral",
    name: "Vitral de Catedral",
    promptAddition: "vibrant gothic cathedral stained glass window design, bold black lead lines outlining segments, shining light source from behind, sacred glowing kaleidoscope pattern",
    description: "Estilo medieval clássico com contornos pretos expressivos e cores ricas iluminadas por trás.",
    icon: "Grid",
  },
  {
    id: "oleo",
    name: "Óleo sobre Tela",
    promptAddition: "classical fine art oil painting, visible rich brushstrokes, dramatic chiaroscuro lighting, warm baroque underpainting, museum masterpiece aesthetic",
    description: "Pintura clássica a óleo com luz dramática (estilo Rembrandt/Barroco) e texturas ricas.",
    icon: "Brush",
  },
  {
    id: "realista",
    name: "Fotografia Divina",
    promptAddition: "cinematic photorealistic visual, shot on 85mm lens, masterpiece level of detail, magical realism atmospheric lighting, volumetric glow and particles, soft bokeh",
    description: "Fotorealismo deslumbrante com iluminação volumétrica mágica e profundidade cinematográfica.",
    icon: "Camera",
  },
  {
    id: "digital",
    name: "Ilustração 3D",
    promptAddition: "modern highly-detailed vibrant 3d illustration, octane render, soft clay-style characters, beautiful volumetric environmental design, fairytale lighting",
    description: "Design moderno tridimensional com iluminação lúdica e cores alegres vibrantes.",
    icon: "Layers",
  },
  {
    id: "renascimento",
    name: "Renascentista",
    promptAddition: "high renaissance fresco painting style, graceful human forms, divine golden halos, elegant drapes, aged plaster texture, pastel spiritual fresco mural",
    description: "Estilo afresco renascentista clássico com halos dourados, digno das grandes capelas.",
    icon: "Crown",
  },
  {
    id: "lapis",
    name: "Desenho a Grafite",
    promptAddition: "masterclass detailed pencil sketch, crosshatch charcoal shading, fine paper grain texture, monochrome dramatic hand-drawn realism",
    description: "Arte monocromática feita à mão com sombras profundas e texturas hachuradas de carvão.",
    icon: "PenTool",
  },
  {
    id: "minimalista",
    name: "Vetor Minimalista",
    promptAddition: "elegant vector flat design, organic curved shapes, minimal smooth gradients, stylish contemporary symbol, calming negative space",
    description: "Formas limpas e elegantes com degradês leves e bastante espaço para o texto.",
    icon: "Feather",
  },
  {
    id: "custom",
    name: "Estilo Personalizado ❖",
    promptAddition: "",
    description: "Crie seu próprio estilo e digite a descrição do estilo artístico desejado.",
    icon: "Sliders",
  }
];

export const PRESET_ELEMENTS: ThematicElement[] = [
  {
    id: "nenhum",
    name: "Nenhum Elemento Extra",
    promptAddition: "",
    description: "Gera apenas a descrição e o estilo selecionado.",
    icon: "Minus",
  },
  {
    id: "luz_divina",
    name: "Raios de Luz Divina",
    promptAddition: "majestic crepuscular rays, holy sunbeams piercing through clouds, glorious golden light descending from the skies, holy spiritual divine glow",
    description: "Raios solares majestosos rompendo as nuvens direcionados ao centro.",
    icon: "Sun",
  },
  {
    id: "cruz",
    name: "Cruz de Madeira",
    promptAddition: "a subtle wooden cross silhouette in the distance, bathed in beautiful morning mist, glowing backdrop, symbol of redemption",
    description: "Uma silhueta rústica de cruz de madeira ao fundo, envolta em bruma divina.",
    icon: "Plus",
  },
  {
    id: "pomba",
    name: "Pomba do Espírito Santo",
    promptAddition: "a beautiful pure white peace dove in mid-flight with wide wings, carrying a tiny olive leaf, glowing holy light aura",
    description: "Uma radiante pomba branca em pleno voo com aura de paz divina.",
    icon: "Compass",
  },
  {
    id: "nevoa",
    name: "Névoa Mística",
    promptAddition: "hazy magical morning mist, spiritual fog swirling gently on the ground, glowing lights, dreamy ethereal backdrop",
    description: "Névoa baixa misteriosa que confere um ar de mistério e sacralidade à cena.",
    icon: "Cloud",
  },
  {
    id: "estrelas",
    name: "Noite Estrelada",
    promptAddition: "deep blue celestial night sky, brilliant glowing holy stars, single massive bright northern star, galaxy nebula reflections, spiritual night cosmos",
    description: "Céu noturno azul profundo cravejado de estrelas místicas brilhantes.",
    icon: "Star",
  }
];

export const ASPECT_RATIOS: AspectRatioOption[] = [
  { id: "quadrado", name: "Quadrado Feed", ratio: "1:1", width: 800, height: 800, label: "1:1 (Instagram Feed / Perfil)" },
  { id: "retrato", name: "Retrato Stories", ratio: "9:16", width: 576, height: 1024, label: "9:16 (Stories / Reels / Tik Tok)" },
  { id: "paisagem", name: "Wallpaper Capa", ratio: "16:9", width: 1024, height: 576, label: "16:9 (Computador / Slides / Capa)" },
  { id: "retrato_classico", name: "Retrato Clássico", ratio: "3:4", width: 600, height: 800, label: "3:4 (Banner / Impressão)" },
];

export const FALLBACK_IMAGES_BY_THEME: Record<string, string[]> = {
  fe: [
    "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=2400", // Path of golden light on wooden steps
    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=2400", // Beautiful open book near light
    "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=2400", // Man standing on mountain under golden sunset cloud
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&q=80&w=2400"  // Person looking at magnificent mountains
  ],
  paz: [
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=2400", // Peaceful beach shoreline at sunset
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=2400", // Green misty forest and mountains at dawn
    "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=2400", // Forest beams filtering through autumn trees
    "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=2400"  // Serene wooden bridge in woods
  ],
  amor: [
    "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=2400", // Hand writing love notes beside glowing lights
    "https://images.unsplash.com/photo-1489659639091-8b687bc4386e?auto=format&fit=crop&q=80&w=2400", // Gentle sheep in warm sunset meadows
    "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&q=80&w=2400", // Tender overlapping warm light patterns
    "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&q=80&w=2400"  // Warm clasped hands beside beautiful light filters
  ],
  esperanca: [
    "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?auto=format&fit=crop&q=80&w=2400", // Stunning sunrise on clear lake horizon
    "https://images.unsplash.com/photo-1472214222541-d510753a49fa?auto=format&fit=crop&q=80&w=2400", // A single fresh green plant sprouting from ground
    "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&q=80&w=2400", // Spectacular violet sunset glow on waters
    "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&q=80&w=2400"  // Majestic mountain peaks under clean blue sky
  ],
  forca: [
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2400", // Immense rocky mountain range under thick clouds
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=2400", // Tall ancient redwood trees stretching up
    "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&q=80&w=2400", // A giant strong tree standing alone in stormy field
    "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&q=80&w=2400"  // Mighty crashing waves on ocean cliff rocks
  ],
  gratidao: [
    "https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&q=80&w=2400", // Flowy landscape of valleys and wildflowers
    "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&q=80&w=2400", // Beautiful field of wildflowers looking up
    "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=2400", // Sun rays filtering through green forest tree leaves
    "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&q=80&w=2400"  // Astoundingly beautiful starry cosmos and milky way
  ],
  sabedoria: [
    "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=2400", // Bookshelves in wood with reading lamp light
    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=2400", // Cozy reading table with warm glowing lamp light
    "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=2400", // Open old book on table beside sandy sea breeze
    "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=2400"  // Vintage stacked books close up
  ],
  custom: [
    "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=2400", // Golden path of light
    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=2400", // Open book near light
    "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=2400", // Man on mountain
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=2400", // Sunset shore
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=2400", // Forest mist
    "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=2400", // Autumn light
    "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&q=80&w=2400", // Tree alone
    "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&q=80&w=2400"  // Cosmos starry night
  ]
};

// Returns a random fallback landscape styled image mapped to theme id
export function getRandomThemeFallback(themeId: string): string {
  const list = FALLBACK_IMAGES_BY_THEME[themeId] || FALLBACK_IMAGES_BY_THEME["fe"];
  const randomIndex = Math.floor(Math.random() * list.length);
  return list[randomIndex];
}
