import './style.css';
import {loadScene, readModel} from './modelBoot.js';
import { DigitalTwinEngine } from './data/simulation.js';
import { DigitalTwinScene } from './scene/DigitalTwinScene.js';
import { ExplodedInspectorScene } from './scene/ExplodedInspectorScene.js';
import { HudController } from './ui/HudController.js';

loadScene(initialize, true);

async function initialize() {
  const engine = new DigitalTwinEngine();

  const container = document.getElementById('canvas-container');
  const labelsLayer = document.getElementById('labels-layer');

  let hud = null;
  const onSelectSensor = (sensorId) => {
    if (hud) hud.openInspector(sensorId);
  };

  // Pure Real-Time 3D WebGL2 Standard PBR Engine (default!)
  const webglScene = new DigitalTwinScene(container, labelsLayer, engine, onSelectSensor);

  // Dedicated 3D Equipment Exploded-View Inspection Engine
  const explodeCanvas = document.getElementById('explode-canvas');
  const explodeCallouts = document.getElementById('explode-callouts');
  const explodedScene = new ExplodedInspectorScene(
    explodeCanvas,
    explodeCallouts,
    engine,
    (meta, parts) => { if (hud) hud.onExplodeLoaded(meta, parts); },
    (part) => { if (hud) hud.onExplodePartSelected(part); }
  );

  const sceneFacade = {
    setCameraPreset(k) { webglScene.setCameraPreset(k); },
    flyTo(pos, target, dur) { webglScene.flyTo(pos, target, dur); },
    focusOnSensor(id) { webglScene.focusOnSensor(id); },
    setXray(v) { webglScene.setXray(v); },
    setPipesVisible(v) { webglScene.setPipesVisible(v); },
    setSensorsVisible(v) { webglScene.setSensorsVisible(v); },
    setLabelsVisible(v) { webglScene.setLabelsVisible(v); },
    openExplodedView(equipKey) {
      document.getElementById('exploded-stage').classList.add('visible');
      return explodedScene.openEquipment(equipKey, true);
    },
    closeExplodedView() {
      document.getElementById('exploded-stage').classList.remove('visible');
      explodedScene.close();
    },
    getExplodedEngine() { return explodedScene; },
    async importLocalGLB(file) {
      if (document.getElementById('app').inert) return;
      const res = await loadScene(async () => {
        const buf = await readModel(new Response(file,{headers:{'Content-Length':String(file.size)}}));
        return webglScene.loadGLBArrayBuffer(buf, true, file.name);
      });
      const chip = document.getElementById('render-mode-chip');
      if (chip) chip.textContent = `自定义 GLB · ${res.meshCount} 网格`;
      engine.pushLog('SYS', `成功加载外部 3D 模型 [${file.name}] (${res.meshCount} 网格 / ${res.texCount} 贴图)`);
      return res;
    }
  };

  // Drag-and-drop .glb support
  const dropOverlay = document.getElementById('glb-drop-overlay');
  window.addEventListener('dragover', (e) => { e.preventDefault(); if (dropOverlay) dropOverlay.classList.add('visible'); });
  window.addEventListener('dragleave', (e) => { if (e.relatedTarget === null && dropOverlay) dropOverlay.classList.remove('visible'); });
  window.addEventListener('drop', async (e) => {
    e.preventDefault();
    if (dropOverlay) dropOverlay.classList.remove('visible');
    const file = [...(e.dataTransfer?.files || [])].find((f) => f.name.toLowerCase().endsWith('.glb'));
    if (file) {
      try { await sceneFacade.importLocalGLB(file); }
      catch (err) { alert(`GLB 模型解析失败: ${err.message}`); }
    }
  });

  hud = new HudController(engine, sceneFacade);

  setInterval(() => {
    engine.tick();
  }, 1200);

  await webglScene.start();
}
