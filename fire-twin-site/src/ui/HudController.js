import { caseAsset } from '../caseAsset.js';
import { CAMERA_PRESETS } from '../data/simulation.js';
// 智慧消防数字孪生 - 科幻指挥舱 HUD 控制器

export class HudController {
  constructor(engine, sceneApp) {
    this.engine = engine;
    this.sceneApp = sceneApp;
    this.sensorFilter = 'all';
    this.selectedSensorId = null;
    this.hbPhase = 0;

    this.cacheDom();
    this.bindControls();
    this.startClock();
    this.startHeartbeatCanvas();

    this.engine.subscribe((event, payload) => {
      if (event === 'tick') this.renderAll();
      if (event === 'log') this.renderLogs();
      if (event === 'scenario-start') this.onScenarioStart(payload);
      if (event === 'scenario-step') this.renderLinkageSteps();
      if (event === 'scenario-reset') this.onScenarioReset();
    });

    this.renderAll();
    this.renderLogs();
  }

  cacheDom() {
    this.elClock = document.getElementById('hud-clock');
    this.elDate = document.getElementById('hud-date');
    this.elPing = document.getElementById('header-ping');
    this.elSysPill = document.getElementById('system-state-pill');
    this.elSysText = document.getElementById('system-state-text');
    this.elAlarmEdge = document.getElementById('alarm-screen-edge');

    // Water widgets
    this.elWaterTag = document.getElementById('water-sys-tag');
    this.elRoofFill = document.getElementById('roof-tank-fill');
    this.elRoofPct = document.getElementById('roof-tank-pct');
    this.elRoofLevel = document.getElementById('roof-tank-level');
    this.elRoofVol = document.getElementById('roof-tank-vol');

    this.elPoolFill = document.getElementById('pool-tank-fill');
    this.elPoolPct = document.getElementById('pool-tank-pct');
    this.elPoolLevel = document.getElementById('pool-tank-level');
    this.elPoolVol = document.getElementById('pool-tank-vol');

    this.elHydrantP = document.getElementById('hydrant-pressure');
    this.elSprinklerP = document.getElementById('sprinkler-pressure');
    this.elFlowRate = document.getElementById('water-flow');
    this.elPressureCanvas = document.getElementById('pressure-chart');
    this.elPumpList = document.getElementById('pump-list');

    // UITD & Sensors
    this.elUitdTag = document.getElementById('uitd-status-tag');
    this.elTerminal = document.getElementById('protocol-terminal');
    this.elAlarmCountTag = document.getElementById('alarm-count-tag');
    this.elSensorList = document.getElementById('sensor-list');

    // Linkage Drawer
    this.elLinkageDrawer = document.getElementById('linkage-drawer');
    this.elLinkageTitle = document.getElementById('linkage-title-text');
    this.elLinkageSub = document.getElementById('linkage-sub-text');
    this.elLinkageSteps = document.getElementById('linkage-steps');

    // Inspector
    this.elInspector = document.getElementById('device-inspector');
    this.elInsType = document.getElementById('ins-type');
    this.elInsName = document.getElementById('ins-name');
    this.elInsBody = document.getElementById('inspector-body');
    this.elInsFoot = document.getElementById('inspector-foot');

    // Indoor Room Banner
    this.elRoomBanner = document.getElementById('indoor-room-banner');
    this.elRoomName = document.getElementById('indoor-room-name');
    document.getElementById('btn-exit-room')?.addEventListener('click', () => {
      this.elInspector.classList.remove('visible');
      this.elRoomBanner?.classList.remove('visible');
      this.sceneApp.setCameraPreset('overview');
    });

    // Promo Tour & Key Art Gallery
    this.elPromoBar = document.getElementById('promo-caption-bar');
    this.elPromoChapter = document.getElementById('promo-chapter');
    this.elPromoTitle = document.getElementById('promo-title');
    this.elPromoDesc = document.getElementById('promo-desc');
    this.elPromoProgress = document.getElementById('promo-progress-fill');
    this.elPromoBtn = document.getElementById('btn-start-promo');
    this.elGalleryModal = document.getElementById('promo-gallery-modal');
    this.elGalleryGrid = document.getElementById('gallery-grid');
    this.promoTimers = [];
    this.promoActive = false;
  }

  bindControls() {
    // Camera preset buttons
    document.querySelectorAll('.dock-btn[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.dock-btn[data-view]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.elInspector.classList.remove('visible');
        this.sceneApp.setCameraPreset(btn.dataset.view);
        if (btn.dataset.view === 'uitd') this.showIndoorBanner('1F 消防控制室 · 用传中枢');
        else this.hideIndoorBanner();
      });
    });

    // Layer toggles
    const toggleXray = document.getElementById('toggle-xray');
    toggleXray.addEventListener('click', () => {
      toggleXray.classList.toggle('active');
      this.sceneApp.setXray(toggleXray.classList.contains('active'));
    });

    const togglePipes = document.getElementById('toggle-pipes');
    togglePipes.addEventListener('click', () => {
      togglePipes.classList.toggle('active');
      this.sceneApp.setPipesVisible(togglePipes.classList.contains('active'));
    });

    const toggleSensors = document.getElementById('toggle-sensors');
    toggleSensors.addEventListener('click', () => {
      toggleSensors.classList.toggle('active');
      this.sceneApp.setSensorsVisible(toggleSensors.classList.contains('active'));
    });

    const toggleLabels = document.getElementById('toggle-labels');
    toggleLabels.addEventListener('click', () => {
      toggleLabels.classList.toggle('active');
      this.sceneApp.setLabelsVisible(toggleLabels.classList.contains('active'));
    });

    const viewSelect=document.getElementById('view-select');
    for(const [key,cam] of Object.entries(CAMERA_PRESETS)){
      viewSelect.add(new Option(cam.name,key));
    }
    viewSelect.onchange=()=>{
      this.hideIndoorBanner();
      this.elInspector.classList.remove('visible');
      this.sceneApp.setCameraPreset(viewSelect.value);
    };
    const equipment=document.getElementById('equipment');
    equipment.onchange=()=>{
      if(equipment.value) this.openExplodedEquipment(equipment.value);
      equipment.value='';
    };
    const toggleImmersive = document.getElementById('toggle-immersive');
    if (toggleImmersive) {
      const app = document.getElementById('app');
      const syncPanels = () => {
        const active = app.classList.contains('immersive-mode');
        toggleImmersive.classList.toggle('active',active);
        toggleImmersive.textContent = active ? '显示面板' : '隐藏面板';
      };
      new MutationObserver(syncPanels).observe(app, {attributes:true,attributeFilter:['class']});
      toggleImmersive.onclick = () => app.classList.toggle('immersive-mode');
    }

    const importBtn = document.getElementById('btn-import-glb');
    const fileInput = document.getElementById('glb-file-input');
    if (importBtn && fileInput) {
      importBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const f = fileInput.files?.[0];
        if (!f) return;
        try {
          await this.sceneApp.importLocalGLB(f);
        } catch (err) {
          alert(`GLB 解析失败: ${err.message}`);
        }
        fileInput.value = '';
      });
    }

    // Simulation triggers
    document.querySelectorAll('.dock-btn[data-sim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.triggerScenario(btn.dataset.sim);
      });
    });

    // Reset button
    document.getElementById('btn-reset-alarm').addEventListener('click', () => {
      this.engine.resetSystem();
    });

    // UITD actions
    document.getElementById('btn-inspect-check').addEventListener('click', () => {
      this.engine.triggerInspectCheck();
    });
    document.getElementById('btn-focus-uitd').addEventListener('click', () => {
      this.sceneApp.setCameraPreset('uitd');
      this.openInspector('uitd-hub');
    });

    // Tank widget clicks
    document.querySelectorAll('.tank-widget[data-focus]').forEach((el) => {
      el.addEventListener('click', () => {
        const sid = el.dataset.focus;
        this.sceneApp.focusOnSensor(sid);
        this.openInspector(sid);
      });
    });

    // Sensor filter tabs
    document.querySelectorAll('#sensor-filter-tabs .tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#sensor-filter-tabs .tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        this.sensorFilter = tab.dataset.filter;
        this.renderSensorList();
      });
    });

    // Close inspector
    document.getElementById('btn-close-inspector').addEventListener('click', () => {
      this.selectedSensorId = null;
      this.elInspector.classList.remove('visible');
    });

    // Exploded View Launchers
    document.querySelectorAll('.dock-btn[data-explode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.openExplodedEquipment(btn.dataset.explode);
      });
    });

    // Exploded Stage Controls
    const closeEx = document.getElementById('btn-close-explode');
    if (closeEx) closeEx.addEventListener('click', () => this.sceneApp.closeExplodedView());

    document.querySelectorAll('#explode-device-tabs .ex-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.openExplodedEquipment(tab.dataset.equip);
      });
    });

    const exSlider = document.getElementById('explode-slider');
    const exSliderVal = document.getElementById('explode-slider-val');
    const setSliderUI = (pct) => {
      if (exSlider) exSlider.value = pct;
      if (exSliderVal) exSliderVal.textContent = `${pct}%`;
      this.sceneApp.getExplodedEngine()?.setExplodeTarget(pct / 100);
    };
    if (exSlider) {
      exSlider.addEventListener('input', () => setSliderUI(Number(exSlider.value)));
    }
    document.getElementById('btn-do-explode')?.addEventListener('click', () => setSliderUI(100));
    document.getElementById('btn-do-assemble')?.addEventListener('click', () => setSliderUI(0));

    const btnExRot = document.getElementById('btn-ex-rotate');
    btnExRot?.addEventListener('click', () => {
      const active = btnExRot.classList.toggle('active');
      this.sceneApp.getExplodedEngine()?.setAutoRotate(active);
    });
    const btnExXray = document.getElementById('btn-ex-xray');
    btnExXray?.addEventListener('click', () => {
      const active = btnExXray.classList.toggle('active');
      this.sceneApp.getExplodedEngine()?.setXray(active);
    });

    // Promo Cinema Auto-Tour Controls
    if (this.elPromoBtn) {
      this.elPromoBtn.addEventListener('click', () => {
        if (this.promoActive) this.stopPromoTour();
        else this.startPromoTour();
      });
    }
    const stopPromoBtn = document.getElementById('btn-stop-promo');
    if (stopPromoBtn) stopPromoBtn.addEventListener('click', () => this.stopPromoTour());

    // Compare an offline Cycles render with the matching live camera.
    const compare=document.getElementById('compare');
    const swipe=document.getElementById('split');
    const hideComparison=()=>compare.hidden=true;
    this.hideComparison=hideComparison;
    swipe.oninput=()=>compare.style.setProperty('--split',swipe.value+'%');
    document.getElementById('end-compare').onclick=hideComparison;
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'){hideComparison();this.elGalleryModal.classList.remove('visible');}
    });
    document.querySelector('.hud-dock').addEventListener('pointerdown',hideComparison);
    document.getElementById('canvas-container').addEventListener('pointerdown',hideComparison);
    document.getElementById('canvas-container').addEventListener('wheel',hideComparison,{passive:true});
    this.elGalleryGrid.addEventListener('click',e=>{
      const key=e.target.closest('[data-compare]')?.dataset.compare;
      if(!key)return;
      const img=document.getElementById('compare-image');
      img.src=caseAsset('./promo/'+key+'.jpg?case=2');
      img.alt=CAMERA_PRESETS[key].name+' · 静态渲染';
      if(this.promoActive)this.stopPromoTour();
      if(this.engine.activeScenario)this.engine.resetSystem();
      for(const id of ['toggle-xray','toggle-pipes']){
        const btn=document.getElementById(id);
        if(btn.classList.contains('active'))btn.click();
      }
      this.hideIndoorBanner();
      this.elInspector.classList.remove('visible');
      document.getElementById('app').classList.add('immersive-mode');
      this.elGalleryModal.classList.remove('visible');
      compare.hidden=false;
      this.sceneApp.setCameraPreset(key);
      swipe.value=50;
      swipe.oninput();
    });
    const openGal = document.getElementById('btn-open-gallery');
    const closeGal = document.getElementById('btn-close-gallery');
    if (openGal) {
      openGal.addEventListener('click', () => {
        hideComparison();
        this.renderPromoGallery();
        this.elGalleryModal.classList.add('visible');
      });
    }
    if (closeGal) {
      closeGal.addEventListener('click', () => this.elGalleryModal.classList.remove('visible'));
    }
    if (this.elGalleryModal) {
      this.elGalleryModal.addEventListener('click', (e) => {
        if (e.target === this.elGalleryModal) this.elGalleryModal.classList.remove('visible');
      });
    }
  }

  renderPromoGallery() {
    if (!this.elGalleryGrid) return;
    const items=['overview','building','hall','upper','lake','food','site','approach','fleet','west','uitd','kitchen','water','ev','evEast'].map(key=>({
      key,src:caseAsset('./promo/'+key+'.jpg?case=2'),title:CAMERA_PRESETS[key].name,sub:'同机位 Cycles 渲染'
    }));
    this.elGalleryGrid.innerHTML = items
      .map(
        (it) => `
        <div class="gallery-card">
          <img src="${it.src}" alt="${it.title}" loading="lazy" />
          <div class="gallery-card-meta">
            <div>
              <div class="gallery-card-title">${it.title}</div>
              <div class="gallery-card-sub">${it.sub}</div>
            </div>
            <div class="gallery-actions">
              <button class="gallery-dl-btn" data-compare="${it.key}">对比实时 3D</button>
              <a class="gallery-dl-btn" href="${it.src}" download>下载</a>
            </div>
          </div>
        </div>
      `
      )
      .join('');
  }

  startPromoTour() {
    this.stopPromoTour(true);
    this.promoActive = true;
    this.engine.resetSystem(true);
    this.elPromoBtn.classList.add('active');
    this.elPromoBtn.textContent = '■ 停止巡航';
    this.elPromoBar.classList.add('visible');

    const appEl = document.getElementById('app');
    const tour=['site','overview','building','food','hall','upper','lake','evEast','west','ev','uitd','water'];
    const scenes=tour.map((key,i)=>({
      t:i*4600,pct:(i+1)*100/tour.length,ch:(i+1)+' / '+tour.length+' · 场景巡航',
      title:CAMERA_PRESETS[key].name,
      desc:'外部依据实景照片和卫星影像推建 · 内装、消防点位和演练数据为模拟',
      run:()=>{appEl.classList.add('immersive-mode');this.sceneApp.setCameraPreset(key);}
    }));
    scenes.forEach((step) => {
      const id = setTimeout(() => {
        if (!this.promoActive) return;
        this.elPromoChapter.textContent = step.ch;
        this.elPromoTitle.textContent = step.title;
        this.elPromoDesc.textContent = step.desc;
        this.elPromoProgress.style.width = `${step.pct}%`;
        step.run();
      }, step.t);
      this.promoTimers.push(id);
    });

    const endId = setTimeout(() => {
      if (this.promoActive) this.stopPromoTour();
    }, scenes.length*4600);
    this.promoTimers.push(endId);
  }

  stopPromoTour(silent = false) {
    this.promoTimers.forEach((t) => clearTimeout(t));
    this.promoTimers = [];
    this.promoActive = false;
    if (this.elPromoBtn) {
      this.elPromoBtn.classList.remove('active');
      this.elPromoBtn.textContent = '▶ 巡航';
    }
    if (this.elPromoBar) this.elPromoBar.classList.remove('visible');
    document.getElementById('app').classList.remove('immersive-mode');
    if (!silent) {
      this.sceneApp.setXray(false);
      this.engine.resetSystem();
    }
  }

  startClock() {
    const update = () => {
      const now = new Date();
      this.elClock.textContent = now.toTimeString().slice(0, 8);
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      this.elDate.textContent = `${y}-${m}-${d}`;
    };
    update();
    setInterval(update, 1000);
  }

  startHeartbeatCanvas() {
    const canvas = document.getElementById('heartbeat-canvas');
    const ctx = canvas.getContext('2d');
    const draw = () => {
      this.hbPhase += 0.08;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const isAlarm = this.engine.activeScenario && this.engine.activeScenario.severity === 'alarm';
      ctx.strokeStyle = isAlarm ? '#ff385c' : '#14f195';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = (x / w) * 6 + this.hbPhase;
        const frac = t % 2.4;
        let y = h * 0.52;
        if (frac > 0.9 && frac < 1.1) y = h * 0.14;
        else if (frac >= 1.1 && frac < 1.25) y = h * 0.86;
        else if (frac >= 1.25 && frac < 1.45) y = h * 0.35;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      requestAnimationFrame(draw);
    };
    draw();
  }

  onScenarioStart(sc) {
    document.getElementById('app').classList.remove('immersive-mode');
    const pipes = document.getElementById('toggle-pipes');
    if(this.automaticPipes && sc.id!=='water-drop'){
      if(pipes.classList.contains('active'))pipes.click();
      this.automaticPipes=false;
    }
    if(sc.id==='water-drop' && !pipes.classList.contains('active')){
      pipes.click();
      this.automaticPipes=true;
    }
    this.hideComparison();
    this.elLinkageTitle.textContent = '演练 · ' + sc.title;
    this.elLinkageSub.textContent = sc.subtitle;
    this.elLinkageDrawer.classList.toggle('warning-mode', sc.severity !== 'alarm');
    this.elLinkageDrawer.classList.add('visible');

    this.sceneApp.setCameraPreset(sc.view);
    // Keep the ignition point unobstructed. Equipment details remain accessible via the list.
    if(sc.firePos)this.elInspector.classList.remove('visible');
    else this.openInspector(sc.targetSensorId);
    this.renderLinkageSteps();
    this.renderAll();
  }

  onScenarioReset() {
    const pipes=document.getElementById('toggle-pipes');
    if(this.automaticPipes && pipes.classList.contains('active'))pipes.click();
    this.automaticPipes=false;
    this.hideIndoorBanner();
    this.elInspector.classList.remove('visible');
    this.elLinkageDrawer.classList.remove('visible', 'warning-mode');
    this.elAlarmEdge.classList.remove('active');
    this.sceneApp.setCameraPreset('overview');
    this.renderAll();
  }

  renderLinkageSteps() {
    const sc = this.engine.activeScenario;
    if (!sc) return;
    this.elLinkageSteps.innerHTML = sc.steps
      .map((st, idx) => {
        const done = this.engine.completedSteps.includes(idx);
        return `
          <div class="l-step ${done ? 'done' : ''}">
            <span class="l-step-icon">${done ? '✓' : idx + 1}</span>
            <span>${st.label}</span>
          </div>
        `;
      })
      .join('');
  }

  renderAll() {
    const sc = this.engine.activeScenario;
    const ws = this.engine.waterState;

    // Header status
    this.elPing.textContent = `${this.engine.uitdPing}ms`;
    this.elSysPill.classList.remove('normal', 'warning', 'alarm');
    if (sc && sc.severity === 'alarm') {
      this.elSysPill.classList.add('alarm');
      this.elSysText.textContent = '火警演练中';
      this.elAlarmEdge.classList.add('active');
      this.elUitdTag.textContent = '模拟火警上报';
      this.elUitdTag.className = 'card-tag danger';
    } else if (sc && sc.severity === 'warning') {
      this.elSysPill.classList.add('warning');
      this.elSysText.textContent = '水系统设施故障';
      this.elAlarmEdge.classList.remove('active');
      this.elUitdTag.textContent = '模拟故障上报';
      this.elUitdTag.className = 'card-tag danger';
    } else {
      this.elSysPill.classList.add('normal');
      this.elSysText.textContent = '仿真运行中';
      this.elAlarmEdge.classList.remove('active');
      this.elUitdTag.textContent = '模拟在线';
      this.elUitdTag.className = 'card-tag online';
    }

    // Water Tanks
    const roofPct = Math.round((ws.roofLevel / 4.0) * 100);
    this.elRoofFill.style.height = `${roofPct}%`;
    this.elRoofFill.classList.toggle('low', roofPct < 68);
    this.elRoofPct.textContent = `${roofPct}%`;
    this.elRoofLevel.textContent = ws.roofLevel.toFixed(2);
    this.elRoofVol.textContent = (ws.roofLevel * 9.0).toFixed(1);

    const poolPct = Math.round((ws.poolLevel / 4.5) * 100);
    this.elPoolFill.style.height = `${poolPct}%`;
    this.elPoolPct.textContent = `${poolPct}%`;
    this.elPoolLevel.textContent = ws.poolLevel.toFixed(2);
    this.elPoolVol.textContent = Math.round(ws.poolLevel * 111);

    // Water Pressures
    this.elHydrantP.innerHTML = `${ws.hydrantPressure.toFixed(2)} <small>MPa</small>`;
    this.elHydrantP.className = `p-value ${ws.hydrantPressure < 0.2 ? 'red' : 'cyan'}`;
    this.elSprinklerP.innerHTML = `${ws.sprinklerPressure.toFixed(2)} <small>MPa</small>`;
    this.elFlowRate.innerHTML = `${ws.flowRate.toFixed(1)} <small>L/s</small>`;

    if (ws.pipeBoost) {
      this.elWaterTag.textContent = '高压联动供水';
      this.elWaterTag.className = 'card-tag danger';
    } else if (ws.hydrantPressure < 0.2) {
      this.elWaterTag.textContent = '管网失压告警';
      this.elWaterTag.className = 'card-tag danger';
    } else {
      this.elWaterTag.textContent = '稳压运行';
      this.elWaterTag.className = 'card-tag';
    }

    for(const cat of ['smoke','heat','water','total']){
      document.getElementById('kpi-'+cat).textContent=this.engine.sensors.filter(s=>cat==='total'||s.category===cat).length;
    }
    // Alarm Count KPI
    const alarms = this.engine.sensors.filter((s) => s.status === 'alarm').length;
    const faults = this.engine.sensors.filter((s) => s.status === 'warning').length;
    this.elAlarmCountTag.textContent = `${alarms} 火警 / ${faults} 故障`;
    this.elAlarmCountTag.className = `card-tag ${alarms > 0 || faults > 0 ? 'danger' : ''}`;

    this.drawPressureChart();
    this.renderPumps();
    this.renderSensorList();
    if (this.selectedSensorId) this.renderInspectorContent();
  }

  drawPressureChart() {
    const canvas = this.elPressureCanvas;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const drawSeries = (arr, color, fillRgba) => {
      const maxVal = 1.0;
      ctx.beginPath();
      arr.forEach((v, idx) => {
        const x = (idx / (arr.length - 1)) * w;
        const y = h - Math.min(0.95, Math.max(0.05, v / maxVal)) * (h - 14) - 6;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, fillRgba);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fill();
    };

    drawSeries(this.engine.pressureHistory.hydrant, '#00f0ff', 'rgba(0, 240, 255, 0.22)');
    drawSeries(this.engine.pressureHistory.sprinkler, '#ff9d2e', 'rgba(255, 157, 46, 0.16)');
  }

  openExplodedEquipment(equipKey) {
    document.querySelectorAll('#explode-device-tabs .ex-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.equip === equipKey);
    });
    const exSlider = document.getElementById('explode-slider');
    const exSliderVal = document.getElementById('explode-slider-val');
    if (exSlider) exSlider.value = 100;
    if (exSliderVal) exSliderVal.textContent = '100%';
    this.sceneApp.openExplodedView(equipKey);
  }

  onExplodeLoaded(meta, parts) {
    document.getElementById('ex-kicker').textContent = meta.subtitle;
    document.getElementById('ex-title').textContent = meta.title;
    document.getElementById('ex-part-count').textContent = `${parts.length} 个独立部件`;
    document.getElementById('ex-spec-name').textContent = '点击左侧 BOM 部件或 3D 标牌高亮查看';
    document.getElementById('ex-spec-detail').textContent = '已自动执行 0% → 100% 轴向爆炸展开，支持左键 360° 旋转、滚轮缩放及滑块无级控制拆解进度。';

    const listEl = document.getElementById('ex-parts-list');
    listEl.innerHTML = parts
      .map(
        (p, idx) => `
        <div class="ex-part-item" data-pid="${p.partId}">
          <span class="ex-part-num">${String(idx + 1).padStart(2, '0')}</span>
          <div style="min-width:0">
            <div class="ex-part-name">${p.label}</div>
            <div class="ex-part-sub">${p.spec}</div>
          </div>
        </div>
      `
      )
      .join('');
    listEl.querySelectorAll('.ex-part-item').forEach((row) => {
      row.addEventListener('click', () => {
        this.sceneApp.getExplodedEngine()?.selectPart(row.dataset.pid);
      });
    });
  }

  onExplodePartSelected(part) {
    document.querySelectorAll('#ex-parts-list .ex-part-item').forEach((el) => {
      el.classList.toggle('active', !!(part && el.dataset.pid === part.partId));
    });
    if (part) {
      document.getElementById('ex-spec-name').textContent = part.label;
      document.getElementById('ex-spec-detail').textContent = part.spec;
    } else {
      document.getElementById('ex-spec-name').textContent = '全部装配体部件已高亮显示';
      document.getElementById('ex-spec-detail').textContent = '点击任意部件可单独隔离高亮查看其内部装配关系与工程规格。';
    }
  }

  renderPumps() {
    this.elPumpList.innerHTML = this.engine.pumps
      .map(
        (p) => `
        <div class="pump-row ${p.status === 'boost' ? 'boost' : ''}">
          <div class="pump-left">
            <span class="pump-led ${p.status}"></span>
            <div>
              <div class="pump-name">${p.name}</div>
              <div class="pump-sub">${p.power} · ${p.rpm} RPM</div>
            </div>
          </div>
          <div class="pump-right">
            <span class="pump-status">${p.statusText}</span>
            <button class="pump-toggle-btn explode-mini" data-explode-pump="${p.id}">拆解</button>
            <button class="pump-toggle-btn" data-pump="${p.id}">
              ${p.status === 'boost' ? '复位' : '启泵'}
            </button>
          </div>
        </div>
      `
      )
      .join('');

    this.elPumpList.querySelectorAll('.pump-left').forEach((row) => {
      row.style.cursor = 'pointer';
      row.addEventListener('click', () => {
        this.sceneApp.setCameraPreset('water');
        this.hideIndoorBanner();
        this.elInspector.classList.remove('visible');
      });
    });
    this.elPumpList.querySelectorAll('.pump-toggle-btn[data-pump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.toggleManualPump(btn.dataset.pump);
      });
    });
    this.elPumpList.querySelectorAll('.pump-toggle-btn[data-explode-pump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.openExplodedEquipment('pump');
      });
    });
  }

  renderLogs() {
    this.elTerminal.innerHTML = this.engine.logs
      .map(
        (l) => `
        <div class="log-item">
          <div class="log-line-1">
            <span class="log-ts">${l.ts}</span>
            <span class="log-type ${l.type}">${l.type}</span>
            <span class="log-msg">${l.message}</span>
          </div>
          <div class="log-hex">HEX: ${l.hex}</div>
        </div>
      `
      )
      .join('');
  }

  renderSensorList() {
    const badgeText = { smoke: '烟', heat: '温', water: '水', uitd: '传' };
    const list = this.engine.sensors.filter((s) => {
      if (this.sensorFilter === 'all') return true;
      return s.category === this.sensorFilter;
    });

    // Put alarms & warnings at top
    list.sort((a, b) => {
      const rank = { alarm: 0, warning: 1, normal: 2 };
      return rank[a.status] - rank[b.status];
    });

    this.elSensorList.innerHTML = list
      .map(
        (s) => `
        <div class="sensor-row ${s.status}" data-sid="${s.id}">
          <div class="sensor-main">
            <span class="sensor-badge ${s.category}">${badgeText[s.category] || '点'}</span>
            <div style="min-width:0">
              <div class="sensor-name">${s.name}</div>
              <div class="sensor-code">${s.code} · ${s.zone}</div>
            </div>
          </div>
          <div class="sensor-val">${s.value}<small>${s.unit}</small></div>
        </div>
      `
      )
      .join('');

    this.elSensorList.querySelectorAll('.sensor-row').forEach((row) => {
      row.addEventListener('click', () => {
        const sid = row.dataset.sid;
        this.sceneApp.focusOnSensor(sid);
        this.openInspector(sid);
      });
    });
  }

  showIndoorBanner(name) {
    if (!this.elRoomBanner || !this.elRoomName) return;
    this.elRoomName.textContent = name;
    this.elRoomBanner.classList.add('visible');
  }

  hideIndoorBanner() {
    this.elRoomBanner?.classList.remove('visible');
  }

  openInspector(sensorId) {
    this.selectedSensorId = sensorId;
    const s = this.engine.sensors.find((x) => x.id === sensorId);
    if (s && s.roomName && !this.engine.activeScenario) this.showIndoorBanner(s.roomName);
    else this.hideIndoorBanner();
    this.renderInspectorContent();
    this.elInspector.classList.add('visible');
  }

  renderInspectorContent() {
    const s = this.engine.sensors.find((x) => x.id === this.selectedSensorId);
    if (!s) return;

    const statusText =
      s.status === 'alarm' ? '火警触发' : s.status === 'warning' ? '阈值异常' : '正常运行';
    const statusColor =
      s.status === 'alarm' ? '#ff5575' : s.status === 'warning' ? '#ffbe3b' : '#14f195';

    this.elInsType.textContent = `${s.code}  ·  ${s.typeLabel}`;
    this.elInsName.textContent = s.name;

    this.elInsBody.innerHTML = `
      <div class="ins-grid">
        <div class="ins-field full">
          <span class="k">局部坐标 · 米 · 未测绘</span>
          <span class="v">${s.position.map((v,i)=>'XYZ'[i]+' '+v.toFixed(2)).join('　')}</span>
        </div>
        <div class="ins-field">
          <span class="k">模拟读数</span>
          <span class="v" style="color:${statusColor}">${s.value} ${s.unit}</span>
        </div>
        <div class="ins-field">
          <span class="k">运行状态</span>
          <span class="v" style="color:${statusColor}">${statusText}</span>
        </div>
        <div class="ins-field">
          <span class="k">告警阈值</span>
          <span class="v">${s.threshold}</span>
        </div>
        <div class="ins-field">
          <span class="k">供电回路</span>
          <span class="v">${s.battery}</span>
        </div>
        <div class="ins-field full">
          <span class="k">通讯协议 / 接入链路</span>
          <span class="v">${s.protocol}</span>
        </div>
        <div class="ins-field full">
          <span class="k">部署空间与维保状态</span>
          <span class="v">${s.zone} · ${s.lastCheck}</span>
        </div>
      </div>
    `;

    const equipMap = { smoke: 'smoke', heat: 'heat', uitd: 'uitd', water: 'pump' };
    const equipKey = equipMap[s.category] || 'pump';

    this.elInsFoot.innerHTML = `
      <button class="mini-btn explode-cta" id="ins-btn-explode">3D 爆炸式拆解</button>
      <button class="mini-btn" id="ins-btn-focus">3D 聚焦</button>
      <button class="mini-btn" id="ins-btn-test">自检</button>
    `;

    document.getElementById('ins-btn-explode').addEventListener('click', () => {
      this.openExplodedEquipment(equipKey);
    });
    document.getElementById('ins-btn-focus').addEventListener('click', () => {
      this.sceneApp.focusOnSensor(s.id);
    });
    document.getElementById('ins-btn-test').addEventListener('click', () => {
      this.engine.pushLog('ACK', `点位自检 [${s.code} ${s.name}] 响应正常 · 数值 ${s.value}${s.unit}`);
    });
  }
}
