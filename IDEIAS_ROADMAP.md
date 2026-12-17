# SkyCap Odyssey — Ideias & Roadmap (Feedback do João)

> **Feedback inicial do João (v0.1):** *"Pai, podes pôr mais difícil, é muito fácil — atiramos o chapéu e quando volta saltamos e já está."*

---

## 1. Ajustes à Mecânica do Chapéu (LumiCap) para Acabar com o "Spam Fácil"
- **Limite de 1 Cap Bounce por voo:** Só é possível saltar em cima do chapéu **uma vez** enquanto estás no ar; o Cap Bounce só recarrega ao tocar numa plataforma, mola ou inimigo (acaba com o "voo infinito").
- **Janela de retorno dinâmica:** Em dificuldades mais altas, o chapéu volta mais depressa e fica menos tempo parado no ar à espera do salto.
- **Inimigos com Escudo / Espinhos (`SpikyPuff`):**
  - *SpikyPuff* não pode ser pisado por cima — só é derrotado com o chapéu ou saltando por cima.
  - *ArmoredPuff* repele o chapéu no 1.º toque (tira-lhe o capacete) e só é derrotado no 2.º golpe.

---

## 2. Graus de Dificuldade Selecionáveis (Menu Inicial)
1. **🌱 Explorador (Fácil — atual v0.1):**
   - 5 corações, Cap Bounce ilimitado, caminho seguro por baixo das torres, checkpoints em todas as ilhas.
2. **🧢 Aventureiro (Normal):**
   - 3 corações, máximo **1 Cap Bounce por salto**, sem caminho seguro por baixo das sky-towers, inimigos 25% mais rápidos.
3. **⚡ Mestre do Chapéu (Difícil — Desafio do João):**
   - 2 corações, **1 Cap Bounce por salto**, plataformas nuvem que **desaparecem 0.8s depois de pisares**, vento lateral em certas zonas, menos checkpoints e cronómetro de nível com Medalha (Bronze / Prata / Ouro).
4. **👑 Lenda Odisseia (Extremo / 1-Hit):**
   - 1 coração (qualquer toque reinicia no checkpoint), sem setas de ajuda, inimigos mais agressivos e modo *Speedrun*.

---

## 3. Novos Mundos & Níveis Criativos
1. **Mundo 1 — Ilha das Nuvens Douradas (já existente, com rotas secretas):**
   - Adicionar uma **Lua Secreta #6** no topo extremo que exige *Salto + Lançar Chapéu + Cap Bounce + Mola*.
2. **Mundo 2 — Floresta Bioluminescente dos Cogumelos:**
   - Cogumelos-trampolim inclinados (lançam na diagonal).
   - Pontes de folhas que abanam e caem após 1 segundo.
   - *Cap Switches*: alvos luminosos no fundo de precipícios que só ativas atirando o chapéu — fazem aparecer pontes temporárias de 4 segundos!
3. **Mundo 3 — Deserto dos Relógios de Areia:**
   - Rajadas de vento periódicas (com folhas/areia no ecrã a avisar a direção).
   - Plataformas móveis horizontais e verticais (com ritmo de relógio).
   - Areias movediças onde afundas devagar se não saltares rápido.
4. **Mundo 4 — Caverna de Cristal & Baixa Gravidade:**
   - Chão de gelo escorregadio (momentum real!).
   - Estalactites que tremem e caem quando passas por baixo.
   - Zonas de **Baixa Gravidade** (bolhas espaciais azuis) onde saltas 2x mais alto e o chapéu orbita em câmara lenta.
5. **Mundo 5 — Fortaleza do Rei Sombra (Nível Vertical + Boss Final):**
   - Subida vertical com **lava brilhante a subir** devagar por baixo!
   - **Boss Final (3 fases):** O *Rei Sombra* atira bombas de energia; tens de usar o LumiCap para **devolver as bombas** e fazer Cap Bounce para lhe acertar na coroa (cada fase fica mais rápida e abre buracos no chão).

---

## 4. Mecânicas Extra Divertidas & Rejogabilidade
- **Captura com o Chapéu (estilo Mario Odyssey):** acertar com o LumiCap num *Puffling Voador* permite controlá-lo durante 5 segundos para atravessar abismos impossíveis a pé!
- **Loja de Chapéus (com as moedas apanhadas):**
  - Chapéu de Pirata, Capacete de Astronauta, Coroa Dourada, Chapéu Ninja (lança mais rápido), Rasto de Arco-Íris.
- **Recordes Locais (`localStorage`):** melhor tempo e % de Luas por Mundo e por Dificuldade, para pai e filho competirem!