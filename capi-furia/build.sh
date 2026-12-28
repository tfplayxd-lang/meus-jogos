#!/usr/bin/env bash
# Junta os arquivos de src/ em um unico index.html
cd "$(dirname "$0")/src" || exit 1
{ cat <<'X'
<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>Capi Fúria</title>
<meta name="claude:search" content="Jogo de ação 2D em pixel art para celular na horizontal, do gênero run and gun de fliperama. O jogador controla Capi, uma capivara com óculos amarelos, contra eletrodomésticos rebeldes em cinco fases com chefes, seis armas, trator blindado, ajudantes e melhorias. Também funciona com teclado. Outros nomes: jogo de tiro e plataforma, run & gun, jogo da capivara.">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#140a1e;touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#s{position:absolute;left:0;top:0;transform-origin:0 0;display:flex;align-items:center;justify-content:center}canvas{image-rendering:pixelated;touch-action:none;display:block;flex:none}</style></head>
<body><div id="s"><canvas id="c" width="426" height="240" aria-label="Capi Fúria, jogo de ação"></canvas></div>
<script>
(()=>{'use strict';
X
cat 1core.js 2sprites.js 3world.js 4game.js 5ui.js; echo '})();'; echo '</script></body></html>'; } > ../index.html
