# Brazukas, Capi Fúria, Treta Mortal e Costa Caju

Quatro jogos para celular na horizontal, que também funcionam no computador. São feitos em HTML e JavaScript, sem bibliotecas externas.

| Jogo | O que é | Pasta |
|---|---|---|
| Brazukas (antes Vida de Corre) | Mundo aberto 3D visto de cima, com cinco ilhas ligadas por pontes | `vida-de-corre/` |
| Capi Fúria | Run and gun em pixel art, com 5 fases e 5 chefes | `capi-furia/` |
| Treta Mortal | Luta em 3D no estilo Mortal Kombat, com 4 lutadores, 6 arenas e fatalities | `treta-mortal/` |
| Costa Caju | Mundo aberto em pixel 3D visto de cima, numa ilha de 3 km, com 10 missões | `costa-caju/` |

## Jogar

Abra o `index.html` da pasta do jogo no navegador. O Brazukas, o Treta Mortal e o Costa Caju precisam de WebGL2.

Para jogar por um link, ative o GitHub Pages em **Settings > Pages**, com a branch `main` e a pasta `/ (root)`.

## Alterar o código

O código fica em `src/`. O `index.html` do Brazukas e do Capi Fúria é gerado, então edite os arquivos de `src/` e rode:

```bash
bash vida-de-corre/build.sh
bash capi-furia/build.sh
```

### Treta Mortal

Não tem etapa de montagem: edite os arquivos de `treta-mortal/` e recarregue a página.

- `index.html`: telas, placar e botões
- `assets.js`: artes dos lutadores e das arenas, embutidas em WebP
- `engine.js`: gráficos em WebGL2, luz, efeitos e expressões do rosto
- `body.js`: medidas do corpo e punhos em 3D
- `rig.js`: esqueleto, corpo e tecido dos lutadores
- `content.js`: poses, golpes, personagens, objetos e arenas
- `game.js`: regras da luta, poderes, fúria, fatalities e adversário
- `render.js`: desenho da cena e dos efeitos
- `audio.js`: sons
- `main.js`: câmera, controles e menus

### Brazukas

- `0core.js`: matemática e construtor de malhas
- `1gl.js`: gráficos, sombras e texturas
- `2city.js`: mapa, ruas e prédios
- `2load.js`: carregamento dos quarteirões
- `3life.js`: carros, pedestres, trânsito e polícia
- `3viva.js`: gangues, socorro, incêndios, crimes e lazer
- `4game.js`: jogador, missões e lojas
- `4rua.js`: balística, reação das pessoas, busca da polícia, trânsito, lugares cheios, motos, facções e presídio
- `4ilha.js`: trem, poeira, barro, chuva no chão, travessia de pedestres e eventos
- `4guerra.js`: tanque, explosões, portas, assalto, lojas novas e base militar
- `4soco.js`: luta corpo a corpo, com golpes, guarda e combos
- `4ia.js`: rede neural e pistas de treino dos NPCs
- `4treino.js`: tela de treino, editor de pistas e uso do cérebro na cidade
- `4vivo.js`: acontecimentos, conversas, incêndio em prédio, barcos, cachorros, motoclube e Banco Central
- `4missao.js`: capítulo 2, missões paralelas, empregos e oficina
- `4pista.js`: motos, direção, suspensão, buracos, lombadas e capotamento
- `4morte.js`: quedas, pessoas em volta do ferido, micha e mira
- `4cel.js`: celular com aplicativos, ZAP, banco, câmera e códigos
- `4procura.js`: áreas do procurado, descrição do suspeito, alarme e animação da micha
- `4gente.js`: jeito de andar, personalidade, tombo, memória, fama, ultrapassagem, pipa, praça e muamba
- `4novo.js`: helicóptero, paraquedas, hospital, Nanda, conquistas, habilidades e empregos novos
- `4cidade.js`: gerente de eventos do mapa, horários, dias da semana, clima, painel e calor de explosão
- `4morador.js`: 48 moradores com casa, trabalho, rotina, família e confiança salva
- `4sinal.js`: seta e rota de GPS, farol do helicóptero
- `4cadeia.js`: atividades, brigas e rebelião no presídio
- `4ensina.js`: aulas para os NPCs (mostrar como faz, certo ou errado, regras e prova)
- `4guardas.js`: guardas que separam brigas e aumentam a pena
- `4luta.js`: rolamento, esquiva, trava de mira, indicador por arma e peças do carro que caem
- `4motogangue.js`: gangues de moto, pontos de encontro, rachas e comboio da quadrilha
- `4loja.js`: lojas com interior, vendedores, clientes, assalto, concessionária e garagem
- `4rotina.js`: cenas do dia a dia, cada uma na sua hora
- `4estrada.js`: rodovias com curva, carretas, trator, gente da roça, freada e corpo no capô
- `4agua.js`: piscina, lagoa e mar em que dá para entrar, nadar e sair
- `1edt.js` e `4mapa.js`: editor de mapa (galeria, mover, girar, copiar, apagar, trocar quarteirão e ruas); as mudanças ficam em `brazukasmapa` no navegador. Os objetos originais são achados pela posição, então mudar a ordem do sorteio em `2city.js` solta as edições
- `4lazer.js`: passeios e missões novas dos moradores
- `4servico.js`: serviços públicos, reformas, paciência dos NPCs e gatos
- `4regiao.js`: condomínio fechado (portaria, cancela, guardas), toboágua, jacarés, noite fria com neblina, Natal (1/12 a 6/1), moradores de rua, cenas de favela, motos e carros de luxo no trânsito
- `4rotas.js`: rotinas longas (moradores, ambulância até o hospital, preso até a delegacia e o presídio, motoristas, entregadores)
- `4poste.js`: postes que caem com a fiação e as equipes que consertam
- `4chama.js`: ligações 190, 192 e 193 e o carro de aplicativo que vem dirigindo
- `4bici.js`: bicicleta de verdade
- `4bola.js`: futebol com bola, goleiro e trave (campo, presídio e praia)
- `4ocorre.js`: incêndios, raios, reportagem ao vivo, isolamento e perícia
- `4ceu.js`: asa-delta, avião com faixa e balão
- `4forte.js`: carro-forte e comboio do Exército
- `4estoque.js`: estoque das lojas e cofre de girar
- `4arsenal.js`: guardar armas em casa e no porta-malas, registro e apreensão
- `4zoo.js`: zoológico e área industrial
- `4tuna.js`: oficina de tunagem (pintura, LED, aerofólio, rodas, motor, som) e venda de carros
- `4racha.js`: rachas de rua com aposta, largada em estilo de cinema, operação da polícia e a história dos rachas
- `4rango.js`: aplicativo de entregas, com mochila e capacete vermelhos
- `4bairro.js`: vida de bairro (carro de som, gás, feira, sinuca, truco, festa, vans, rodoviária), engarrafamentos e agentes de trânsito
- `4rumo.js`: a cidade percebe o caminho do jogador e puxa a história para esse lado
- `4molha.js`: chuva em perspectiva, respingos, água levantada pelos pneus e lixo levado pelo vento
- `4lixo.js`: sacos, caixas e lixeiras com física; o saco estoura e espalha lixo pequeno
- `4trafego.js`: motoristas que desviam dando seta, reação à batida, briga de trânsito e obra na pista
- `4multa.js`: apressados na contramão, viatura atrás, multa ou fuga, e o jogador atropelado tratado como vítima
- `4lei.js`: polícia conforme a gravidade, abordagem por infração de trânsito, motos da ronda e reação à arma na mão
- `4fogo.js`: labaredas, explosão, fumaça, e pessoas e motoristas que fogem do fogo
- `4pede.js`: pedido de comida pelo Rango Já, com entregador que vem até você
- `4quintal.js`: vida nas casas (churrasco, varal, tanque, varrer, lavar o carro, gente entrando e saindo) e moradores das barracas
- `4clima.js`: relâmpago e trovão, lava rápido e casas compradas em quarteirões que mudaram. Rios, pontes, placas e quarteirões novos ficam em `2city.js`.
- `4aero.js`: Aeroporto Alvorada (aviões que pousam e decolam, viagem entre cidades), lugares abandonados com relíquias e moradores que chegam de carro na garagem. As cinco ilhas novas, os túneis e os bairros com cara própria (`N10`) ficam em `2city.js`.
- `4pedag.js`: 15 pedágios com cancela que quebra e alarme, Polícia Rodoviária com camburão, radar no poste e radar na mão de policial escondido, venda na beira da estrada.
- `4fest.js`: praia cheia e vôlei, Boulevard Fantasia (18 atrações), fantasiados, Gambá Noturno e a lista de segredos.
- `4pulo.js`: pular, subir em carro, e dar a volta no carro para entrar pela porta.
- `4cerco.js`: cerco policial com escudo, rendição, jacaré de espinhos e plantão de TV.
- `4crime.js`: assaltos a pé, de moto e de carro, e sequestro com quatro finais.
- `4chao.js`: mato que amassa com rastro de pneu, placas que caem e esbarrão entre pessoas.
- `4coleta.js`: caminhão de lixo com garis, morador levando a sacola e técnico de internet puxando cabo.
- `4monstro.js`: Arena do Barro, carros monstro, prova do jogador e apresentação em cidade do interior.
- `4achado.js`: descobertas (INVESTIGAR) nas 77 cenas de quarteirão. As cenas ficam no fim do `2city.js` (`VN9`, `VNL`) e são escolhidas em `cenas9()`; a forma própria de cada casa fica em `casaF9()`.
- `4cena.js`: cenas que se revezam no hospital (13), delegacia, oficina e lojas. O prédio do hospital está em `hospital9()` no `2city.js`.
- `4evento.js`: grandes acontecimentos, um de cada vez (prédio em chamas, cruzeiro, baleia, chuvas estranhas, meteoro, boiada, galinhas, maratona).
- `4marco.js`: os marcos dos bairros (28 construções únicas): gente, movimento e o que fazer em cada uma. A forma delas está em `marco9()` no `2city.js`.
- `4barco.js`: barcos com piloto, batida, casco que afunda e que só andam na água; pescadores e boias nas piscinas.
- `4cela.js`: rotina do preso (cela, banho de sol, serviço, sirene), portão, camburão e portas das celas. O prédio do presídio está em `presidio9()` no `2city.js`.
- `4caos.js`: mangueira de bombeiro, incêndio que se espalha, manifestações com placas, pichadores e pichações, máquinas no campo e varandas com gente.
- `4tempo.js`: trovão distante, gente que corre da chuva, guarda-chuva que abre e fecha e quem espera na porta.
- `4fluxo.js`: movimento de carros e pessoas por lugar e hora, regras de cruzamento, grupos na calçada, memória de perigo
- `4mente.js`: inteligência das pessoas: mapa de custo do chão, caminho planejado (A*), desvio, olhar antes de atravessar, bancos e cadeiras, papéis, fuga com abrigo, ronda e cerco da polícia
- `5luz.js`: imagem final: sombra de contato, brilho das luzes, nitidez e cor; níveis alto, médio e baixo (`SV.gf`)
- `5mapa.js`: tela do mapa e minimapa
- `3mapad.js`: pintura do mapa e planta dos prédios; gerado por `ferramentas/mapa1.js` (rodar em 4 partes: 0 30, 30 52, 52 82, 82 128) e depois `ferramentas/mapa2.py`
- `4abre.js`: tela de entrada com a cidade vista de cima em várias cenas
- `4som.js`: todos os sons do jogo, criados por síntese (armas, sirenes, motores, chuva, passos, ambiente, instrumentos do rádio), com distância, lado e eco
- `3dados.js` e `3corpo.js`: corpo realista das pessoas (malha com ossos, roupas em peças, pele e animações de captura de movimento). `3dados.js` é gerado; corpo base MakeHuman (CC0) e movimentos do CMU mocap (uso livre)
- `4casa.js`: casas para comprar, interiores por padrão, geladeira e móveis
- `4vida.js`: táxi, ambulância e as três vidas (honesta, crime e polícia)
- `4policia.js`: ligar para o 190, blitz com revista e geral na rua
- `4cerca.js`: cercas que quebram, portões e caminho pelos obstáculos
- `5ui.js`: tela, mapa e controles

### Capi Fúria

- `1core.js`: tela, fonte e som
- `2sprites.js`: desenhos dos personagens
- `3world.js`: cenários e fases
- `4game.js`: jogabilidade, inimigos e chefes
- `5ui.js`: telas e controles

### Costa Caju

Não tem etapa de montagem: edite os arquivos de `costa-caju/` e recarregue a página. A ordem dos scripts no `index.html` importa, porque os últimos estendem os primeiros.

- `engine.js`: gráficos em WebGL2, materiais, luz e brilho
- `world1.js`, `world2.js`, `world3.js`: terreno, ruas, prédios, objetos e praia
- `wild.js`, `mundo.js`: lugares secretos, descobertas e asa-delta
- `models.js`, `gente.js`: veículos, personagens, roupas e rostos
- `sim.js`: física, trânsito e pedestres
- `game.js`: câmera, controles e painel
- `combat.js`, `police.js`, `crime.js`: luta, armas, polícia e crimes
- `life.js`, `rua.js`, `brain.js`: vida na cidade, animais, luz da noite e comportamento das pessoas
- `praia.js`: ondas, surfistas e gente da praia
- `inside.js`, `plantas.js`, `casas.js`: interiores, estilos de casa e jogos dentro de casa
- `golpes.js`: derrubar da moto e polícia que arranca do carro
- `eventos.js`, `historia.js`, `missoes.js`: eventos raros, cenas e missões
- `celular.js`, `reacao.js`, `explosao.js`, `solido.js`: celular com aplicativos, reação dos moradores, explosões e colisões
- `obras.js`, `dia.js`, `tuning.js`, `lar.js`: obras na rua, cenas do cotidiano, carros tunados e casa própria
- `esgoto.js`, `pesca.js`: esgoto com o covil do jacaré e pescaria
- `misterio.js`, `enigma.js`: casos, enigmas, detetive e marcadores no mapa
- `trabalho.js`: motorista, entregador, oficina, caixa e cozinha
- `fala.js`, `som.js`: balões de conversa e todos os sons, feitos em código

## Progresso salvo

O progresso fica no navegador de cada aparelho.
