# SkyCap Odyssey (v0.1)

Um jogo móvel de plataformas suave para crianças, inspirado no espírito de exploração e alegria de *Super Mario Odyssey*.

## Funcionalidades v0.1
- **Movimento suave e amigável** com controlos táteis otimizados para telemóvel:
  - D-Pad / botões esquerda-direita responsivos
  - Salto com *coyote time* e *jump buffer* (nunca falha o salto na beira da plataforma!)
  - **Lançar o Chapéu Mágico (LumiCap):** gira no ar, apanha moedas e Luas à distância, derrota inimigos fofos e serve de trampolim aéreo (*cap bounce*)!
- **Mundo 1 — Ilha das Nuvens Douradas:** cenário colorido em camadas parallax, plataformas flutuantes, molas elásticas, inimigos saltitantes amigáveis, moedas brilhantes e **5 Luas Mágicas** para colecionar.
- **Áudio interativo sintetizado:** efeitos sonoros suaves (salto, lançamento do chapéu, moedas, mola, Lua apanhada, vitória) e música ambiente alegre gerada via Web Audio API.
- **Build automático de `.apk`:** workflow incluído em `.github/workflows/android-apk.yml` usando Capacitor + Gradle no GitHub Actions.

## Como publicar no GitHub e gerar o `.apk`
```bash
cd ~/Projects/odyssey-kids
git init
git add .
git commit -m "feat: SkyCap Odyssey v0.1"
gh repo create skycap-odyssey --public --source=. --remote=origin --push
```
Após o `push`, abre a aba **Actions** do repositório no GitHub e descarrega o artefacto **`SkyCap-Odyssey-v0.1-apk`**.
