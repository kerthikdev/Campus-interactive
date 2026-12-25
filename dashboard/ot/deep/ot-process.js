// Hand-built walkthroughs for Course 1 · Section 2: "Physical Processes & Control Loops".
// Every sub-section plays on one water-tank scene. Values are illustrative teaching numbers.

const edge = (from, to, label, style) => ({ from, to, route: 'straight', heads: 'end', ...(label ? { label } : {}), ...(style ? { style } : {}) });
const transfer = (path, label, kind = 'request', labelAt = 0.5) => ({ path, kind, dur: 4800, period: 6500, count: 1, label, labelAt });
const L = (level, note = '') => `Tank · ${level}%${note}`;

export const nodes = {
  tank: { kind: 'otTank', x: 0, y: 0, label: 'Tank · 32%', sub: 'process', labelOffset: 79 },
  sensor: { kind: 'otSensor', x: 0, y: 0, label: 'LT-101', sub: 'level transmitter', labelOffset: 78 },
  plc: { kind: 'otPLC', x: 0, y: 0, label: 'LIC-101', sub: 'PLC level control', labelOffset: 76 },
  valve: { kind: 'otValve', x: 0, y: 0, label: 'LV-101', sub: 'CLOSED', labelOffset: 64 },
  hmi: { kind: 'client', x: 0, y: 0, label: 'Operator HMI', sub: 'control room', labelOffset: 70 },
  outlet: { kind: 'otValve', x: 0, y: 0, label: 'Town demand', sub: 'outflow', labelOffset: 64 },
  lshh: { kind: 'otSensor', x: 0, y: 0, label: 'LSHH-101', sub: 'high-high switch', labelOffset: 78 },
  sis: { kind: 'otPLC', x: 0, y: 0, label: 'Safety PLC', sub: 'independent trip', labelOffset: 76 },
};

export const layout = {
  wide: {
    plc: [0, -170], sensor: [-270, 30], valve: [270, 30], tank: [0, 230],
    hmi: [270, -370], sis: [560, -170], lshh: [560, 330], outlet: [270, 330],
  },
  compact: {
    hmi: [115, -600], sis: [250, -380],
    plc: [0, -380], sensor: [-115, -150], valve: [115, -150], tank: [0, 80],
    lshh: [250, 330], outlet: [115, 310],
  },
};

const LOOP = ['tank', 'sensor', 'plc', 'valve'];
const loopEdges = () => [edge('tank', 'sensor'), edge('sensor', 'plc', '4–20 mA'), edge('plc', 'valve'), { ...edge('valve', 'tank', 'WATER IN'), labelAt: 0.68 }];

export const beats = {
  // 1 · Process Variables
  0: [
    {
      short: 'What a PV is', title: 'A process variable is what you measure',
      fx: [{ t: 'gauge', node: 'tank', value: 0.32, tone: 'blue', text: 'PV 32%', info: 'The process variable: the level LT-101 measures right now' }],
      show: ['tank', 'sensor'], edges: [edge('tank', 'sensor')], flows: [transfer(['tank', 'sensor'], 'PV = 32%', 'response')],
      body: 'A process variable (PV) is any measurable property of the process that matters for running it: tank level, line pressure, flow rate, temperature, speed or pH. In this tank the PV is the water level, and LT-101 measures it continuously.',
      callout: 'The PV is “where the process is right now.”',
      example: 'Common PVs and units: level (% or m) · pressure (bar) · flow (m³/h) · temperature (°C) · pH',
      tag: 'Process variable', tankLevel: 32, valveState: 'CLOSED', labels: { tank: L(32) },
    },
    {
      short: 'Measurement integrity', title: 'Every decision depends on the measurement',
      fx: [{ t: 'check', node: 'sensor', text: 'calibrated' }],
      show: ['tank', 'sensor', 'plc'], edges: [edge('tank', 'sensor'), edge('sensor', 'plc', '4–20 mA')], flows: [transfer(['sensor', 'plc'], '9.12 mA = 32%')],
      body: 'The transmitter sends the PV to the controller, typically as a 4–20 mA signal scaled to 0–100%. If the measurement drifts, is miscalibrated or is tampered with, the controller makes the wrong decision with total confidence. Measurement integrity is a safety and a security property.',
      callout: 'If the measurement is wrong, every decision after it is wrong.',
      example: 'Scaling: 4 mA = 0% · 20 mA = 100% · 4 + 0.32 × 16 = 9.12 mA = 32%',
      tag: 'Measurement', tankLevel: 32, valveState: 'CLOSED', labels: { tank: L(32) },
    },
    {
      short: 'Reading tags', title: 'Read the loop from its instrument tags',
      fx: [{ t: 'doc', node: 'sensor', text: 'LT-101' }],
      show: LOOP, edges: loopEdges(), flows: [transfer(['sensor', 'plc', 'valve'], 'loop 101', 'request', 0.35)],
      body: 'Every instrument has a tag (ISA-5.1 style). The first letter is the measured variable: L level, F flow, P pressure, T temperature. The next letters are the function: T transmitter, I indicator, C controller, V valve, S switch, A alarm, H high. Tags that share a number belong to the same loop — so you can read a P&ID or an HMI screen and know what each device does.',
      callout: 'Same number, same loop: LT-101 measures, LIC-101 controls, LV-101 acts.',
      example: 'LT level transmitter · LIC level indicating controller · LV level valve · LSHH level switch high-high · FT-205 flow transmitter',
      tag: 'Instrument tags', tankLevel: 32, valveState: 'CLOSED', labels: { tank: L(32) }, subs: { sensor: 'L = level · T = transmitter', plc: 'I = indicate · C = control', valve: 'V = valve' },
    },
  ],
  // 2 · Setpoints
  1: [
    {
      short: 'The target', title: 'The setpoint is the target value',
      fx: [{ t: 'gauge', node: 'plc', value: 0.6, tone: 'blue', text: 'SP 60%', info: 'The setpoint stored in the controller: the level it should hold' }],
      show: ['tank', 'sensor', 'plc', 'hmi'], edges: [edge('tank', 'sensor'), edge('sensor', 'plc'), edge('hmi', 'plc', 'SP')],
      flows: [transfer(['hmi', 'plc'], 'SP = 60%')],
      body: 'The setpoint (SP) is the value the process should hold. An operator types it on the HMI, or a recipe sets it, and it is stored in the controller’s memory. Here the operator asks for the tank to be held at 60%.',
      callout: 'SP is where we want to be; PV is where we are.',
      example: 'HMI entry: LIC-101 setpoint 60% → written to the PLC',
      tag: 'Setpoint', tankLevel: 32, valveState: 'CLOSED', labels: { tank: L(32), hmi: 'HMI · SP 60%' },
    },
    {
      short: 'Error', title: 'The error drives the controller',
      fx: [{ t: 'counter', node: 'plc', value: 28, tone: 'amber', text: 'error % (SP − PV)', info: 'SP 60% − PV 32% = +28%' }],
      show: ['tank', 'sensor', 'plc', 'hmi'], edges: [edge('tank', 'sensor'), edge('sensor', 'plc'), edge('hmi', 'plc', 'SP')],
      flows: [transfer(['sensor', 'plc'], 'PV = 32%', 'response')],
      body: 'The controller subtracts the PV from the SP. The difference is the error, and everything the controller does is aimed at shrinking it. Note the security angle: a setpoint is just a number in PLC memory — anyone who can write that value can change what the plant is trying to do.',
      callout: 'Error = SP − PV. Writable setpoints are a target for attackers.',
      example: 'SP 60% − PV 32% = error +28% → the controller must add water',
      tag: 'Error', tankLevel: 32, valveState: 'CLOSED', labels: { tank: L(32), plc: 'LIC-101 · error +28%', hmi: 'HMI · SP 60%' },
    },
    {
      short: 'Setpoint limits', title: 'Engineered limits stop unsafe setpoints',
      fx: [{ t: 'deny', node: 'plc', at: 3000, text: 'max 80%' }],
      show: ['tank', 'sensor', 'plc', 'hmi'], edges: [edge('tank', 'sensor'), edge('sensor', 'plc'), edge('hmi', 'plc', 'SP', 'hot')],
      flows: [transfer(['hmi', 'plc'], 'SP = 98%', 'fail')],
      reveal: [{ after: 3600, flows: [transfer(['plc', 'hmi'], 'rejected · max 80%', 'response')], labels: { tank: L(32), plc: 'LIC-101 · SP 60% kept', hmi: 'HMI · SP 98% ✕' } }],
      body: 'Good engineering puts limits on every writable setpoint: the HMI only accepts 10–80%, and the PLC logic clamps or rejects anything outside that range. Limits protect against typing mistakes — and against an attacker who writes a dangerous value straight to the controller, bypassing the HMI. Changes to setpoints and limits should also be logged.',
      callout: 'Limit setpoints in the PLC, not only on the screen — and log every change.',
      example: 'LIC-101 SP high limit 80% · low limit 10% · write of 98% → rejected and logged',
      tag: 'Setpoint limits', tankLevel: 32, valveState: 'CLOSED', labels: { tank: L(32), hmi: 'HMI · SP 98%?' },
    },
  ],
  // 3 · Open-Loop vs Closed-Loop
  2: [
    {
      short: 'Open loop', title: 'Open loop: act without checking the result',
      fx: [{ t: 'clock', node: 'plc', text: 'runs blind' }],
      show: ['tank', 'plc', 'valve', 'outlet'], edges: [edge('plc', 'valve'), { ...edge('valve', 'tank', 'WATER IN'), labelAt: 0.68 }, edge('tank', 'outlet')],
      flows: [transfer(['plc', 'valve'], 'OPEN 10 min')],
      reveal: [{ after: 3400, tankLevel: 88, labels: { tank: L(88, ' ⚠') } }],
      body: 'An open-loop controller acts on a fixed plan, such as “open the valve for ten minutes”, without measuring what happens. If town demand is lower than expected, the tank overfills; if it is higher, the tank runs low. Nothing notices or corrects the difference.',
      callout: 'Open loop has no feedback, so it cannot correct itself.',
      example: 'Timer logic: open LV-101 for 10 min at 06:00 — regardless of the actual level',
      tag: 'Open loop', tankLevel: 40, valveState: 'OPEN', labels: { tank: L(40) },
    },
    {
      short: 'Closed loop', title: 'Closed loop: measure, then correct',
      fx: [{ t: 'pulse', node: 'sensor', text: 'feedback' }],
      show: LOOP, edges: loopEdges(), flows: [transfer(['sensor', 'plc'], 'PV 60%', 'response')],
      reveal: [{ after: 3200, flows: [transfer(['plc', 'valve'], 'CLOSE')], valveState: 'CLOSED' }],
      body: 'A closed-loop controller uses feedback. LT-101 reports the actual level, the controller compares it with the setpoint, and the valve is adjusted until they match. Whatever the demand does, the loop keeps correcting. Almost all industrial control is closed-loop.',
      callout: 'Feedback lets the loop adapt to whatever the process does.',
      example: 'PV reaches SP 60% → controller closes LV-101 → level holds',
      tag: 'Closed loop', tankLevel: 60, valveState: 'OPEN', labels: { tank: L(60) },
    },
  ],
  // 4 · The Control Loop
  3: [
    {
      short: 'Four parts', title: 'Every loop has four parts',
      fx: [{ t: 'gear', node: 'plc', text: 'controller' }],
      show: LOOP, edges: [edge('tank', 'sensor', 'measure'), edge('sensor', 'plc', 'compare'), edge('plc', 'valve', 'decide'), edge('valve', 'tank', 'act')],
      flows: [transfer(['tank', 'sensor', 'plc', 'valve'], 'one cycle', 'request', 0.55)],
      body: 'A control loop has a sensor that measures the PV, a controller that compares it with the SP and calculates an output, a final control element — usually a valve — that acts, and the process that responds. The response is measured again, closing the loop.',
      callout: 'Measure → compare → decide → act → the process responds → measure again.',
      example: 'Loop 101 by ISA tag: LT-101 (transmitter) → LIC-101 (controller) → LV-101 (valve) → tank',
      tag: 'Control loop', tankLevel: 45, valveState: 'OPEN', labels: { tank: L(45) },
    },
    {
      short: 'Disturbances', title: 'Loops exist to reject disturbances',
      fx: [{ t: 'drop', node: 'outlet', text: 'outflow 40 → 90 m³/h', info: 'The disturbance: demand pulls more water out of the tank' }],
      show: [...LOOP, 'outlet'], edges: [...loopEdges(), { ...edge('tank', 'outlet', 'demand ↑'), labelAt: 0.66 }],
      flows: [transfer(['tank', 'outlet'], 'morning demand', 'response')],
      reveal: [{ after: 3600, flows: [{ ...transfer(['sensor', 'plc', 'valve'], 'level falling → open more'), labelAt: 0.32 }], valveState: 'OPEN 80%' }],
      body: 'At 7 a.m. the town starts showering and demand jumps. That change is a disturbance: something outside the controller’s control that pushes the PV away from the SP. The loop sees the level falling and opens the valve further to compensate.',
      callout: 'A good loop holds the PV steady despite disturbances.',
      example: 'Disturbance: outflow rises from 40 to 90 m³/h → PV drops → controller output rises',
      tag: 'Disturbance', tankLevel: 52, valveState: 'OPEN 45%', labels: { tank: L(52) },
    },
  ],
  // 5 · On/Off Control and Hysteresis
  4: [
    {
      short: 'One switch point', title: 'On/off control with one switch point chatters',
      fx: [{ t: 'bolt', node: 'valve', text: 'ON/OFF' }],
      show: LOOP, edges: loopEdges(), flows: [transfer(['plc', 'valve'], 'OPEN')],
      reveal: [{ after: 2200, flows: [transfer(['plc', 'valve'], 'CLOSE')], valveState: 'CLOSED' }, { after: 4400, flows: [transfer(['plc', 'valve'], 'OPEN')], valveState: 'OPEN' }],
      body: 'The simplest controller switches the valve fully open or fully closed, like a home thermostat. With a single switch point at 50%, the level hovers around 50% and the valve opens and closes every few seconds. This “chatter” wears out valves, relays and pumps.',
      callout: 'One threshold means rapid on/off cycling.',
      example: 'Single threshold 50%: 49.9% → OPEN · 50.1% → CLOSE · repeats every few seconds',
      tag: 'On/off control', tankLevel: 50, valveState: 'OPEN', labels: { tank: L(50) },
    },
    {
      short: 'Hysteresis', title: 'Hysteresis: separate start and stop points',
      fx: [{ t: 'gauge', node: 'tank', value: 0.7, tone: 'blue', text: 'band 35–70%', info: 'Start filling below 35%, stop at 70%' }],
      show: LOOP, edges: loopEdges(), flows: [transfer(['sensor', 'plc'], '35% → start', 'response')],
      reveal: [{ after: 3400, tankLevel: 70, flows: [transfer(['plc', 'valve'], 'CLOSE at 70%')], valveState: 'CLOSED', labels: { tank: L(70) } }],
      body: 'Hysteresis (a deadband) uses two thresholds: start filling below 35%, stop at 70%. Between them the valve keeps its last state, so it switches only twice per cycle. Most tank fills, sump pumps and compressors use on/off control with hysteresis.',
      callout: 'Hysteresis trades a wider band for far less wear.',
      example: 'Start < 35% · stop ≥ 70% · deadband = 35 percentage points',
      tag: 'Hysteresis', tankLevel: 35, valveState: 'OPEN', labels: { tank: L(35) },
    },
  ],
  // 6 · PID Control in Plain Terms
  5: [
    {
      short: 'Throttling', title: 'A control valve can open part-way',
      fx: [{ t: 'gauge', node: 'valve', value: 0.42, tone: 'blue', text: 'valve 42%', info: 'Controller output 42% → about 10.7 mA → valve 42% open' }],
      show: LOOP, edges: loopEdges(), flows: [transfer(['plc', 'valve'], 'output 42%')],
      body: 'Instead of slamming fully open or closed, a control valve with a positioner can sit at any opening from 0 to 100%. The controller calculates exactly how far to open it every scan. This lets the level sit smoothly on the setpoint instead of bouncing between two thresholds.',
      callout: 'Modulating control holds the PV on the setpoint smoothly.',
      example: 'Controller output 42% → 10.7 mA to the positioner → valve 42% open',
      tag: 'Modulating control', tankLevel: 58, valveState: 'OPEN 42%', labels: { tank: L(58) },
    },
    {
      short: 'P, I and D', title: 'PID: present, past and future error',
      fx: [{ t: 'gear', node: 'plc', text: 'P + I', info: 'The controller computes the error (SP 60% − PV 58% = 2%) and applies P and I action' }],
      show: LOOP, edges: loopEdges(), flows: [transfer(['sensor', 'plc'], 'PV 58%', 'response')],
      body: 'PID control combines three actions. Proportional responds to the error now — bigger error, bigger correction. Integral adds up past error, removing the small steady offset P leaves behind. Derivative reacts to how fast the error is changing, damping overshoot. Level loops often use only P and I.',
      callout: 'P reacts to now, I to the past, D to the trend.',
      example: 'Output = Kp·e + Ki·∫e dt + Kd·de/dt',
      tag: 'PID', tankLevel: 58, valveState: 'OPEN 46%', labels: { tank: L(58), plc: 'LIC-101 · PI' },
    },
    {
      short: 'Tuning', title: 'Tuning decides how the loop behaves',
      fx: [{ t: 'pulse', node: 'plc', text: 'tuning' }],
      show: LOOP, edges: loopEdges(), flows: [transfer(['plc', 'valve'], 'OPEN 90%')],
      reveal: [{ after: 2400, flows: [transfer(['plc', 'valve'], 'OPEN 5%')], valveState: 'OPEN 5%', tankLevel: 54 }, { after: 4800, flows: [transfer(['plc', 'valve'], 'OPEN 90%')], valveState: 'OPEN 90%', tankLevel: 66 }],
      body: 'Gains that are too aggressive make the loop oscillate; gains that are too timid make it sluggish. Tuning parameters live in the controller and can be changed over the network. An attacker who quietly detunes a loop can cause oscillation, poor quality and equipment wear without tripping a single alarm.',
      callout: 'Tuning values are configuration — protect and monitor them like logic.',
      example: 'Detuned loop: valve swings 90% ↔ 5% every minute; level oscillates 54–66%',
      tag: 'Tuning', tankLevel: 66, valveState: 'OPEN 90%', labels: { tank: L(60, ' ↕') },
    },
  ],
  // 7 · Continuous, Batch and Discrete Processes
  6: [
    {
      short: 'Continuous', title: 'Continuous processes never stop',
      fx: [{ t: 'drop', node: 'tank', text: 'non-stop' }],
      show: ['valve', 'tank', 'outlet'], edges: [edge('valve', 'tank', 'IN'), edge('tank', 'outlet', 'OUT')],
      flows: [transfer(['valve', 'tank', 'outlet'], 'flows 24/7')],
      body: 'In a continuous process material flows in and out without interruption — water treatment, refineries, power stations, chemical plants. Stopping and restarting can take hours or days, can be dangerous, and can damage equipment, so downtime is extremely expensive.',
      callout: 'Continuous plants measure downtime in lost hours and real risk.',
      example: 'Examples: water supply · refinery · power station · paper mill',
      tag: 'Continuous', tankLevel: 60, valveState: 'OPEN 40%', labels: { tank: L(60) },
    },
    {
      short: 'Batch', title: 'Batch processes follow a recipe',
      fx: [{ t: 'clock', node: 'tank', text: 'batch steps' }],
      show: LOOP, edges: loopEdges(), flows: [transfer(['plc', 'valve'], 'step 1: FILL')],
      reveal: [{ after: 3400, labels: { tank: 'Batch · step 2 HEAT' }, valveState: 'CLOSED', flows: [{ ...transfer(['plc', 'valve'], 'CLOSE · fill done'), labelAt: 0.66 }] }],
      body: 'A batch process makes a fixed quantity through ordered steps: fill, heat, mix, hold, drain. Pharmaceuticals, food, beverages and specialty chemicals work this way. Recipes and batch records are governed by the ISA-88 standard and, in regulated industries, must be protected from unauthorised change.',
      callout: 'In batch, the recipe is the crown jewel.',
      example: 'Recipe: FILL to 60% → HEAT to 75 °C → MIX 20 min → DRAIN',
      tag: 'Batch', tankLevel: 60, valveState: 'OPEN', labels: { tank: 'Batch · step 1 FILL' },
    },
    {
      short: 'Discrete', title: 'Discrete manufacturing makes countable items',
      fx: [{ t: 'counter', node: 'plc', value: 400, tone: 'blue', text: 'bottles / min' }],
      show: ['plc', 'hmi'], edges: [edge('plc', 'hmi')],
      flows: [transfer(['plc', 'hmi'], '1,204 units', 'response')],
      body: 'Discrete manufacturing produces individual items on lines: cars, phones, bottles, packages. PLCs coordinate motors, robots and conveyors in fast sequences. A line can usually stop and restart quickly, but every minute stopped is lost output — which is why ransomware hits manufacturers hard.',
      callout: 'The process type shapes what “safe downtime” means.',
      example: 'Bottling line: 400 bottles/min · stop cost = lost output, not a hazardous restart',
      tag: 'Discrete', tankLevel: 60, valveState: 'CLOSED', labels: { plc: 'Line PLC', hmi: 'HMI · 1,204 units' }, subs: { plc: 'conveyors · robots' },
    },
  ],
  // 8 · Interlocks and Permissives
  7: [
    {
      short: 'Permissive', title: 'A permissive must be true before an action',
      fx: [{ t: 'check', node: 'plc', text: 'permissive' }],
      show: ['tank', 'plc', 'valve', 'hmi'], edges: [edge('hmi', 'plc', 'request OPEN'), edge('plc', 'valve'), edge('valve', 'tank')],
      flows: [transfer(['hmi', 'plc'], 'OPEN?')],
      reveal: [{ after: 3200, flows: [transfer(['plc', 'valve'], 'permitted → OPEN')], valveState: 'OPEN' }],
      body: 'A permissive is a condition that must be satisfied before an action is allowed. Here the inlet valve may open only if the tank is not isolated for maintenance and the supply pressure is healthy. If either check fails, the operator’s request is refused.',
      callout: 'Permissives say “not yet” until conditions are safe.',
      example: 'Permit LV-101 OPEN = NOT maintenance_lockout AND supply_pressure_ok',
      tag: 'Permissive', tankLevel: 40, valveState: 'CLOSED', labels: { tank: L(40) },
    },
    {
      short: 'Interlock', title: 'An interlock forces a safe state',
      fx: [{ t: 'lock', node: 'valve', text: 'interlock' }],
      show: ['tank', 'sensor', 'plc', 'valve', 'hmi'], edges: [edge('tank', 'sensor'), edge('sensor', 'plc'), edge('hmi', 'plc', 'OPEN', 'hot'), edge('plc', 'valve')],
      flows: [transfer(['sensor', 'plc'], 'PV 90%', 'response')],
      reveal: [{ after: 3200, flows: [{ ...transfer(['plc', 'valve'], 'INTERLOCK → CLOSE'), labelAt: 0.66 }], valveState: 'CLOSED · interlocked' }],
      body: 'An interlock stops or reverses an action when a condition becomes unsafe — even if an operator asks for it. At 90% the PLC forces the inlet valve closed and ignores the HMI’s OPEN command. Interlocks live in PLC logic, so an attacker who changes that logic can silently remove them. That is why logic changes must be monitored.',
      callout: 'Interlocks override people — and attackers target them.',
      example: 'IF LT-101 ≥ 90% THEN force LV-101 CLOSED (overrides operator)',
      tag: 'Interlock', tankLevel: 90, valveState: 'OPEN', labels: { tank: L(90) },
    },
  ],
  // 9 · Alarms and Trips
  8: [
    {
      short: 'Alarm', title: 'An alarm asks a person to act',
      fx: [{ t: 'alarm', node: 'hmi', text: 'HIGH LEVEL' }],
      show: ['tank', 'sensor', 'plc', 'valve', 'hmi'], edges: [edge('tank', 'sensor'), edge('sensor', 'plc'), edge('plc', 'hmi', 'ALARM'), edge('plc', 'valve')],
      flows: [transfer(['plc', 'hmi'], 'LAH-101 HIGH', 'fail')],
      body: 'At 85% the PLC raises a high-level alarm on the HMI. An alarm tells the operator something is abnormal and needs a response within a defined time. Too many nuisance alarms create alarm fatigue, and operators start ignoring them — a weakness an attacker can exploit to hide a real problem.',
      callout: 'Alarms inform people; they do not act by themselves.',
      example: 'LAH-101: level alarm high at 85% · operator response: check inflow, reduce setpoint',
      tag: 'Alarm', tankLevel: 85, valveState: 'OPEN 20%', labels: { tank: L(85), hmi: 'HMI · ⚠ HIGH LEVEL' },
    },
    {
      short: 'Trip', title: 'A trip acts automatically and independently',
      fx: [{ t: 'alarm', node: 'sis', text: 'TRIP' }],
      show: ['tank', 'plc', 'valve', 'hmi', 'lshh', 'sis'], edges: [edge('tank', 'lshh'), edge('lshh', 'sis', 'hard-wired'), edge('sis', 'valve', 'TRIP'), edge('plc', 'valve'), edge('plc', 'hmi')],
      flows: [transfer(['lshh', 'sis', 'valve'], 'HIGH-HIGH → TRIP', 'fail', 0.45)],
      reveal: [{ after: 4400, valveState: 'TRIPPED CLOSED' }],
      body: 'If the level still rises to 95%, an independent high-high switch, LSHH-101, signals a separate safety PLC that closes the valve no matter what the control PLC is doing. Separate sensor, separate logic, separate action: if control fails or is compromised, protection still works.',
      callout: 'Trips act on their own — keep them independent from control.',
      example: 'LSHH-101 at 95% → safety PLC → LV-101 TRIPPED CLOSED (independent of LIC-101)',
      tag: 'Trip / safety function', tankLevel: 95, valveState: 'OPEN 20%', labels: { tank: L(95, ' ⚠') },
    },
  ],
  // 10 · Manual and Automatic Modes
  9: [
    {
      short: 'Automatic', title: 'Automatic: the controller drives the valve',
      fx: [{ t: 'gear', node: 'plc', text: 'AUTO' }],
      show: [...LOOP, 'hmi'], edges: [...loopEdges(), edge('plc', 'hmi')],
      flows: [transfer(['plc', 'hmi'], 'AUTO · SP 60%', 'response')],
      body: 'In automatic mode the controller calculates the valve output itself, using the PV and setpoint. This is the normal running state for almost every loop in a plant.',
      callout: 'AUTO is normal: the controller is in charge.',
      example: 'LIC-101 AUTO · SP 60% · PV 60% · OUT 38%',
      tag: 'Automatic', tankLevel: 60, valveState: 'OPEN 38%', labels: { tank: L(60), hmi: 'HMI · AUTO' },
    },
    {
      short: 'Manual', title: 'Manual: the operator sets the output',
      fx: [{ t: 'people', node: 'hmi', count: 1, text: 'operator' }],
      show: [...LOOP, 'hmi'], edges: [edge('tank', 'sensor'), edge('sensor', 'plc'), edge('hmi', 'plc', 'MANUAL 30%'), edge('plc', 'valve')],
      flows: [transfer(['hmi', 'plc', 'valve'], 'MAN · OUT 30%')],
      body: 'In manual mode the operator sets the valve opening directly and the controller stops correcting. It is used for start-up, troubleshooting and maintenance. A loop left in manual no longer protects the setpoint, and an unexpected switch to manual — or a mode change nobody requested — is a strong signal worth investigating.',
      callout: 'Unexpected mode changes are both an operational and a security alarm.',
      example: 'LIC-101 MAN · OUT 30% (operator) · PV drifting — controller not correcting',
      tag: 'Manual', tankLevel: 52, valveState: 'OPEN 30%', labels: { tank: L(52), hmi: 'HMI · MANUAL' },
    },
  ],
  // 11 · Recap: Filling a Tank Safely
  10: [
    {
      short: 'The whole loop', title: 'Recap: one tank, every idea',
      fx: [{ t: 'radar', node: 'sensor', tone: 'blue' }, { t: 'gear', node: 'plc' }],
      show: [...LOOP, 'hmi', 'outlet'], edges: [...loopEdges(), edge('plc', 'hmi'), edge('tank', 'outlet')],
      flows: [transfer(['tank', 'sensor', 'plc', 'valve'], 'closed loop', 'request', 0.55)],
      body: 'LT-101 measures the PV. The operator sets the SP on the HMI. LIC-101 calculates the error and runs PI control in automatic, opening LV-101 just enough to match town demand. Permissives and interlocks in the logic block unsafe actions, and alarms warn the operator before limits are reached.',
      callout: 'Measure, compare, decide, act — with rules and warnings built in.',
      example: 'PV 60% · SP 60% · AUTO · OUT 38% · no alarms',
      tag: 'Recap', tankLevel: 60, valveState: 'OPEN 38%', labels: { tank: L(60), hmi: 'HMI · AUTO · SP 60%' },
    },
    {
      short: 'Layers of protection', title: 'Recap: layers that keep the tank safe',
      fx: [{ t: 'layers', node: 'tank', count: 4 }],
      show: [...LOOP, 'hmi', 'lshh', 'sis'], edges: [...loopEdges(), edge('plc', 'hmi', 'alarm'), edge('tank', 'lshh'), edge('lshh', 'sis'), edge('sis', 'valve', 'trip')],
      flows: [transfer(['lshh', 'sis', 'valve'], 'last line of defence', 'fail', 0.45)],
      body: 'Safety comes in layers: the control loop keeps the level normal; alarms bring in the operator; interlocks block unsafe commands; an independent safety trip acts if everything else fails. An attacker has to defeat several of these layers to cause harm — and your job in OT security is to make sure they cannot.',
      callout: 'Control → alarm → interlock → independent trip. Protect every layer.',
      example: 'Normal 35–70% · alarm 85% · interlock 90% · trip 95% (illustrative limits)',
      tag: 'Defence in depth', tankLevel: 60, valveState: 'OPEN 38%', labels: { tank: L(60) },
    },
  ],
};
