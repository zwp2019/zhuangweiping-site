import site from './site.json' with { type: 'json' };

export const CAMERA_PRESETS = {
  ...site.views,
  clock: { name:'餐饮街时钟', pos:[-59.8,10.8,36.6], target:[-67.09,10.32,33.34], lens:42 }
};
// Preferred screen-space leader directions for the north-up site plan.
// The end of each line is projected from the device's 3D coordinate.
export const TOWER_BADGES = [
  ['uitd-hub','消控室', 88, 56],
  ['heat-1f-kitchen','后厨温感', 86,-82],
  ['smk-2f-hall','回廊烟感', 115, 14],
  ['underground-pool','消防水池', 130,-44],
  ['smk-fuel-station','加油站', -78,-44],
  ['heat-ev-canopy','西充电岛', 82, 41],
  ['west-entry','西区门厅', -80,-36],
  ['hydrant-pressure-node','消火栓',-83, 42],
  ['roof-tank','高位水箱', 142,-85],
  ['sprinkler-end-node','喷淋末端', -117, 17],
  ['smk-1f-dining','餐饮烟感', -97,-47],
  ['heat-ev-east','东充电岛',91,58]
].map(([sensorId,label,dx,dy],i)=>({
  sensorId,label,dx,dy,num:String(i+1).padStart(2,'0'),pos:site.devices[sensorId].position
}));

export function createInitialSensors() {
  return [
    {
      id: 'uitd-hub',
      code: 'UITD-SA01',
      name: '用户信息传输装置 (中枢)',
      typeLabel: 'GB26875 物联网用传装置',
      category: 'uitd',
      zone: '综合楼 1F 消防控制室',
      status: 'normal',
      baseValue: 20,
      value: 20,
      unit: 'ms',
      threshold: '< 1000 ms',
      protocol: 'GB26875-2011 / 5G+光纤',
      battery: 'AC220V + 蓄电池热备',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'heat-1f-kitchen',
      code: 'L01-024',
      name: '1F 后厨操作间温感 #04',
      typeLabel: '差定温感温探测器',
      category: 'heat',
      zone: '东区餐饮街 1F 后厨',
      status: 'normal',
      baseValue: 31.4,
      value: 31.4,
      unit: '°C',
      threshold: '62.0 °C',
      protocol: 'GST二总线 · 用传透传',
      battery: 'DC24V 回路供电',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'smk-1f-dining',
      code: 'L01-012',
      name: '1F 餐饮街烟感 #01',
      typeLabel: '光电感烟探测器',
      category: 'smoke',
      zone: '东区餐饮街 1F 门厅',
      status: 'normal',
      baseValue: 0.42,
      value: 0.42,
      unit: '%obs/m',
      threshold: '3.0 %obs/m',
      protocol: 'GST二总线 · 用传透传',
      battery: 'DC24V 回路供电',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'smk-2f-hall',
      code: 'L02-018',
      name: '2F 观湖商业厅烟感 #09',
      typeLabel: '光电感烟探测器',
      category: 'smoke',
      zone: '综合楼 2F 观湖夹层',
      status: 'normal',
      baseValue: 0.38,
      value: 0.38,
      unit: '%obs/m',
      threshold: '3.0 %obs/m',
      protocol: 'GST二总线 · 用传透传',
      battery: 'DC24V 回路供电',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'heat-ev-canopy',
      code: 'L03-005',
      name: '超充站棚顶感温 #01',
      typeLabel: '双波段感温/热成像探头',
      category: 'heat',
      zone: '西区充电岛',
      status: 'normal',
      baseValue: 26.8,
      value: 26.8,
      unit: '°C',
      threshold: '58.0 °C',
      protocol: 'RS485 / 用传联动',
      battery: 'DC24V 防爆回路',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'heat-ev-east',
      code: 'L03-006',
      name: '超充站棚顶感温 #02',
      typeLabel: '双波段感温/热成像探头',
      category: 'heat',
      zone: '东区充电岛',
      status: 'normal',
      baseValue: 26.8,
      value: 26.8,
      unit: '°C',
      threshold: '58.0 °C',
      protocol: 'RS485 / 用传联动',
      battery: 'DC24V 防爆回路',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'smk-fuel-station',
      code: 'L03-011',
      name: '加油站罩棚防爆烟感 #03',
      typeLabel: '防爆光电感烟探测器',
      category: 'smoke',
      zone: '东区 加油岛罩棚',
      status: 'normal',
      baseValue: 0.29,
      value: 0.29,
      unit: '%obs/m',
      threshold: '2.5 %obs/m',
      protocol: '防爆隔离总线',
      battery: 'DC24V 本安供电',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'roof-tank',
      code: 'W-TK-01',
      name: '屋顶高位消防水箱液位',
      typeLabel: '静压式液位变送器',
      category: 'water',
      zone: '东区 泵房顶部',
      status: 'normal',
      baseValue: 3.44,
      value: 3.44,
      unit: 'm',
      threshold: '>= 2.80 m',
      protocol: 'NB-IoT / LoRa 远传',
      battery: 'DC24V 工业供电',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'underground-pool',
      code: 'W-PL-01',
      name: '地下消防水池液位',
      typeLabel: '超声波液位传感器',
      category: 'water',
      zone: '东区 消防水泵房北侧',
      status: 'normal',
      baseValue: 4.14,
      value: 4.14,
      unit: 'm',
      threshold: '>= 3.50 m',
      protocol: 'RS485 Modbus',
      battery: 'DC24V 泵房直供',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'hydrant-pressure-node',
      code: 'W-PR-08',
      name: '室外消火栓管网压力',
      typeLabel: '智能无线压力表',
      category: 'water',
      zone: '东区门前 消火栓环网',
      status: 'normal',
      baseValue: 0.46,
      value: 0.46,
      unit: 'MPa',
      threshold: '0.35 ~ 0.80 MPa',
      protocol: 'NB-IoT 直报平台',
      battery: '锂亚电池 96%',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id: 'sprinkler-end-node',
      code: 'W-SP-04',
      name: '2F 喷淋末端试水压力',
      typeLabel: '末端压力/流量传感器',
      category: 'water',
      zone: '综合楼 2F 喷淋末端',
      status: 'normal',
      baseValue: 0.32,
      value: 0.32,
      unit: 'MPa',
      threshold: '>= 0.15 MPa',
      protocol: 'RS485 / 用传同步',
      battery: 'DC24V 供电',
      lastCheck: '模拟点位 · 待现场复核'
    },
    {
      id:'west-entry', code:'W01-001', name:'西区入口烟感', category:'smoke',
      typeLabel:'光电感烟探测器', zone:'西区综合楼 1F 门厅', status:'normal',
      baseValue:0.31, value:0.31, unit:'%obs/m', threshold:'3.0 %obs/m',
      protocol:'二总线模拟', battery:'DC24V', lastCheck:'模拟点位 · 待现场复核'
    }
  ].map(sensor => {
    const {view,position}=site.devices[sensor.id];
    const camera=site.views[view];
    return {...sensor,view,position,roomName:camera.name,roomCamPos:camera.pos,roomCamTarget:camera.target};
  });
}

export function createInitialPumps() {
  return [
    { id: 'pump-hydrant-main', name: '消火栓主泵 #1', power: '45 kW', status: 'standby', statusText: '自动待命', rpm: 0, pressure: 0.46 },
    { id: 'pump-sprinkler-main', name: '自动喷淋主泵 #1', power: '37 kW', status: 'standby', statusText: '自动待命', rpm: 0, pressure: 0.32 },
    { id: 'pump-jockey', name: '屋顶稳压增压泵', power: '4.0 kW', status: 'running', statusText: '稳压运行', rpm: 1450, pressure: 0.46 },
    { id: 'valve-wet', name: '湿式报警阀组 #1', power: 'DN150', status: 'normal', statusText: '准工作态', rpm: 0, pressure: 0.34 }
  ];
}

export const SCENARIOS = {
  'kitchen-heat': {
    id: 'kitchen-heat',
    severity: 'alarm',
    title: '一级火警 · 1F后厨感温探测器报警',
    subtitle: '点位 L01-024 温度骤升至 78.6°C · 自动喷淋系统联动启动',
    targetSensorId: 'heat-1f-kitchen',
    view: 'kitchen',
    firePos: [-80.88,1.97,31.26],
    sprinklerActive: true,
    steps: [
      { delay: 200, label: '差定温感 L01-024 探测超温 (78.6°C)，触发火灾报警主机火警' },
      { delay: 900, label: '用户信息传输装置 UITD-SA01 解析协议，向本地演练端模拟上报' },
      { delay: 1700, label: '联动切断后厨燃气电磁阀与非消防电源，启动排烟风机及声光警报' },
      { delay: 2500, label: '后厨闭式喷头爆裂喷水，湿式报警阀压力开关动作联动启泵' },
      { delay: 3300, label: '自动喷淋主泵 #1 全速启动 (2920 RPM)，管网高压持续供水灭火' }
    ]
  },
  'hall-smoke': {
    id: 'hall-smoke',
    severity: 'alarm',
    title: '一级火警 · 2F观湖商业厅光电烟感报警',
    subtitle: '点位 L02-018 烟雾浓度达 11.8 %obs/m · 防火卷帘与排烟联动',
    targetSensorId: 'smk-2f-hall',
    view: 'upper',
    firePos: site.devices['smk-2f-hall'].position.map((v,i)=>i===1 ? 5.28 : v),
    sprinklerActive: true,
    steps: [
      { delay: 200, label: '2F 观湖商业厅烟感 L02-018 与相邻烟感双点复核确认火警' },
      { delay: 950, label: '用传装置 UITD-SA01 发送 GB26875 火警帧至模拟接警端' },
      { delay: 1800, label: '中庭防火卷帘联动降落，应急广播播报服务区疏散指引' },
      { delay: 2600, label: '消火栓主泵 #1 与喷淋主泵联动增压，管网升压至 0.78 MPa' },
      { delay: 3400, label: '模拟接警回执已收到，进入微型消防站出动演练' }
    ]
  },
  'ev-thermal': {
    id: 'ev-thermal',
    severity: 'alarm',
    title: '特级预警 · 西区新能源超充站电池热失控',
    subtitle: '点位 L03-005 探测异常高温 94.5°C · 直流充电机紧急断电',
    targetSensorId: 'heat-ev-canopy',
    view: 'ev',
    firePos: [-90.6,1.13,313.65],
    sprinklerActive: true,
    steps: [
      { delay: 200, label: '超充棚顶双波段感温 L03-005 捕捉电池包热失控温升 (94.5°C)' },
      { delay: 850, label: '用传装置 UITD-SA01 上报新能源汽车火情并推送定位坐标' },
      { delay: 1650, label: '联动跳闸西区 600kW 液冷超充堆高压供电回路' },
      { delay: 2450, label: '室外消火栓环网主泵启动增压至 0.82 MPa，开启罩棚水幕降温' },
      { delay: 3250, label: '服务区微型消防站拉响声光预警，引导周边车辆紧急撤离' }
    ]
  },
  'ev-east': {
    id: 'ev-east',
    severity: 'alarm',
    title: '特级预警 · 东区新能源超充站电池热失控',
    subtitle: '点位 L03-006 探测异常高温 94.5°C · 直流充电机紧急断电',
    targetSensorId: 'heat-ev-east',
    view: 'evEast',
    firePos: [37.62,1.18,78.78],
    sprinklerActive: true,
    steps: [
      { delay: 200, label: '超充棚顶双波段感温 L03-006 捕捉电池包热失控温升 (94.5°C)' },
      { delay: 850, label: '用传装置 UITD-SA01 上报新能源汽车火情并推送定位坐标' },
      { delay: 1650, label: '联动跳闸东区 模拟充电设备高压供电回路' },
      { delay: 2450, label: '室外消火栓环网主泵启动增压至 0.82 MPa，开启罩棚水幕降温' },
      { delay: 3250, label: '服务区微型消防站拉响声光预警，引导周边车辆紧急撤离' }
    ]
  },
  'water-drop': {
    id: 'water-drop',
    severity: 'warning',
    title: '水系统故障 · 消火栓环网失压 / 水箱低液位',
    subtitle: '管网末端压力骤降至 0.12 MPa · 用传装置自动上报设施故障',
    targetSensorId: 'hydrant-pressure-node',
    view: 'hydrant',
    firePos: null,
    sprinklerActive: false,
    steps: [
      { delay: 200, label: '室外消火栓压力传感器 W-PR-08 监测到管网失压 (0.12 MPa)' },
      { delay: 900, label: '屋顶高位消防水箱液位触发低液位告警 (2.35 m)' },
      { delay: 1700, label: '用传装置 UITD-SA01 向本地演练平台上传【水系统故障】报文' },
      { delay: 2500, label: '屋顶稳压泵与补水电磁阀自动高频启动，持续向环网补压' },
      { delay: 3300, label: '自动派发运维检修工单至某服务区消防值班室移动端' }
    ]
  }
};

export class DigitalTwinEngine {
  constructor() {
    this.sensors = createInitialSensors();
    this.pumps = createInitialPumps();
    this.activeScenario = null;
    this.completedSteps = [];
    this.stepTimers = [];

    this.waterState = {
      roofLevel: 3.44,
      poolLevel: 4.14,
      hydrantPressure: 0.46,
      sprinklerPressure: 0.32,
      flowRate: 0.0,
      pipeBoost: false
    };

    this.pressureHistory = {
      hydrant: Array.from({ length: 36 }, () => 0.45 + (Math.random() - 0.5) * 0.02),
      sprinkler: Array.from({ length: 36 }, () => 0.32 + (Math.random() - 0.5) * 0.015)
    };

    this.uitdPing = 20;
    this.logs = [];
    this.listeners = new Set();

    this.pushLog('SYS', '用传装置 UITD-SA01-001 握手成功 · 本地演练平台', '40 40 01 00 02 01 1A 23 23');
    this.pushLog('HB', 'GB26875 心跳周期同步正常 (5G主链 + 光纤备链)', '40 40 02 00 06 00 00 23 23');
    this.pushLog('SYNC', `本地仿真已加载 ${this.sensors.length} 个消防点位`, '40 40 03 00 18 01 8E 23 23');
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event = 'tick', payload = null) {
    for (const fn of this.listeners) fn(event, payload, this);
  }

  pushLog(type, message, hex = null) {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    const frame = hex || this.generateHexFrame(type);
    this.logs.unshift({ ts, type, message, hex: frame });
    if (this.logs.length > 26) this.logs.pop();
    this.emit('log');
  }

  generateHexFrame(type) {
    const cmd = type === 'ALARM' ? '02 01' : type === 'FAULT' ? '02 04' : type === 'ACK' ? '03 01' : '06 00';
    const b1 = Math.floor(Math.random() * 255).toString(16).padStart(2, '0').toUpperCase();
    const b2 = Math.floor(Math.random() * 255).toString(16).padStart(2, '0').toUpperCase();
    return `40 40 ${cmd} 1F ${b1} ${b2} 23 23`;
  }

  triggerInspectCheck() {
    this.pushLog('ACK', '收到模拟远程查岗指令 -> 用传装置 0.4s 自动应答通过 [在岗]', '40 40 04 01 00 01 A7 23 23');
    this.emit('uitd-pulse', { color: 'cyan' });
  }

  triggerScenario(scenarioId) {
    const sc = SCENARIOS[scenarioId];
    if (!sc) return;

    this.resetSystem(true);
    this.activeScenario = sc;
    this.completedSteps = [];

    const target = this.sensors.find((s) => s.id === sc.targetSensorId);
    if (target) {
      target.status = sc.severity;
      if (sc.id === 'kitchen-heat') target.value = 78.6;
      if (sc.id === 'hall-smoke') target.value = 11.8;
      if (sc.id.startsWith('ev-')) target.value = 94.5;
      if (sc.id === 'water-drop') {
        target.value = 0.12;
        const roof = this.sensors.find((s) => s.id === 'roof-tank');
        if (roof) {
          roof.status = 'warning';
          roof.value = 2.35;
        }
      }
    }

    if (sc.severity === 'alarm') {
      this.pushLog('ALARM', `[火警上报] ${sc.title} -> 本地模拟接警端`, '40 40 02 01 FF 09 C4 23 23');
      this.waterState.pipeBoost = true;
    } else {
      this.pushLog('FAULT', `[设施故障] ${sc.title} -> 运维调度中心`, '40 40 02 04 08 12 9B 23 23');
    }

    sc.steps.forEach((step, idx) => {
      const t = setTimeout(() => {
        this.completedSteps.push(idx);
        if (sc.severity === 'alarm' && idx === 1) {
          this.pushLog('ACK', '本地演练平台回执确认 [接警单号 SA20261230-01]', '40 40 03 01 01 00 5F 23 23');
        }
        if (sc.severity === 'alarm' && idx >= 3) {
          this.activateFirePumps(sc.id);
        }
        if (sc.id === 'water-drop' && idx >= 3) {
          const jockey = this.pumps.find((p) => p.id === 'pump-jockey');
          if (jockey) {
            jockey.status = 'boost';
            jockey.statusText = '高频补压';
            jockey.rpm = 2850;
          }
        }
        this.emit('scenario-step', { scenario: sc, stepIndex: idx });
      }, step.delay);
      this.stepTimers.push(t);
    });

    this.emit('scenario-start', sc);
  }

  activateFirePumps(scenarioId) {
    const hydrantPump = this.pumps.find((p) => p.id === 'pump-hydrant-main');
    const sprinklerPump = this.pumps.find((p) => p.id === 'pump-sprinkler-main');
    const wetValve = this.pumps.find((p) => p.id === 'valve-wet');

    if (scenarioId === 'kitchen-heat' || scenarioId === 'hall-smoke') {
      if (sprinklerPump) {
        sprinklerPump.status = 'boost';
        sprinklerPump.statusText = '联动运行';
        sprinklerPump.rpm = 2920;
        sprinklerPump.pressure = 0.74;
      }
      if (wetValve) {
        wetValve.status = 'boost';
        wetValve.statusText = '压力开关动作';
        wetValve.pressure = 0.72;
      }
    }
    if (scenarioId === 'hall-smoke' || scenarioId.startsWith('ev-')) {
      if (hydrantPump) {
        hydrantPump.status = 'boost';
        hydrantPump.statusText = '高压供水';
        hydrantPump.rpm = 2960;
        hydrantPump.pressure = 0.82;
      }
    }
    this.emit('tick');
  }

  toggleManualPump(pumpId) {
    const p = this.pumps.find((x) => x.id === pumpId);
    if (!p) return;
    if (p.status === 'standby' || p.status === 'normal' || p.status === 'running') {
      p.status = 'boost';
      p.statusText = '远程启泵';
      p.rpm = 2900;
      this.waterState.pipeBoost = true;
      this.pushLog('SYS', `远程启动 [${p.name}] · 用传装置同步反馈启泵信号`);
    } else {
      p.status = p.id === 'pump-jockey' ? 'running' : 'standby';
      p.statusText = p.id === 'pump-jockey' ? '稳压运行' : '自动待命';
      p.rpm = p.id === 'pump-jockey' ? 1450 : 0;
      if (!this.activeScenario) this.waterState.pipeBoost = this.pumps.some(item=>item.status==='boost');
      this.pushLog('SYS', `远程复位 [${p.name}] 至自动待命状态`);
    }
    this.emit('tick');
  }

  resetSystem(silent = false) {
    this.stepTimers.forEach((t) => clearTimeout(t));
    this.stepTimers = [];
    this.activeScenario = null;
    this.completedSteps = [];

    this.sensors.forEach((s) => {
      s.status = 'normal';
      s.value = s.baseValue;
    });

    this.pumps = createInitialPumps();
    this.waterState = {
      roofLevel: 3.44,
      poolLevel: 4.14,
      hydrantPressure: 0.46,
      sprinklerPressure: 0.32,
      flowRate: 0.0,
      pipeBoost: false
    };

    if (!silent) {
      this.pushLog('SYS', '执行全系统一键消音复位 -> 用传装置上报恢复正常态', '40 40 05 00 00 01 11 23 23');
      this.emit('scenario-reset');
    }
  }

  tick() {
    this.uitdPing = Math.max(14, Math.min(36, Math.round(20 + (Math.random() - 0.5) * 10)));

    this.sensors.forEach((s) => {
      if (s.status === 'normal') {
        if (s.category === 'smoke') {
          s.value = +(s.baseValue + (Math.random() - 0.5) * 0.06).toFixed(2);
        } else if (s.category === 'heat') {
          s.value = +(s.baseValue + (Math.random() - 0.5) * 0.5).toFixed(1);
        } else if (s.id === 'uitd-hub') {
          s.value = this.uitdPing;
        }
      } else if (s.status === 'alarm') {
        if (s.category === 'heat') {
          s.value = +(s.value + (Math.random() - 0.45) * 1.4).toFixed(1);
          s.value = Math.max(72, Math.min(108, s.value));
        } else if (s.category === 'smoke') {
          s.value = +(s.value + (Math.random() - 0.45) * 0.6).toFixed(2);
          s.value = Math.max(9.5, Math.min(16.0, s.value));
        }
      }
    });

    const sc = this.activeScenario;
    if (sc && sc.severity === 'alarm') {
      const targetHydrant = sc.id.startsWith('ev-') ? 0.82 : 0.76;
      const targetSprinkler = 0.68;
      this.waterState.hydrantPressure += (targetHydrant - this.waterState.hydrantPressure) * 0.22 + (Math.random() - 0.5) * 0.02;
      this.waterState.sprinklerPressure += (targetSprinkler - this.waterState.sprinklerPressure) * 0.22 + (Math.random() - 0.5) * 0.02;
      this.waterState.flowRate += (34.5 - this.waterState.flowRate) * 0.25 + (Math.random() - 0.5) * 1.2;
      this.waterState.roofLevel = Math.max(2.95, this.waterState.roofLevel - 0.008);
      this.waterState.poolLevel = Math.max(3.80, this.waterState.poolLevel - 0.005);
    } else if (sc && sc.id === 'water-drop') {
      this.waterState.hydrantPressure += (0.12 - this.waterState.hydrantPressure) * 0.25 + (Math.random() - 0.5) * 0.01;
      this.waterState.sprinklerPressure += (0.14 - this.waterState.sprinklerPressure) * 0.25 + (Math.random() - 0.5) * 0.01;
      this.waterState.flowRate = +(4.2 + Math.random() * 0.8).toFixed(1);
      this.waterState.roofLevel += (2.35 - this.waterState.roofLevel) * 0.2;
    } else {
      const boosted = this.waterState.pipeBoost;
      const th = boosted ? 0.74 : 0.46;
      const ts = boosted ? 0.62 : 0.32;
      this.waterState.hydrantPressure += (th - this.waterState.hydrantPressure) * 0.2 + (Math.random() - 0.5) * 0.01;
      this.waterState.sprinklerPressure += (ts - this.waterState.sprinklerPressure) * 0.2 + (Math.random() - 0.5) * 0.008;
      this.waterState.flowRate = boosted ? +(18.4 + Math.random()).toFixed(1) : 0.0;
      this.waterState.roofLevel += (3.44 - this.waterState.roofLevel) * 0.1;
      this.waterState.poolLevel += (4.14 - this.waterState.poolLevel) * 0.1;
    }

    const roofS = this.sensors.find((s) => s.id === 'roof-tank');
    const poolS = this.sensors.find((s) => s.id === 'underground-pool');
    const hydS = this.sensors.find((s) => s.id === 'hydrant-pressure-node');
    const sprS = this.sensors.find((s) => s.id === 'sprinkler-end-node');
    if (roofS) roofS.value = +this.waterState.roofLevel.toFixed(2);
    if (poolS) poolS.value = +this.waterState.poolLevel.toFixed(2);
    if (hydS) hydS.value = +this.waterState.hydrantPressure.toFixed(2);
    if (sprS) sprS.value = +this.waterState.sprinklerPressure.toFixed(2);

    this.pressureHistory.hydrant.push(this.waterState.hydrantPressure);
    this.pressureHistory.hydrant.shift();
    this.pressureHistory.sprinkler.push(this.waterState.sprinklerPressure);
    this.pressureHistory.sprinkler.shift();

    if (Math.random() < 0.14 && !this.activeScenario) {
      this.pushLog('HB', `UITD 心跳回传正常 · 延迟 ${this.uitdPing}ms · 管网 ${this.waterState.hydrantPressure.toFixed(2)}MPa`);
    }

    this.emit('tick');
  }
}
