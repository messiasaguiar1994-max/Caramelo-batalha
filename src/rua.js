import * as THREE from 'three';

// A calçada do Caramelo: muro da casa do Diego com portão de ferro, poste de luz, lixeira,
// tigela de água, meio-fio e asfalto. Tudo leve: poucas peças e texturas desenhadas no canvas.
// (frente da cena = +z, onde fica a câmera; o muro fica no fundo, em z = -1.35)

function tex(w, h, desenha, rep) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  desenha(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const ruido = (g, w, h, n, a, cor = '0,0,0') => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${cor},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); } };

export function montaRua(scene) {
  const grupo = new THREE.Group(); scene.add(grupo);
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, ...o });
  const caixa = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); grupo.add(m); return m; };

  // ---- céu do fim de tarde/noite e casinhas lá longe
  const ceu = tex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b1840'); gr.addColorStop(.55, '#5b3a6b'); gr.addColorStop(.85, '#e48a5a'); gr.addColorStop(1, '#f2b46b');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${.3 + Math.random() * .6})`; g.fillRect(Math.random() * w, Math.random() * h * .4, 1.5, 1.5); }
    // silhueta das casas e uma caixa d'água
    g.fillStyle = '#2a2036';
    let x = 0; while (x < w) { const cw = 40 + Math.random() * 70, ch = 50 + Math.random() * 70; g.fillRect(x, h - ch, cw, ch); if (Math.random() < .5) { g.beginPath(); g.moveTo(x - 4, h - ch); g.lineTo(x + cw / 2, h - ch - 25); g.lineTo(x + cw + 4, h - ch); g.fill(); }
      g.fillStyle = 'rgba(255,214,140,.85)'; for (let k = 0; k < 3; k++) if (Math.random() < .55) g.fillRect(x + 8 + Math.random() * (cw - 20), h - ch + 12 + Math.random() * (ch - 30), 8, 10); g.fillStyle = '#2a2036'; x += cw + 4; }
    g.fillRect(w * .72, h - 175, 34, 30); g.fillRect(w * .72 + 14, h - 145, 6, 50);
  });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: ceu, depthWrite: false }));
  fundo.position.set(0, 3.2, -4.5); grupo.add(fundo);

  // ---- muro da casa (reboco pintado de amarelo-ovo, meio gasto, com faixa de sujeira embaixo)
  const reboco = tex(512, 256, (g, w, h) => {
    g.fillStyle = '#e8c35a'; g.fillRect(0, 0, w, h); ruido(g, w, h, 5000, .08); ruido(g, w, h, 1500, .1, '255,255,255');
    const gr = g.createLinearGradient(0, h * .72, 0, h); gr.addColorStop(0, 'rgba(90,60,30,0)'); gr.addColorStop(1, 'rgba(90,60,30,.45)'); g.fillStyle = gr; g.fillRect(0, h * .7, w, h * .3);
    g.strokeStyle = 'rgba(80,60,30,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * .62, h * .1); g.lineTo(w * .66, h * .3); g.lineTo(w * .64, h * .45); g.stroke(); // rachadura
  }, [2, 1]);
  const matMuro = M({ map: reboco });
  // muro dos dois lados do portão (o portão fica um pouco à esquerda)
  const H = 2.3, Z = -1.35;
  caixa(2.0, H, .2, matMuro, -2.75, H / 2, Z);
  caixa(3.9, H, .2, matMuro, 1.7, H / 2, Z);
  caixa(1.5, .35, .2, matMuro, -1.0, H - .175, Z); // em cima do portão
  const matTopo = M({ color: 0xb59a52 });
  caixa(7.6, .08, .3, matTopo, .1, H + .04, Z); // capa do muro
  // placa engraçada
  const placa = tex(256, 128, (g, w, h) => {
    g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c0392b'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#c0392b'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('CUIDADO', w / 2, 52);
    g.fillStyle = '#222'; g.font = 'bold 24px Arial'; g.fillText('CÃO MALANDRO', w / 2, 92); g.font = '16px Arial'; g.fillText('(mas carente)', w / 2, 114);
  });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.52, .26), M({ map: placa, roughness: .6 })); pl.position.set(.45, 1.35, Z + .105); grupo.add(pl);
  // número da casa
  const num = tex(128, 128, (g, w, h) => { g.fillStyle = '#1f4e8c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 70px Arial'; g.textAlign = 'center'; g.fillText('171', w / 2, 88); });
  const nu = new THREE.Mesh(new THREE.PlaneGeometry(.2, .2), M({ map: num, roughness: .5 })); nu.position.set(-.05, 1.62, Z + .105); grupo.add(nu);

  // ---- portão de ferro (grade verde) com a casa atrás, meio escura
  const pg = new THREE.Group(); pg.position.set(-1.0, 0, Z); grupo.add(pg);
  const matFerro = M({ color: 0x1f5a3a, roughness: .55, metalness: .4 });
  const largP = 1.5, altP = H - .35;
  const barra = new THREE.BoxGeometry(.035, altP, .035);
  const barras = new THREE.InstancedMesh(barra, matFerro, 15);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 15; i++) { m4.makeTranslation(-largP / 2 + .05 + i * (largP - .1) / 14, altP / 2, 0); barras.setMatrixAt(i, m4); }
  pg.add(barras);
  for (const y of [.12, altP * .55, altP - .04]) { const t = new THREE.Mesh(new THREE.BoxGeometry(largP, .05, .05), matFerro); t.position.y = y; pg.add(t); }
  // quintal atrás do portão: chão e parede da casa com janela acesa
  const quintal = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), M({ color: 0x6b6b66 })); quintal.rotation.x = -Math.PI / 2; quintal.position.set(-1.0, .005, Z - .8); grupo.add(quintal);
  const casa = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#9fb7a6'; g.fillRect(0, 0, w, h); ruido(g, w, h, 2000, .1);
    g.fillStyle = '#ffd88a'; g.fillRect(70, 50, 110, 80); g.fillStyle = '#5a4030'; g.fillRect(70, 88, 110, 5); g.fillRect(122, 50, 5, 80);
    g.fillStyle = '#7a5236'; g.fillRect(20, 120, 50, 136); g.fillStyle = '#e0b05a'; g.beginPath(); g.arc(60, 190, 4, 0, 7); g.fill();
  });
  const pc = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.9), new THREE.MeshBasicMaterial({ map: casa, color: 0xb0b0b0 })); pc.position.set(-1.0, .95, Z - 1.5); grupo.add(pc);
  // casinha do cachorro no quintal (dá pra ver pela grade)
  const casinha = new THREE.Group(); casinha.position.set(-1.25, 0, Z - .75); grupo.add(casinha);
  const matCasinha = M({ color: 0xb5452f });
  const cb = new THREE.Mesh(new THREE.BoxGeometry(.6, .45, .55), matCasinha); cb.position.y = .225; casinha.add(cb);
  const telhado = new THREE.Mesh(new THREE.CylinderGeometry(.01, .46, .3, 4, 1), M({ color: 0x3b3b3b })); telhado.rotation.y = Math.PI / 4; telhado.position.y = .6; telhado.scale.z = .85; casinha.add(telhado);
  const porta = new THREE.Mesh(new THREE.PlaneGeometry(.24, .28), new THREE.MeshBasicMaterial({ color: 0x140c08 })); porta.position.set(0, .15, .28); casinha.add(porta);

  // ---- calçada de ladrilho (o famoso "mapa do Brasil" em cinza e vermelho, simplificado)
  const lad = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#9c5a4a'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.beginPath(); g.ellipse(64 + i * 128, 64 + j * 128, 34, 22, (i + j) % 2 ? .6 : -.6, 0, 7); g.fill(); }
    ruido(g, w, h, 3000, .12); ruido(g, w, h, 800, .12, '255,255,255');
    g.strokeStyle = 'rgba(60,55,50,.55)'; g.lineWidth = 3; for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, k * 128); g.lineTo(w, k * 128); g.stroke(); }
  }, [16, 5.2]);
  const calcada = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.6), M({ map: lad }));
  calcada.rotation.x = -Math.PI / 2; calcada.position.set(0, 0, Z + 1.3 + .1); grupo.add(calcada);
  const CURB = Z + 2.6 + .1; // meio-fio
  const meio = caixa(8, .14, .14, M({ color: 0xd8d4cc }), 0, -.07, CURB);
  // asfalto (a rua) um pouco abaixo da calçada, com faixa amarela
  const asf = tex(256, 256, (g, w, h) => { g.fillStyle = '#35353a'; g.fillRect(0, 0, w, h); ruido(g, w, h, 6000, .25); ruido(g, w, h, 1500, .08, '255,255,255'); }, [6, 3]);
  const rua = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), M({ map: asf })); rua.rotation.x = -Math.PI / 2; rua.position.set(0, -.14, CURB + 2.5); grupo.add(rua);
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(10, .08), M({ color: 0xe6c229, roughness: .7 })); faixa.rotation.x = -Math.PI / 2; faixa.position.set(0, -.135, CURB + 2.2); grupo.add(faixa);

  // ---- poste de concreto com a luminária
  const poste = new THREE.Group(); poste.position.set(.8, 0, Z + 1.55); grupo.add(poste);
  const matConc = M({ color: 0x9a978f });
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 5.2, 8), matConc); haste.position.y = 2.6; poste.add(haste);
  const braco = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .9, 6), M({ color: 0x555555, metalness: .5 })); braco.rotation.z = Math.PI / 2.4; braco.position.set(-.35, 4.65, 0); poste.add(braco);
  const lumin = new THREE.Mesh(new THREE.BoxGeometry(.32, .08, .16), M({ color: 0x333333 })); lumin.position.set(-.78, 4.82, 0); poste.add(lumin);
  const lampada = new THREE.Mesh(new THREE.BoxGeometry(.26, .03, .12), new THREE.MeshBasicMaterial({ color: 0xffe3a6 })); lampada.position.set(-.78, 4.765, 0); poste.add(lampada);
  // cartaz colado no poste
  const cartaz = tex(128, 160, (g, w, h) => { g.fillStyle = '#fff6b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('PERDEU-SE', w / 2, 30); g.font = '14px Arial'; g.fillText('um chinelo', w / 2, 60); g.fillText('(lado esquerdo)', w / 2, 80); g.font = 'bold 13px Arial'; g.fillText('ACEITO', w / 2, 115); g.fillText('INFORMAÇÕES', w / 2, 132); });
  const ct = new THREE.Mesh(new THREE.PlaneGeometry(.2, .25), M({ map: cartaz, roughness: .8 })); ct.position.set(0, 1.3, .102); poste.add(ct);
  // luz do poste (quente) + clarão no chão
  const luzPoste = new THREE.PointLight(0xffc77a, 3.2, 7, 1.4); luzPoste.position.set(.4, 3.4, Z + 1.6); grupo.add(luzPoste);
  const clarao = new THREE.Mesh(new THREE.CircleGeometry(1.6, 28), new THREE.MeshBasicMaterial({ color: 0xffc77a, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false }));
  clarao.rotation.x = -Math.PI / 2; clarao.position.set(.15, .004, Z + 1.3); grupo.add(clarao);

  // ---- lixeira verde (do lado esquerdo, perto do meio-fio) e um saco de lixo
  const lix = new THREE.Group(); lix.position.set(-.88, 0, Z + .55); grupo.add(lix);
  const matLix = M({ color: 0x2f7d3a, roughness: .6 });
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(.2, .17, .62, 14), matLix); corpo.position.y = .31; lix.add(corpo);
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .05, 14), M({ color: 0x24622c })); tampa.position.y = .64; tampa.rotation.z = .12; lix.add(tampa);
  const saco = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), M({ color: 0x15151a, roughness: .35 })); saco.scale.set(1, .8, 1); saco.position.set(-.3, .15, .25); lix.add(saco);

  // ---- tigela de água do Caramelo e um osso
  const tig = new THREE.Group(); tig.position.set(.45, 0, Z + .38); grupo.add(tig);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .08, 16, 1, true), M({ color: 0xd63b3b, roughness: .4, side: THREE.DoubleSide })); bowl.position.y = .04; tig.add(bowl);
  const agua = new THREE.Mesh(new THREE.CircleGeometry(.145, 16), M({ color: 0x5aa9d6, roughness: .1 })); agua.rotation.x = -Math.PI / 2; agua.position.y = .065; tig.add(agua);
  const osso = new THREE.Group(); osso.position.set(-.45, .03, Z + 1.95); osso.rotation.y = .7; grupo.add(osso);
  const matOsso = M({ color: 0xf2ead8 });
  const ob = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .22, 8), matOsso); ob.rotation.z = Math.PI / 2; osso.add(ob);
  for (const sx of [-.11, .11]) for (const sz of [-.025, .025]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), matOsso); b.position.set(sx, 0, sz); osso.add(b); }
  // um matinho saindo da rachadura do muro
  const matMato = M({ color: 0x4f8a3a });
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.03, .18 + Math.random() * .1, 4), matMato); f.position.set(1.25 + Math.random() * .3, .08, Z + .14); f.rotation.z = (Math.random() - .5) * .8; grupo.add(f); }

  // ---- o gato da vizinha (Frajola) que às vezes aparece em cima do muro e balança o rabo
  const gato = new THREE.Group(); gato.position.set(1.6, H + .08, Z); grupo.add(gato);
  const matGato = M({ color: 0x141418, roughness: .7 });
  const gc = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), matGato); gc.scale.set(1.4, .9, .9); gc.position.y = .12; gato.add(gc);
  const gcab = new THREE.Mesh(new THREE.SphereGeometry(.085, 10, 8), matGato); gcab.position.set(-.17, .24, .02); gato.add(gcab);
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.ConeGeometry(.03, .07, 4), matGato); o.position.set(-.17 + s * .045, .33, .02); gato.add(o);
    const olho = new THREE.Mesh(new THREE.SphereGeometry(.014, 6, 4), new THREE.MeshBasicMaterial({ color: 0xc8f04a })); olho.position.set(-.2 + s * .032, .25, .09); gato.add(olho); }
  const rabo = new THREE.Group(); rabo.position.set(.17, .12, 0); gato.add(rabo);
  const rb = new THREE.Mesh(new THREE.CylinderGeometry(.018, .012, .3, 6), matGato); rb.position.y = -.15; rabo.add(rb);
  const g0 = { x: 2.2, y: gato.position.y }; let gatoEstado = 0, gatoT = 0, gatoProx = 25;
  gato.position.x = g0.x; gato.visible = false;

  return {
    grupo, tigela: tig.position.clone(), luzPoste,
    limites: { xMin: -.72, xMax: .7, zMin: Z + .55, zMax: CURB - .45 },
    atualiza(dt, t, batalha) {
      // a lâmpada do poste pisca de leve (lâmpada velha, a prefeitura nunca troca)
      const pisca = Math.random() < .004 ? .35 : 1;
      luzPoste.intensity = 3.2 * pisca * (1 + Math.sin(t * 7.3) * .015);
      lampada.material.color.setScalar(pisca < 1 ? .6 : 1).multiply(new THREE.Color(0xffe3a6));
      // o gato: chega andando pelo muro, senta um pouco balançando o rabo e vai embora
      gatoT += dt;
      if (gatoEstado === 0 && gatoT > gatoProx) { gatoEstado = 1; gatoT = 0; gato.visible = true; }
      if (gatoEstado === 1) { gato.position.x = g0.x - Math.min(1, gatoT / 4) * 1.1; gato.position.y = g0.y + Math.abs(Math.sin(gatoT * 6)) * .015; if (gatoT > 4) { gatoEstado = 2; gatoT = 0; } }
      if (gatoEstado === 2) { rabo.rotation.z = Math.sin(t * 2.2) * .5; rabo.rotation.x = Math.sin(t * 1.3) * .3; if (gatoT > 12) { gatoEstado = 3; gatoT = 0; gato.rotation.y = Math.PI; } }
      if (gatoEstado === 3) { gato.position.x = g0.x - 1.1 + Math.min(1, gatoT / 4) * 1.1; if (gatoT > 4) { gatoEstado = 0; gatoT = 0; gato.visible = false; gato.rotation.y = 0; gatoProx = 40 + Math.random() * 50; } }
    },
  };
}
