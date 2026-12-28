import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import data from '../public/words.json';

const PAPER = '#f6efe2', INK = '#2b2520', ACCENT = '#d4361b', NIGHT = '#1d2a44';
const lineStart = (i: number) => data.words.find(w => w.line === i)!.s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// paper cut-out card: white margin, drawn on a canvas
function card(w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) {
  const s = 4, cv = document.createElement('canvas'); cv.width = w * s; cv.height = h * s;
  const c = cv.getContext('2d')!; c.scale(s, s);
  draw(c, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const rr = (c, x, y, w, h, r) => {c.beginPath(); c.roundRect(x, y, w, h, r);};

function scrap(word: string) {
  const w = Math.max(90, word.length * 26 + 40);
  return {w, tex: card(w, 70, (c, W, H) => {
    c.fillStyle = '#fff'; rr(c, 2, 2, W - 4, H - 4, 10); c.fill();
    c.fillStyle = PAPER; rr(c, 8, 8, W - 16, H - 16, 7); c.fill();
    c.fillStyle = INK; c.font = '700 34px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(word, W / 2, H / 2 + 2);
  })};
}

const person = () => card(220, 420, (c) => {
  c.fillStyle = '#fff'; c.beginPath(); c.arc(110, 95, 78, 0, 7); c.fill(); rr(c, 22, 150, 176, 268, 60); c.fill();
  c.fillStyle = '#c98b5e'; c.beginPath(); c.arc(110, 95, 66, 0, 7); c.fill();
  c.fillStyle = '#3f5d8a'; rr(c, 34, 162, 152, 250, 52); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(88, 92, 7, 0, 7); c.arc(132, 92, 7, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(110, 112, 18, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = '#2b2b33'; c.beginPath(); c.arc(110, 60, 64, Math.PI, 0); c.fill();
  c.fillStyle = '#111'; rr(c, 120, 200, 46, 80, 8); c.fill(); c.fillStyle = '#9fd3ff'; rr(c, 125, 206, 36, 66, 5); c.fill();
});

const LETTER = ['Bonsoir Madame Martin,', '', 'le loyer partira vendredi,', 'pas demain. Pardon pour', 'le retard, je m\'en occupe.', '', 'Samir'];
function drawLetter(c: CanvasRenderingContext2D, W: number, H: number, shown: number) {
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#fff'; rr(c, 2, 2, W - 4, H - 4, 16); c.fill();
  c.fillStyle = PAPER; rr(c, 12, 12, W - 24, H - 24, 10); c.fill();
  c.fillStyle = INK; c.font = '500 30px Georgia, serif'; c.textBaseline = 'top';
  let n = shown; LETTER.forEach((l, i) => { const k = Math.max(0, Math.min(l.length, n)); n -= l.length; c.fillText(l.slice(0, k), 44, 40 + i * 46); });
}
function useLetter(shown: number) {
  const ref = useMemo(() => {
    const s = 4, cv = document.createElement('canvas'); cv.width = 520 * s; cv.height = 400 * s;
    const ctx = cv.getContext('2d')!; ctx.scale(s, s);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return {ctx, tex};
  }, []);
  drawLetter(ref.ctx, 520, 400, shown); ref.tex.needsUpdate = true;
  return ref.tex;
}

const SCRAPS = ['euh…', 'le loyer', 'demain', 'non', 'vendredi', 'désolé'];
const scrapStart = (k: number) => { const ws = data.words.filter(w => w.line === 1); return ws[Math.min(ws.length - 1, [1, 3, 4, 5, 6, 7][k])].s; };

const Scene: React.FC<{t: number}> = ({t}) => {
  const people = useMemo(person, []);
  const scraps = useMemo(() => SCRAPS.map(scrap), []);
  const L2 = lineStart(2), L3 = lineStart(3), L4 = lineStart(4), L5 = lineStart(5);
  const shown = Math.floor(interpolate(t, [L2 + 0.9, L3 + 1.6], [0, LETTER.join('').length], clamp));
  const letterTex = useLetter(shown);
  const idle = Math.sin(t * 2.2) * 0.04;
  const gather = interpolate(t, [L2, L2 + 1.0], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const letterIn = interpolate(t, [L2 + 0.6, L2 + 1.3], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 6, 5]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} /><meshStandardMaterial color={'#e9dcc4'} roughness={1} />
      </mesh>
      <mesh position={[0, 2, -3]} receiveShadow><planeGeometry args={[30, 12]} /><meshStandardMaterial color={NIGHT} roughness={1} /></mesh>
      {[...Array(7)].map((_, i) => (
        <mesh key={i} position={[-4.5 + i * 1.5, 3.2 + (i % 2) * 0.3, -2.9]}>
          <circleGeometry args={[0.05 + (i % 3) * 0.02, 16]} /><meshBasicMaterial color={'#ffe9a8'} />
        </mesh>))}
      <mesh position={[-1.3, -0.15 + idle, 0]} rotation={[0, 0, idle * 0.5]} castShadow>
        <planeGeometry args={[2.2 * 0.9, 4.2 * 0.9]} /><meshStandardMaterial map={people} emissive={'#fff'} emissiveMap={people} emissiveIntensity={0.25} transparent alphaTest={0.5} side={THREE.DoubleSide} />
      </mesh>
      {scraps.map((s, k) => {
        const st = scrapStart(k);
        const pop = spring({frame: (t - st) * 30, fps: 30, config: {damping: 9}});
        const seed = k * 1.7;
        const mx = 0.9 + Math.cos(seed * 2.1) * 1.3, my = 1.4 + Math.sin(seed * 1.3) * 1.5;
        const jit = Math.sin(t * 5 + seed) * 0.08;
        const tx = 1.1, ty = 0.9 - 0.1 * k;
        const x = mx + (tx - mx) * gather, y = my + jit + (ty - my) * gather;
        const sc = pop * (1 - gather) ;
        return sc > 0.001 && (
          <mesh key={k} position={[x, y, 0.3 + k * 0.02]} rotation={[0, 0, (1 - gather) * Math.sin(seed) * 0.35]} scale={sc} castShadow>
            <planeGeometry args={[s.w / 100, 0.7]} /><meshStandardMaterial map={s.tex} emissive={'#fff'} emissiveMap={s.tex} emissiveIntensity={0.35} transparent alphaTest={0.5} />
          </mesh>);
      })}
      <mesh position={[1.15, 1.6 + Math.sin(t * 1.5) * 0.03, 0.5]} rotation={[0, (1 - letterIn) * 1.2, -0.03]} scale={Math.max(letterIn, 0.001)} visible={letterIn > 0.01} castShadow>
        <planeGeometry args={[5.2 * 0.6, 4.0 * 0.6]} /><meshStandardMaterial map={letterTex} emissive={'#fff'} emissiveMap={letterTex} emissiveIntensity={0.4} transparent alphaTest={0.5} />
      </mesh>
    </>
  );
};

const Caption: React.FC<{t: number}> = ({t}) => {
  // 2-3 words per caption, never across a sentence end
  const chunks = useMemo(() => {
    const out = []; let cur = [];
    data.words.forEach((w, i) => {
      cur.push(w); const nx = data.words[i + 1];
      const glue = /^(à|a|sa|son|de|du|des|le|la|les|un|une|avec|pas|tout|dans|doit|il|tu)$/i.test(w.w);
      if (!nx || nx.line !== w.line || /[.,!?…]$/.test(w.w) || (cur.length >= 2 && !glue) || cur.length >= 4) { out.push(cur); cur = []; }
    });
    return out;
  }, []);
  const c = chunks.find((ch, i) => t >= ch[0].s && t < (chunks[i + 1]?.[0].s ?? ch[ch.length - 1].e + 0.3));
  if (!c || t >= lineStart(5) - 0.1) return null;
  const age = (t - c[0].s) * 30, pop = interpolate(age, [0, 2, 5], [0.85, 1.06, 1], clamp);
  return <div style={{position: 'absolute', top: '71.5%', left: '4%', width: '80%', transform: `translateY(-50%) scale(${pop})`, textAlign: 'center',
    fontFamily: 'Arial Black, Arial, sans-serif', fontWeight: 900, fontSize: 62, color: '#fff', textTransform: 'uppercase',
    WebkitTextStroke: '3px #000', textShadow: '6px 6px 0 #000', lineHeight: 1.1}}>{c.map(w => w.w).join(' ')}</div>;
};

const EndCard: React.FC<{t: number}> = ({t}) => {
  const L5 = lineStart(5);
  const o = interpolate(t, [L5 - 0.15, L5 + 0.3], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const send = lineStart(4);
  const btn = interpolate(t, [send, send + 0.4, send + 0.8, send + 1.0], [0, 1, 1, 0.92], clamp);
  const pressed = t > send + 1.0 && t < L5;
  return <>
    {t > send && t < L5 && <div style={{position: 'absolute', top: '58%', left: '50%', transform: `translate(-50%,-50%) scale(${pressed ? 0.94 : btn})`,
      background: ACCENT, color: '#fff', fontFamily: 'Georgia, serif', fontSize: 54, padding: '22px 64px', borderRadius: 999, boxShadow: pressed ? '0 2px 0 #7a1d0c' : '0 10px 0 #7a1d0c'}}>Envoyer</div>}
    <AbsoluteFill style={{zIndex: 10, background: PAPER, opacity: o, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 30}}>
      <div style={{fontFamily: 'Georgia, serif', fontSize: 112, color: INK, letterSpacing: -2}}>VoiceKeeper</div>
      <div style={{fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 52, color: ACCENT}}>Dis-le mal. Il l'écrit comme toi.</div>
    </AbsoluteFill>
  </>;
};

export const Teaser: React.FC = () => {
  const f = useCurrentFrame(), {width, height} = useVideoConfig(), t = f / 30;
  return (
    <AbsoluteFill style={{background: NIGHT}}>
      {t < lineStart(5) + 0.3 && <ThreeCanvas width={width} height={height} shadows gl={{preserveDrawingBuffer: true, antialias: true}} camera={{position: [0, 1.4, 13.5], fov: 42}}>
        <Scene t={t} />
      </ThreeCanvas>}
      <EndCard t={t} />
      <Caption t={t} />
      <Audio src={staticFile('voice.wav')} />
    </AbsoluteFill>
  );
};
