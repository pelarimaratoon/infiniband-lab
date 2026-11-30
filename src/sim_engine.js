// Stateful NVIDIA InfiniBand Fabric, OpenSM, OFED & MLNX-OS CLI Simulator Engine
(function(){
const clone = o => JSON.parse(JSON.stringify(o));

const DEFAULT_OPENSM_CONF = `# /etc/opensm/opensm.conf — MLNX_OFED OpenSM Configuration
guid 0x0
routing_engine ftree
lmc 0
root_guid_file /etc/opensm/ib-osm-roots.cfg
ar_mode 0
enable_ar_by_device_cap FALSE
ar_transport_mask 0x000A
ar_sl_mask 0x01
partition_config_file /etc/opensm/partitions.conf
qos FALSE
qos_max_vls 4
qos_policy_file /etc/opensm/qos-policy.conf
qos_sl2vl 0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,15
qos_vlarb_high 0:64,1:64,2:64,3:64
`;

const DEFAULT_PARTITIONS_CONF = `# /etc/opensm/partitions.conf
Default=0x7fff, ipoib : ALL=full;
`;

const DEFAULT_QOS_POLICY = `# /etc/opensm/qos-policy.conf
port-groups
  port-group
    name: FinCorp
    port-guid: 0x0002c90300f97611
    port-guid: 0x0002c90300409251
  end-port-group
  port-group
    name: BioGen
    port-guid: 0xb8599f0300e95860
    port-guid: 0xb8599f0300e95870
  end-port-group
  port-group
    name: MediaCo
    port-guid: 0x248a070300769e81
    port-guid: 0x0002c90300f97661
  end-port-group
end-port-groups

qos-levels
  qos-level
    name: FinCorp-Level
    sl: 0
  end-qos-level
  qos-level
    name: BioGen-Level
    sl: 1
  end-qos-level
  qos-level
    name: MediaCo-Level
    sl: 2
  end-qos-level
end-qos-levels

qos-match-rules
  qos-match-rule
    name: FinCorp-rule
    source: FinCorp
    destination: FinCorp
    qos-level-name: FinCorp-Level
  end-qos-match-rule
  qos-match-rule
    name: BioGen-rule
    source: BioGen
    destination: BioGen
    qos-level-name: BioGen-Level
  end-qos-match-rule
  qos-match-rule
    name: MediaCo-rule
    source: MediaCo
    destination: MediaCo
    qos-level-name: MediaCo-Level
  end-qos-match-rule
end-qos-match-rules
`;

const DEFAULT_ROOTS_CFG = `# Core/spine switches
0x0002c90200425380
0x506b4b0300599750
`;

function newFabric(opts){
  opts = opts || {};
  const f = {
    smRunning: true,
    smMaster: 'ubuntu1',
    smPid: 4821,
    ofedVersion: 'MLNX_OFED_LINUX-24.07-0.6.1.0 (OFED-24.07-0.6.1)',
    files: {
      '/etc/opensm/opensm.conf': DEFAULT_OPENSM_CONF,
      '/etc/opensm/partitions.conf': DEFAULT_PARTITIONS_CONF,
      '/etc/opensm/qos-policy.conf': DEFAULT_QOS_POLICY,
      '/etc/opensm/ib-osm-roots.cfg': DEFAULT_ROOTS_CFG
    },
    hosts: {
      ubuntu1:   { name:'ubuntu1',   ip:'192.168.0.48',  dev:'mlx5_0', mst:'/dev/mst/mt4129_pciconf0', ca:'MT4129', fw:'28.41.1000', rate:40,  speed:'4x QDR', nodeGuid:'0x0002c90300f97610', portGuid:'0x0002c90300f97611', sysGuid:'0x0002c90300f97613', baseLid:1,  leaf:'leaf01', leafPort:2, rawBer:'1.4e-14', effBer:'0.0E+00', cable:'Passive Copper (DAC) 3m', linkUp:true, vpiMode:'IB(1)' },
      ubuntu2:   { name:'ubuntu2',   ip:'192.168.0.219', dev:'mlx5_0', mst:'/dev/mst/mt4129_pciconf0', ca:'MT4129', fw:'28.41.1000', rate:40,  speed:'4x QDR', nodeGuid:'0x0002c90300409250', portGuid:'0x0002c90300409251', sysGuid:'0x0002c90300409253', baseLid:2,  leaf:'leaf02', leafPort:2, rawBer:'2.1e-14', effBer:'0.0E+00', cable:'Passive Copper (DAC) 3m', linkUp:true, vpiMode:'IB(1)' },
      ubuntu3:   { name:'ubuntu3',   ip:'192.168.0.220', dev:'mlx4_0', mst:'/dev/mst/mt4099_pciconf0', ca:'MT4099', fw:'2.36.5150',  rate:40,  speed:'4x QDR', nodeGuid:'0x248a070300769e80', portGuid:'0x248a070300769e81', sysGuid:'0x248a070300769e83', baseLid:3,  leaf:'leaf01', leafPort:6, rawBer:'4.0e-13', effBer:'0.0E+00', cable:'Passive Copper (DAC) 1m', linkUp:true, vpiMode:'IB(1)' },
      gpu01:     { name:'gpu01',     ip:'192.168.0.101', dev:'mlx5_0', mst:'/dev/mst/mt4129_pciconf0', ca:'MT4129', fw:'28.41.1000', rate:400, speed:'4x NDR', nodeGuid:'0xb8599f0300e95860', portGuid:'0xb8599f0300e95860', sysGuid:'0xb8599f0300e95863', baseLid:8,  leaf:'leaf01', leafPort:4, rawBer:'1.1e-15', effBer:'0.0E+00', cable:'Active Optical (AOC) 15m', linkUp:true, vpiMode:'IB(1)' },
      gpu02:     { name:'gpu02',     ip:'192.168.0.102', dev:'mlx5_0', mst:'/dev/mst/mt4129_pciconf0', ca:'MT4129', fw:'28.41.1000', rate:400, speed:'4x NDR', nodeGuid:'0xb8599f0300e95870', portGuid:'0xb8599f0300e95870', sysGuid:'0xb8599f0300e95873', baseLid:10, leaf:'leaf02', leafPort:4, rawBer:'1.2e-15', effBer:'0.0E+00', cable:'Active Optical (AOC) 15m', linkUp:true, vpiMode:'IB(1)' },
      storage01: { name:'storage01', ip:'192.168.0.250', dev:'mlx5_0', mst:'/dev/mst/mt4129_pciconf0', ca:'MT4129', fw:'28.41.1000', rate:400, speed:'4x NDR', nodeGuid:'0x0002c90300f97660', portGuid:'0x0002c90300f97661', sysGuid:'0x0002c90300f97663', baseLid:12, leaf:'leaf02', leafPort:6, rawBer:'1.8e-15', effBer:'0.0E+00', cable:'Active Optical (AOC) 10m', linkUp:true, vpiMode:'IB(1)' }
    },
    switches: {
      leaf01:  { name:'LEAF01-IS5022',  lid:4, guid:'0x0002c902004e0790', model:'Infiniscale-IV IS5022',  managed:false, ports:8,  arCap:false, uplinks:{ spine01:{localPort:7, remotePort:1, up:true}, spine02:{localPort:8, remotePort:1, up:true} } },
      spine01: { name:'SPINE01-SX6036', lid:5, guid:'0x0002c90200425380', model:'Mellanox SX6036 VPI',    managed:true,  ports:36, arCap:true,  version:'3.9.2006', nextVersion:null, fetchedImg:null, installedImg:null, mgmtDhcp:false, configSaved:true, ib14Up:true, xmitData:14820400, uplinks:{} },
      leaf02:  { name:'LEAF02-IS5030',  lid:6, guid:'0x0002c90300759bc0', model:'Infiniscale-IV IS5030',  managed:false, ports:36, arCap:false, uplinks:{ spine01:{localPort:7, remotePort:4, up:true}, spine02:{localPort:8, remotePort:4, up:true} } },
      spine02: { name:'SPINE02-SX6790', lid:7, guid:'0x506b4b0300599750', model:'Mellanox SX6790 VPI',    managed:true,  ports:36, arCap:true,  version:'3.9.2006', nextVersion:null, fetchedImg:null, installedImg:null, mgmtDhcp:true,  configSaved:true, ib14Up:true, xmitData:14791200, uplinks:{} }
    },
    // Active parsed OpenSM runtime state (recomputed on start/restart/SIGHUP)
    sm: {
      routing: 'ftree',
      lmc: 0,
      arMode: 0,
      arByCap: false,
      qos: false,
      maxVls: 4,
      sl2vl: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,15],
      vlarb: [[0,64],[1,64],[2,64],[3,64]],
      partitions: [],
      hupCount: 0,
      restartCount: 0
    },
    // Runtime tracking flags for lab checks
    ran: [],
    ibpingServer: true,
    captures: {},
    creditLoop: false,
    wrongNeighbour: false,
    badCableHost: null,
    onAsync: null
  };
  applyOpenSMConfig(f, true);
  return f;
}

function parseOpenSMConf(txt){
  const map = {};
  String(txt || '').split('\n').forEach(line => {
    const clean = line.replace(/#.*$/, '').trim();
    if (!clean) return;
    const m = clean.match(/^(\S+)\s+(.+)$/);
    if (m) map[m[1].toLowerCase()] = m[2].trim();
  });
  return map;
}

function parsePartitions(txt){
  const out = [];
  const raw = String(txt || '').replace(/#[^\n]*/g, '').replace(/\n/g, ' ');
  raw.split(';').forEach(stmt => {
    const s = stmt.trim();
    if (!s || !s.includes(':')) return;
    const [lhs, rhs] = s.split(':');
    const pm = lhs.match(/=\s*(0x[0-9a-fA-F]+)/);
    const nameM = lhs.match(/^([A-Za-z0-9_-]+)\s*=/);
    if (!pm) return;
    const pkey = parseInt(pm[1], 16) & 0x7fff;
    const members = {};
    rhs.split(',').forEach(part => {
      const m = part.trim().match(/^(\S+?)(?:=(full|limited))?$/i);
      if (!m) return;
      members[m[1].toLowerCase()] = (m[2] || 'limited').toLowerCase();
    });
    out.push({ name: nameM ? nameM[1] : 'part', pkey, hex: '0x' + pkey.toString(16).padStart(4,'0'), members });
  });
  return out;
}

function applyOpenSMConfig(f, fullRestart){
  const cfg = parseOpenSMConf(f.files['/etc/opensm/opensm.conf']);
  f.sm.qos = /^true|1|yes$/i.test(cfg.qos || 'FALSE');
  f.sm.maxVls = Math.max(1, Math.min(15, parseInt(cfg.qos_max_vls || '4', 10) || 4));
  if (cfg.qos_sl2vl){
    const arr = cfg.qos_sl2vl.split(',').map(x => parseInt(x.trim(), 10));
    if (arr.length === 16 && arr.every(n => !isNaN(n))) f.sm.sl2vl = arr;
  }
  if (cfg.qos_vlarb_high){
    const pairs = cfg.qos_vlarb_high.split(',').map(x => x.trim().split(':').map(n => parseInt(n, 10))).filter(p => p.length === 2 && !isNaN(p[0]) && !isNaN(p[1]));
    if (pairs.length) f.sm.vlarb = pairs;
  }
  if (fullRestart){
    f.sm.routing = (cfg.routing_engine || 'ftree').split(/\s+/)[0].toLowerCase();
    f.sm.lmc = Math.max(0, Math.min(3, parseInt(cfg.lmc || '0', 10) || 0));
    f.sm.arMode = parseInt(cfg.ar_mode || '0', 10) || 0;
    f.sm.arByCap = /^true|1|yes$/i.test(cfg.enable_ar_by_device_cap || 'FALSE');
    f.sm.partitions = parsePartitions(f.files['/etc/opensm/partitions.conf']);
    if (f.sm.routing === 'updn' || f.sm.routing === 'ftree') f.creditLoop = false;
  }
  // Assign base LIDs dynamically respecting LMC spacing when SM is running
  if (f.smRunning){
    const step = 1 << f.sm.lmc;
    const baseMap = { ubuntu1:1, ubuntu2:2, ubuntu3:3, gpu01:8, gpu02:10, storage01:12 };
    if (f.sm.lmc === 0){
      Object.keys(baseMap).forEach(k => { f.hosts[k].baseLid = baseMap[k]; });
    } else {
      // Aligned LIDs for LMC >= 1 (e.g., 8/9, 10/11, etc.)
      let cur = 8;
      ['ubuntu1','ubuntu2','ubuntu3','gpu01','gpu02','storage01'].forEach(k => {
        f.hosts[k].baseLid = cur;
        cur += step;
      });
    }
  }
}

function hostPKeys(f, host){
  const g = host.portGuid.toLowerCase();
  const keys = [];
  f.sm.partitions.forEach(p => {
    let role = p.members[g] || p.members['all'];
    if (role){
      const val = role === 'full' ? (p.pkey | 0x8000) : (p.pkey & 0x7fff);
      keys.push({ pkey: p.pkey, role, hex: '0x' + val.toString(16).padStart(4,'0'), name: p.name });
    }
  });
  if (!keys.length) keys.push({ pkey:0x7fff, role:'full', hex:'0xffff', name:'Default' });
  return keys;
}

function canCommunicatePKey(f, h1, h2){
  if (h1.name === h2.name) return true;
  const k1 = hostPKeys(f, h1), k2 = hostPKeys(f, h2);
  for (const a of k1){
    for (const b of k2){
      if (a.pkey === b.pkey && (a.role === 'full' || b.role === 'full')) return true;
    }
  }
  return false;
}

function findNodeByLid(f, lid){
  const step = 1 << f.sm.lmc;
  for (const h of Object.values(f.hosts)){
    if (f.smRunning && lid >= h.baseLid && lid < h.baseLid + step) return { kind:'host', obj:h, offset: lid - h.baseLid };
  }
  for (const s of Object.values(f.switches)){
    if (f.smRunning && s.lid === lid) return { kind:'switch', obj:s, offset: 0 };
  }
  return null;
}

function findHostByGuid(f, guid){
  const g = guid.toLowerCase();
  return Object.values(f.hosts).find(h => h.portGuid.toLowerCase() === g || h.nodeGuid.toLowerCase() === g) || null;
}

function activeSpineFor(f, dstLid, offset){
  const s1Up = f.switches.spine01.ib14Up;
  const s2Up = f.switches.spine02.ib14Up;
  if (!s1Up && !s2Up) return null;
  if (!s1Up) return f.switches.spine02;
  if (!s2Up) return f.switches.spine01;
  if (f.sm.routing === 'minhop') return f.switches.spine01;
  if (f.sm.lmc >= 1 && (offset % 2 === 1)) return f.switches.spine02;
  if (f.sm.routing === 'ftree' && (dstLid % 2 === 1)) return f.switches.spine02;
  return f.switches.spine01;
}

function pipeFilter(text, pipes){
  let out = text;
  for (const seg of pipes){
    const s = seg.trim();
    let m;
    if ((m = s.match(/^grep\s+(-[iEv]+\s+)?['"]?([^'"]+)['"]?$/))){
      const flags = m[1] || '';
      const pat = m[2];
      const re = new RegExp(pat, flags.includes('i') ? 'i' : '');
      const inv = flags.includes('v');
      out = out.split('\n').filter(l => inv ? !re.test(l) : re.test(l)).join('\n');
    } else if ((m = s.match(/^head\s+-n?\s*(\d+)$/))){
      out = out.split('\n').slice(0, +m[1]).join('\n');
    } else if ((m = s.match(/^tail\s+-n?\s*(\d+)$/))){
      out = out.split('\n').slice(-(+m[1])).join('\n');
    } else if (s === 'wc -l'){
      out = String(out ? out.split('\n').length : 0);
    }
  }
  return out;
}

class Shell {
  constructor(fabric){
    this.c = fabric;
    this.host = 'ubuntu1';
    this.mode = 'linux'; // 'linux' | 'mlnx'
    this.sw = null;
    this.swMode = 'user'; // 'user' | 'exec' | 'config' | 'if-mgmt0' | 'if-ib14'
  }
  prompt(){
    if (this.mode === 'mlnx'){
      const n = this.sw.name.toLowerCase();
      if (this.swMode === 'user') return `${n} [standalone: master] > `;
      if (this.swMode === 'exec') return `${n} [standalone: master] # `;
      if (this.swMode === 'config') return `${n} [standalone: master] (config) # `;
      if (this.swMode === 'if-mgmt0') return `${n} [standalone: master] (config interface mgmt0) # `;
      if (this.swMode === 'if-ib14') return `${n} [standalone: master] (config interface ib 1/4) # `;
    }
    return `root@${this.host}:~# `;
  }
  run(rawLine){
    const line = String(rawLine || '').trim();
    if (!line) return { out:'' };
    this.c.ran.push(line);
    if (line === 'clear') return { clear:true };
    if (this.mode === 'mlnx') return this.runMlnx(line);
    return this.runLinux(line);
  }
  runMlnx(line){
    const sw = this.sw;
    const low = line.toLowerCase();
    if (low === 'help'){
      return { out: [
        'MLNX-OS / Onyx Switch CLI Commands:',
        '  enable                        Enter privileged EXEC mode',
        '  configure terminal            Enter global configuration mode',
        '  show version                  Show MLNX-OS version & uptime',
        '  show system capabilities      Check IB L2 & Adaptive Routing support',
        '  show inventory                Show chassis, PSUs, fans & serial numbers',
        '  show interfaces               Show mgmt0 & IB port link status',
        '  show usernames                Show RBAC users (admin, monitor, xmladmin, xmluser)',
        '  show images                   Show installed boot partitions & next boot',
        '  interface mgmt0               Configure out-of-band management port (dhcp)',
        '  interface ib 1/4              Configure InfiniBand port 1/4 (shutdown / no shutdown)',
        '  image fetch scp://...         Fetch new MLNX-OS image',
        '  image install <image>         Install fetched image into standby partition',
        '  image boot next               Schedule newly installed image for next boot',
        '  configuration write           Save running config to flash',
        '  reload                        Reboot switch into next-boot image',
        '  exit                          Return to previous mode / disconnect SSH'
      ].join('\n') };
    }
    if (low === 'exit' || low === 'quit'){
      if (this.swMode === 'if-mgmt0' || this.swMode === 'if-ib14'){ this.swMode = 'config'; return { out:'' }; }
      if (this.swMode === 'config'){ this.swMode = 'exec'; return { out:'' }; }
      if (this.swMode === 'exec'){ this.swMode = 'user'; return { out:'' }; }
      this.mode = 'linux'; this.sw = null;
      return { out: 'Connection to switch closed.' };
    }
    if (low === 'enable'){ this.swMode = 'exec'; return { out:'' }; }
    if (low === 'configure terminal' || low === 'conf t'){
      if (this.swMode === 'user') return { out: '% Invalid input: enter "enable" first.' };
      this.swMode = 'config'; return { out:'' };
    }
    if (low === 'show version'){
      return { out: `Product name:      MLNX-OS\nProduct release:   ${sw.version}\nBuild ID:          #1-dev\nProduct model:     ${sw.model}\nHost ID:           ${sw.guid}\nUptime:            14d 06h 22m 11s` };
    }
    if (low === 'show system capabilities'){
      return { out: `IB: Supported, L2${sw.arCap ? ', Adaptive Routing' : ''}\nEthernet: Supported, L2, L3` };
    }
    if (low === 'show inventory'){
      return { out: `Module         Type             Part Number       Serial Number\n-----------------------------------------------------------------\nCHASSIS        ${sw.model.padEnd(16)} MSX6036F-1SFR     MT1942X00812\nMGMT           PPC460EX         MSX6036-MGMT      MT1942X00813\nPS1            PSU-460W         MTEF-PSF-AC-A     MT1942P01021\nPS2            PSU-460W         MTEF-PSF-AC-A     MT1942P01022\nFAN1           FAN-DRAWER       MTEF-FANF-A       MT1942F00401` };
    }
    if (low === 'show usernames' || low === 'show users'){
      return { out: `Username    Role        Full Name\n--------------------------------------------------\nadmin       admin       System Administrator\nmonitor     monitor     Read-Only Operations\nufm_svc     xmladmin    NVIDIA UFM Orchestrator\naudit_api   xmluser     Telemetry Read-Only API` };
    }
    if (low === 'show interfaces' || low === 'show interfaces ib status'){
      return { out: `Interface   Admin State   Operational State   Speed      Description\n------------------------------------------------------------------------\nmgmt0       Enabled       Up                  1GbE       DHCP=${sw.mgmtDhcp ? 'enabled (192.168.0.15)' : 'disabled'}\nib 1/1      Enabled       Active              40G QDR    To LEAF01-IS5022\nib 1/4      ${sw.ib14Up ? 'Enabled       Active' : 'Disabled      Down  '}              40G QDR    To LEAF02-IS5030` };
    }
    if (low === 'show images'){
      const p1 = sw.version;
      const p2 = sw.installedImg || '3.9.1800';
      const next = sw.nextVersion ? 2 : 1;
      return { out: `Installed images:\n  Partition 1: ${p1} (active)\n  Partition 2: ${p2}\n\nNext boot partition: Partition ${next} (${next===2 ? p2 : p1})\nFetched images: ${sw.fetchedImg || '(none)'}` };
    }
    if (low === 'interface mgmt0'){
      if (this.swMode !== 'config') return { out: '% Enter "configure terminal" first.' };
      this.swMode = 'if-mgmt0'; return { out:'' };
    }
    if (low === 'dhcp' && this.swMode === 'if-mgmt0'){
      sw.mgmtDhcp = true; sw.configSaved = false;
      return { out: 'DHCP enabled on interface mgmt0. Acquired 192.168.0.15/24.' };
    }
    if (low === 'interface ib 1/4'){
      if (this.swMode !== 'config') return { out: '% Enter "configure terminal" first.' };
      this.swMode = 'if-ib14'; return { out:'' };
    }
    if (low === 'shutdown' && this.swMode === 'if-ib14'){
      sw.ib14Up = false; sw.configSaved = false;
      if (sw.name.includes('SPINE01')) this.c.switches.leaf02.uplinks.spine01.up = false;
      return { out: 'Interface ib 1/4 administratively shut down. Link state -> Down.' };
    }
    if (low === 'no shutdown' && this.swMode === 'if-ib14'){
      sw.ib14Up = true; sw.configSaved = false;
      if (sw.name.includes('SPINE01')) this.c.switches.leaf02.uplinks.spine01.up = true;
      return { out: 'Interface ib 1/4 enabled. Link state -> Active.' };
    }
    let m;
    if ((m = line.match(/^image\s+fetch\s+(\S+)$/i))){
      if (this.swMode === 'user') return { out: '% Enter "enable" mode first.' };
      const fname = m[1].split('/').pop() || 'image-X86_64-3.9.3200.img';
      sw.fetchedImg = fname;
      return { anim:true, out: `Fetching ${m[1]}...\n100% [==================================>] 412.4 MB   84.2 MB/s\nChecksum verified. Saved as ${fname}.` };
    }
    if ((m = line.match(/^image\s+install\s+(\S+)$/i))){
      if (this.swMode === 'user') return { out: '% Enter "enable" mode first.' };
      if (!sw.fetchedImg) return { out: '% Error: no image fetched yet. Run "image fetch scp://..." first.' };
      const verM = m[1].match(/(\d+\.\d+\.\d+)/);
      sw.installedImg = verM ? verM[1] : '3.9.3200';
      return { anim:true, out: `Verifying ${m[1]}...\nExtracting image to Partition 2...\nInstalling MLNX-OS ${sw.installedImg}...\nImage installation finished! Run "image boot next" to activate on next reboot.` };
    }
    if (low === 'image boot next'){
      if (!sw.installedImg) return { out: '% Error: install an image into Partition 2 first.' };
      sw.nextVersion = sw.installedImg;
      return { out: `Next boot partition switched to Partition 2 (${sw.installedImg}).` };
    }
    if (low === 'configuration write' || low === 'write memory'){
      sw.configSaved = true;
      return { out: 'Configuration saved to non-volatile storage.' };
    }
    if (low === 'reload'){
      if (sw.nextVersion){
        sw.version = sw.nextVersion;
        sw.nextVersion = null;
      }
      return { anim:true, out: `System reloading...\nBooting MLNX-OS ${sw.version}...\nInitializing ASIC & IB ports...\nSwitch ${sw.name} is back online (version ${sw.version}).` };
    }
    return { out: `% Unrecognized MLNX-OS command: "${line}". Type "help" for available commands.` };
  }

  runLinux(line){
    // Split pipes cleanly (unless inside quotes)
    const pipes = [];
    let cur = '', q = null;
    for (let i = 0; i < line.length; i++){
      const ch = line[i];
      if (q){ cur += ch; if (ch === q) q = null; }
      else if (ch === '"' || ch === "'"){ q = ch; cur += ch; }
      else if (ch === '|'){ pipes.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    if (cur.trim()) pipes.push(cur.trim());
    const cmdLine = pipes[0];
    const postPipes = pipes.slice(1);
    const res = this.execLinuxCmd(cmdLine);
    if (res.edit || res.clear) return res;
    if (postPipes.length && res.out){
      res.out = pipeFilter(res.out, postPipes);
    }
    return res;
  }

  execLinuxCmd(line){
    const f = this.c;
    const h = f.hosts[this.host];
    // Strip leading sudo
    const clean = line.replace(/^sudo\s+/, '').trim();
    const parts = clean.split(/\s+/);
    const cmd = parts[0];
    const args = parts.slice(1);

    if (cmd === 'help'){
      return { out: [
        'Simulated NVIDIA InfiniBand Fabric CLI — Available Commands:',
        '  HCA & Drivers : ibstat, ibv_devinfo [-v], ibaddr, rdma link show, lsmod, modinfo, ofed_info, mlxconfig',
        '  Discovery     : ibhosts, ibswitches, ibnodes, iblinkinfo, ibnetdiscover [-p], ibtracert <src> <dst>',
        '  Connectivity  : ibping -S | ibping -L <LID> | ibping -G <GUID>',
        '  Subnet Mgr    : sminfo, smpquery ND|PKeys|sl2vl|vlarb <LID> [PORT], saquery -s, ibroute <SW_LID>',
        '  OpenSM Admin  : systemctl status|start|restart|stop opensm, kill -HUP $(pgrep opensm), opensm -P <file>',
        '  Perf & Packet : ib_write_bw, ib_write_lat, ib_send_bw, perfquery <LID> <PORT>, ibdump',
        '  Diagnostics   : ibdiagnet [--pc] [--pm], mlxlink -d <dev> [-m] [-c] [-e]',
        '  Files & Hosts : cat, grep, sed -i, vi <file>, ls, ssh <host|spine01|spine02>, exit'
      ].join('\n') };
    }

    if (cmd === 'ls'){
      const dir = args[0] || '/etc/opensm';
      if (dir.includes('opensm')) return { out: 'ib-osm-roots.cfg  opensm.conf  partitions.conf  qos-policy.conf' };
      return { out: 'ib_capture.pcap  mlnxofedinstall  README.txt' };
    }

    if (cmd === 'ssh'){
      const target = (args[0] || '').replace(/^.*@/, '').toLowerCase();
      if (!target) return { out: 'usage: ssh <ubuntu1|ubuntu2|ubuntu3|gpu01|gpu02|storage01|spine01|spine02>' };
      if (f.hosts[target]){
        this.host = target;
        return { out: `Connected to ${target} (${f.hosts[target].ip}).` };
      }
      if (target === 'spine01' || target === 'sx6036' || target === 'spine01-sx6036'){
        this.mode = 'mlnx'; this.sw = f.switches.spine01; this.swMode = 'user';
        return { out: `NVIDIA MLNX-OS Switch Management — ${this.sw.name} (${this.sw.model})\nType "enable" to enter privileged mode.` };
      }
      if (target === 'spine02' || target === 'sx6790' || target === 'spine02-sx6790'){
        this.mode = 'mlnx'; this.sw = f.switches.spine02; this.swMode = 'user';
        return { out: `NVIDIA MLNX-OS Switch Management — ${this.sw.name} (${this.sw.model})\nType "enable" to enter privileged mode.` };
      }
      return { out: `ssh: Could not resolve hostname ${target}: Name or service not known` };
    }

    if (cmd === 'exit'){
      if (this.host !== 'ubuntu1'){ this.host = 'ubuntu1'; return { out: 'logout\nConnection closed. Returned to ubuntu1.' }; }
      return { out: 'Already on management host ubuntu1.' };
    }

    if (cmd === 'vi' || cmd === 'nano' || cmd === 'vim'){
      const path = args[0];
      if (!path) return { out: 'usage: vi /etc/opensm/<opensm.conf|partitions.conf|qos-policy.conf|ib-osm-roots.cfg>' };
      const full = path.startsWith('/') ? path : '/etc/opensm/' + path;
      if (!(full in f.files)) f.files[full] = '';
      return { edit: full };
    }

    if (cmd === 'cat'){
      const path = args[0];
      if (!path) return { out: 'usage: cat <file>' };
      const full = path.startsWith('/') ? path : '/etc/opensm/' + path;
      if (full in f.files) return { out: f.files[full] };
      return { out: `cat: ${path}: No such file or directory` };
    }

    if (cmd === 'grep'){
      const fl = args.filter(a => a.startsWith('-')).join('');
      const rest = args.filter(a => !a.startsWith('-'));
      if (rest.length < 2) return { out: 'usage: grep [-E] <pattern> <file>' };
      const pat = rest[0].replace(/^['"]|['"]$/g, '');
      const full = rest[1].startsWith('/') ? rest[1] : '/etc/opensm/' + rest[1];
      if (!(full in f.files)) return { out: `grep: ${rest[1]}: No such file or directory` };
      const re = new RegExp(pat, fl.includes('i') ? 'i' : '');
      return { out: f.files[full].split('\n').filter(l => re.test(l)).join('\n') };
    }

    if (cmd === 'sed'){
      const m = clean.match(/^sed\s+-i\s+['"]s\/([^\/]+)\/([^\/]*)\/['"]\s+(\S+)$/);
      if (!m) return { out: "usage: sed -i 's/^param.*/param value/' /etc/opensm/opensm.conf" };
      const [, pat, repl, file] = m;
      if (!(file in f.files)) return { out: `sed: can't read ${file}: No such file or directory` };
      const re = new RegExp(pat, 'gm');
      f.files[file] = f.files[file].replace(re, repl);
      return { out: `[updated ${file}]` };
    }

    if (cmd === 'lsmod'){
      return { out: [
        'Module                  Size  Used by',
        'ib_uverbs             163840  2 rdma_ucm',
        'mlx5_ib               454656  0',
        'ib_core               413696  8 rdma_cm,ib_ipoib,mlx5_ib,ib_uverbs,ib_umad',
        'mlx5_core            2195456  1 mlx5_ib',
        'mlx4_ib               217088  0',
        'mlx4_core             360448  1 mlx4_ib'
      ].join('\n') };
    }

    if (cmd === 'modinfo'){
      const mod = args[0] || 'mlx5_core';
      return { out: `filename:       /lib/modules/6.5.0-generic/updates/dkms/${mod}.ko\nversion:        24.07-0.6.1\nlicense:        Dual BSD/GPL\ndescription:    NVIDIA Mellanox ConnectX core driver` };
    }

    if (cmd === 'ofed_info'){
      return { out: f.ofedVersion };
    }

    if (cmd === './mlnxofedinstall' || cmd === 'mlnxofedinstall'){
      return { anim:true, out: 'Logs dir: /tmp/MLNX_OFED_LINUX.logs\nBuilding kernel modules (--add-kernel-support)...\nInstalling MLNX_OFED 24.07-0.6.1...\nUpdating ConnectX firmware (--fw-update)...\nInstallation finished! Please run "/etc/init.d/openibd restart".' };
    }

    if (cmd === 'mlxconfig'){
      return { out: `Device #1:\n----------\nDevice type:    ConnectX7\nName:           MCX75310AAS-NEA_Ax\nDevice:         ${h.mst}\n\nConfigurations:                              Next Boot\n        LINK_TYPE_P1                         ${h.vpiMode}\n        SRIOV_EN                             True(1)\n        NUM_OF_VFS                           16` };
    }

    if (cmd === 'ibstat'){
      const state = !h.linkUp ? 'Down' : (f.smRunning ? 'Active' : 'Initializing');
      const phys = h.linkUp ? 'LinkUp' : 'Polling';
      const baseLid = f.smRunning && h.linkUp ? h.baseLid : 0;
      const smLid = f.smRunning && h.linkUp ? f.hosts[f.smMaster].baseLid : 0;
      return { out: [
        `CA '${h.dev}'`,
        `        CA type: ${h.ca}`,
        `        Number of ports: 2`,
        `        Firmware version: ${h.fw}`,
        `        Hardware version: 1`,
        `        Node GUID: ${h.nodeGuid}`,
        `        System image GUID: ${h.sysGuid}`,
        `        Port 1:`,
        `                State: ${state}`,
        `                Physical state: ${phys}`,
        `                Rate: ${h.rate} (${h.speed})`,
        `                Base lid: ${baseLid}`,
        `                LMC: ${f.smRunning ? f.sm.lmc : 0}`,
        `                SM lid: ${smLid}`,
        `                Capability mask: 0x0251486a`,
        `                Port GUID: ${h.portGuid}`,
        `                Link layer: InfiniBand`,
        `        Port 2:`,
        `                State: Down`,
        `                Physical state: Disabled`
      ].join('\n') };
    }

    if (cmd === 'ibv_devinfo'){
      const verbose = args.includes('-v');
      const state = !h.linkUp ? 'PORT_DOWN (1)' : (f.smRunning ? 'PORT_ACTIVE (4)' : 'PORT_INIT (2)');
      const gid = `fe80:0000:0000:0000:${h.portGuid.slice(2,6)}:${h.portGuid.slice(6,10)}:${h.portGuid.slice(10,14)}:${h.portGuid.slice(14,18)}`;
      let out = [
        `hca_id: ${h.dev}`,
        `        transport:                      InfiniBand (0)`,
        `        fw_ver:                         ${h.fw}`,
        `        node_guid:                      ${h.nodeGuid.slice(2).match(/.{4}/g).join(':')}`,
        `        sys_image_guid:                 ${h.sysGuid.slice(2).match(/.{4}/g).join(':')}`,
        `        phys_port_cnt:                  2`,
        `                port:   1`,
        `                        state:                  ${state}`,
        `                        max_mtu:                4096 (5)`,
        `                        active_mtu:             4096 (5)`,
        `                        sm_lid:                 ${f.smRunning ? f.hosts[f.smMaster].baseLid : 0}`,
        `                        port_lid:               ${f.smRunning ? h.baseLid : 0}`,
        `                        port_lmc:               0x0${f.smRunning ? f.sm.lmc : 0}`,
        `                        link_layer:             InfiniBand`
      ];
      if (verbose) out.push(`                        GID[  0]:               ${gid}`);
      return { out: out.join('\n') };
    }

    if (cmd === 'ibaddr'){
      const gid = `fe80::${h.portGuid.slice(2,6)}:${h.portGuid.slice(6,10)}:${h.portGuid.slice(10,14)}:${h.portGuid.slice(14,18)}`;
      if (!f.smRunning) return { out: `GID ${gid} LID start 0x0 end 0x0 (No active SM)` };
      const endLid = h.baseLid + (1 << f.sm.lmc) - 1;
      return { out: `GID ${gid} LID start 0x${h.baseLid.toString(16)} end 0x${endLid.toString(16)} (LMC=${f.sm.lmc})` };
    }

    if (cmd === 'rdma'){
      const state = f.smRunning && h.linkUp ? 'ACTIVE' : 'DOWN';
      return { out: `link ${h.dev}/1 state ${state} physical_state LINK_UP netdev ib0` };
    }

    if (cmd === 'systemctl'){
      const op = args[0], svc = args[1] || '';
      if (!svc.includes('opensm')) return { out: `Unit ${svc}.service could not be found.` };
      if (op === 'status'){
        return { out: `● opensm.service - InfiniBand Subnet Manager (MLNX_OFED)\n   Loaded: loaded (/lib/systemd/system/opensm.service; enabled)\n   Active: ${f.smRunning ? 'active (running) [PID ' + f.smPid + ']' : 'inactive (dead)'}\n   Engine: ${f.sm.routing} | LMC: ${f.sm.lmc} | AR: ${f.sm.arMode ? 'enabled' : 'disabled'} | QoS: ${f.sm.qos ? 'TRUE' : 'FALSE'}` };
      }
      if (op === 'start'){
        f.smRunning = true; f.sm.restartCount++; applyOpenSMConfig(f, true);
        return { out: `Started opensm.service (PID ${f.smPid}).\nSubnet Manager sweep complete: all ports Active, LFTs and PKeys programmed.` };
      }
      if (op === 'restart'){
        f.smRunning = true; f.sm.restartCount++; applyOpenSMConfig(f, true);
        return { out: `Restarted opensm.service (PID ${f.smPid}).\nLoaded routing_engine=${f.sm.routing}, lmc=${f.sm.lmc}, ar_mode=${f.sm.arMode}, qos=${f.sm.qos}, partitions=${f.sm.partitions.length}.` };
      }
      if (op === 'stop'){
        f.smRunning = false;
        return { out: 'Stopped opensm.service. Warning: no active Subnet Manager in fabric.' };
      }
      return { out: 'usage: systemctl status|start|restart|stop opensm' };
    }

    if (cmd === 'kill'){
      if (clean.includes('-HUP') && clean.includes('opensm')){
        if (!f.smRunning) return { out: 'kill: no running opensm process found.' };
        f.sm.hupCount++; applyOpenSMConfig(f, false);
        return { out: `Sent SIGHUP to opensm (PID ${f.smPid}).\nLive-reloaded QoS configuration (qos=${f.sm.qos}, max_vls=${f.sm.maxVls}) and pushed SL2VL/VLArb MADs to all devices.` };
      }
      return { out: 'usage: kill -HUP $(pgrep opensm)' };
    }

    if (cmd === 'opensm'){
      const pIdx = args.indexOf('-P');
      if (pIdx >= 0 && args[pIdx + 1]){
        f.smRunning = true; f.sm.restartCount++; applyOpenSMConfig(f, true);
        return { out: `OpenSM (MLNX_OFED) started with partition file ${args[pIdx + 1]}.\nEntering MASTER state. SUBNET UP.` };
      }
      f.smRunning = true; f.sm.restartCount++; applyOpenSMConfig(f, true);
      return { out: 'OpenSM (MLNX_OFED) started. Entering MASTER state. SUBNET UP.' };
    }

    if (cmd === 'sminfo'){
      if (!f.smRunning) return { out: 'ibwarn: [sminfo] mad_rpc: _do_madrpc failed; No active Subnet Manager responding in fabric!' };
      const smHost = f.hosts[f.smMaster];
      return { out: `sminfo: sm lid ${smHost.baseLid} sm guid ${smHost.portGuid}, activity count 4219 priority 15 state 3 SMINFO_MASTER` };
    }

    if (cmd === 'saquery'){
      if (!f.smRunning) return { out: 'saquery: No active Subnet Manager / SA responding.' };
      const smHost = f.hosts[f.smMaster];
      return { out: `SMInfoRecord dump:\n  LID.....................${smHost.baseLid}\n  GUID....................${smHost.portGuid}\n  Priority................15\n  SMState.................3 (MASTER)` };
    }

    if (cmd === 'ibhosts'){
      if (!f.smRunning) return { out: 'ibwarn: SM not active — unable to discover fabric hosts.' };
      return { out: Object.values(f.hosts).map(x => `Ca      : ${x.nodeGuid} ports 2 "${x.name} HCA-1"  (LID ${x.baseLid})`).join('\n') };
    }

    if (cmd === 'ibswitches'){
      if (!f.smRunning) return { out: 'ibwarn: SM not active — unable to discover switches.' };
      return { out: Object.values(f.switches).map(s => `Switch  : ${s.guid} ports ${s.ports} "${s.name} (${s.model})" base port 0 lid ${s.lid} lmc 0`).join('\n') };
    }

    if (cmd === 'ibnodes'){
      if (!f.smRunning) return { out: 'ibwarn: SM not active — unable to list fabric nodes.' };
      const hs = Object.values(f.hosts).map(x => `Ca      : ${x.nodeGuid} ports 2 "${x.name} HCA-1"`);
      const sws = Object.values(f.switches).map(s => `Switch  : ${s.guid} ports ${s.ports} "${s.name}"`);
      return { out: hs.concat(sws).join('\n') };
    }

    if (cmd === 'ibnetdiscover'){
      if (!f.smRunning) return { out: 'ibwarn: SM not active — cannot scan fabric topology.' };
      if (args.includes('-p')){
        return { out: [
          `SW   4  2 0x0002c902004e0790 4x QDR - CA ${String(f.hosts.ubuntu1.baseLid).padStart(2)} 1 ${f.hosts.ubuntu1.portGuid} ( 'LEAF01-IS5022' - 'ubuntu1 HCA-1' )`,
          `SW   4  4 0x0002c902004e0790 4x NDR - CA ${String(f.hosts.gpu01.baseLid).padStart(2)} 1 ${f.hosts.gpu01.portGuid} ( 'LEAF01-IS5022' - 'gpu01 HCA-1' )`,
          `SW   4  6 0x0002c902004e0790 4x QDR - CA ${String(f.hosts.ubuntu3.baseLid).padStart(2)} 1 ${f.hosts.ubuntu3.portGuid} ( 'LEAF01-IS5022' - 'ubuntu3 HCA-1' )`,
          `SW   4  7 0x0002c902004e0790 4x QDR - SW  5 1 0x0002c90200425380 ( 'LEAF01-IS5022' - 'SPINE01-SX6036' )`,
          `SW   4  8 0x0002c902004e0790 4x QDR - SW  7 1 0x506b4b0300599750 ( 'LEAF01-IS5022' - 'SPINE02-SX6790' )`,
          `SW   6  2 0x0002c90300759bc0 4x QDR - CA ${String(f.hosts.ubuntu2.baseLid).padStart(2)} 1 ${f.hosts.ubuntu2.portGuid} ( 'LEAF02-IS5030' - 'ubuntu2 HCA-1' )`,
          `SW   6  4 0x0002c90300759bc0 4x NDR - CA ${String(f.hosts.gpu02.baseLid).padStart(2)} 1 ${f.hosts.gpu02.portGuid} ( 'LEAF02-IS5030' - 'gpu02 HCA-1' )`,
          `SW   6  6 0x0002c90300759bc0 4x NDR - CA ${String(f.hosts.storage01.baseLid).padStart(2)} 1 ${f.hosts.storage01.portGuid} ( 'LEAF02-IS5030' - 'storage01 HCA-1' )`,
          `SW   6  7 0x0002c90300759bc0 4x QDR - SW  5 4 0x0002c90200425380 ( 'LEAF02-IS5030' - 'SPINE01-SX6036' )${f.switches.spine01.ib14Up ? '' : ' [DOWN]'}`,
          `SW   6  8 0x0002c90300759bc0 4x QDR - SW  7 4 0x506b4b0300599750 ( 'LEAF02-IS5030' - 'SPINE02-SX6790' )`
        ].join('\n') };
      }
      return { out: [
        `# Topology file: generated by ibnetdiscover`,
        `Switch 8 "S-0002c902004e0790" # "LEAF01-IS5022" base port 0 lid 4 lmc 0`,
        `  [2] "H-${f.hosts.ubuntu1.nodeGuid.slice(2)}"[1] # "ubuntu1 HCA-1" lid ${f.hosts.ubuntu1.baseLid} 4xQDR`,
        `  [4] "H-${f.hosts.gpu01.nodeGuid.slice(2)}"[1]   # "gpu01 HCA-1" lid ${f.hosts.gpu01.baseLid} 4xNDR`,
        `  [6] "H-${f.hosts.ubuntu3.nodeGuid.slice(2)}"[1] # "ubuntu3 HCA-1" lid ${f.hosts.ubuntu3.baseLid} 4xQDR`,
        `  [7] "S-0002c90200425380"[1] # "SPINE01-SX6036" lid 5 4xQDR`,
        `  [8] "S-506b4b0300599750"[1] # "SPINE02-SX6790" lid 7 4xQDR`,
        `Switch 36 "S-0002c90300759bc0" # "LEAF02-IS5030" base port 0 lid 6 lmc 0`,
        `  [2] "H-${f.hosts.ubuntu2.nodeGuid.slice(2)}"[1]   # "ubuntu2 HCA-1" lid ${f.hosts.ubuntu2.baseLid} 4xQDR`,
        `  [4] "H-${f.hosts.gpu02.nodeGuid.slice(2)}"[1]     # "gpu02 HCA-1" lid ${f.hosts.gpu02.baseLid} 4xNDR`,
        `  [6] "H-${f.hosts.storage01.nodeGuid.slice(2)}"[1] # "storage01 HCA-1" lid ${f.hosts.storage01.baseLid} 4xNDR`,
        `  [7] "S-0002c90200425380"[4] # "SPINE01-SX6036" lid 5 ${f.switches.spine01.ib14Up ? '4xQDR' : 'DOWN'}`,
        `  [8] "S-506b4b0300599750"[4] # "SPINE02-SX6790" lid 7 4xQDR`
      ].join('\n') };
    }

    if (cmd === 'iblinkinfo'){
      const st = f.smRunning ? 'Active/  LinkUp' : '  Init/  LinkUp';
      return { out: [
        `Switch: 0x0002c902004e0790 LEAF01-IS5022:`,
        `      4    2[  ] ==( 4X    10.0 Gbps ${st})==>  ${String(f.smRunning?f.hosts.ubuntu1.baseLid:0).padStart(3)}    1[  ] "ubuntu1 HCA-1"`,
        `      4    4[  ] ==( 4X   100.0 Gbps ${st})==>  ${String(f.smRunning?f.hosts.gpu01.baseLid:0).padStart(3)}    1[  ] "gpu01 HCA-1"${f.badCableHost==='gpu01'?' [HIGH BER!]':''}`,
        `      4    6[  ] ==( 4X    10.0 Gbps ${st})==>  ${String(f.smRunning?f.hosts.ubuntu3.baseLid:0).padStart(3)}    1[  ] "ubuntu3 HCA-1"`,
        `      4    7[  ] ==( 4X    10.0 Gbps ${st})==>    5    1[  ] "SPINE01-SX6036"`,
        `      4    8[  ] ==( 4X    10.0 Gbps ${st})==>    7    1[  ] "SPINE02-SX6790"`,
        `Switch: 0x0002c90300759bc0 LEAF02-IS5030:`,
        `      6    2[  ] ==( 4X    10.0 Gbps ${st})==>  ${String(f.smRunning?f.hosts.ubuntu2.baseLid:0).padStart(3)}    1[  ] "ubuntu2 HCA-1"`,
        `      6    4[  ] ==( 4X   100.0 Gbps ${st})==>  ${String(f.smRunning?f.hosts.gpu02.baseLid:0).padStart(3)}    1[  ] "gpu02 HCA-1"`,
        `      6    6[  ] ==( 4X   100.0 Gbps ${st})==>  ${String(f.smRunning?f.hosts.storage01.baseLid:0).padStart(3)}    1[  ] "storage01 HCA-1"`,
        `      6    7[  ] ==( 4X    10.0 Gbps ${f.switches.spine01.ib14Up ? st : '  Down/ Polling'})==>    5    4[  ] "SPINE01-SX6036"`,
        `      6    8[  ] ==( 4X    10.0 Gbps ${st})==>    7    4[  ] "SPINE02-SX6790"`
      ].join('\n') };
    }

    if (cmd === 'ibroute'){
      if (!f.smRunning) return { out: 'ibroute: SM not active — switch LFTs are empty.' };
      const swLid = parseInt(args[0], 10);
      const sw = Object.values(f.switches).find(s => s.lid === swLid);
      if (!sw) return { out: 'usage: ibroute <switch_lid>  (Switches: 4=LEAF01, 5=SPINE01, 6=LEAF02, 7=SPINE02)' };
      const step = 1 << f.sm.lmc;
      const lines = [`Unicast lids [0x0-0x20] of switch Lid ${sw.lid} guid ${sw.guid} (${sw.name}):`, '  Lid  Out   Destination', '       Port  Info'];
      Object.values(f.hosts).forEach(x => {
        for (let off = 0; off < step; off++){
          const lid = x.baseLid + off;
          let outPort = '007';
          if (sw.lid === 4){
            if (x.leaf === 'leaf01') outPort = String(x.leafPort).padStart(3,'0');
            else { const sp = activeSpineFor(f, lid, off); outPort = sp && sp.lid === 7 ? '008' : '007'; }
          } else if (sw.lid === 6){
            if (x.leaf === 'leaf02') outPort = String(x.leafPort).padStart(3,'0');
            else { const sp = activeSpineFor(f, lid, off); outPort = sp && sp.lid === 7 ? '008' : '007'; }
          } else {
            outPort = x.leaf === 'leaf01' ? '001' : '004';
          }
          lines.push(`0x${lid.toString(16).padStart(4,'0')} ${outPort} : (Channel Adapter portguid ${x.portGuid}: '${x.name} HCA-1')`);
        }
      });
      lines.push(`0x${sw.lid.toString(16).padStart(4,'0')} 000 : (Switch portguid ${sw.guid}: '${sw.name}')`);
      lines.push(`${lines.length - 3} valid lids dumped (routing_engine=${f.sm.routing}, lmc=${f.sm.lmc})`);
      return { out: lines.join('\n') };
    }

    if (cmd === 'ibtracert'){
      if (!f.smRunning) return { out: 'ibtracert: SM not active.' };
      const srcLid = parseInt(args[0], 10), dstLid = parseInt(args[1], 10);
      const src = findNodeByLid(f, srcLid), dst = findNodeByLid(f, dstLid);
      if (!src || !dst || src.kind !== 'host' || dst.kind !== 'host'){
        return { out: 'usage: ibtracert <src_lid> <dst_lid>  (check LIDs with ibhosts or ibaddr)' };
      }
      const sh = src.obj, dh = dst.obj;
      const out = [`From Ca {${sh.nodeGuid}} portnum 1 lid ${srcLid}-${srcLid} "${sh.name} HCA-1"`];
      const sl = f.switches[sh.leaf], dl = f.switches[dh.leaf];
      if (sh.leaf === dh.leaf){
        out.push(`[1] -> switch port {${sl.guid}}[${sh.leafPort}] lid ${sl.lid}-${sl.lid} "${sl.name}"`);
        out.push(`[${dh.leafPort}] -> ca port {${dh.portGuid}}[1] lid ${dstLid}-${dstLid} "${dh.name} HCA-1"`);
      } else {
        const sp = activeSpineFor(f, dstLid, dst.offset);
        if (!sp) return { out: 'ibtracert: no active path between leaves (all spine uplinks down!)' };
        const upPort = sp.lid === 5 ? 7 : 8;
        const spIn = sh.leaf === 'leaf01' ? 1 : 4;
        const spOut = dh.leaf === 'leaf01' ? 1 : 4;
        out.push(`[1] -> switch port {${sl.guid}}[${sh.leafPort}] lid ${sl.lid}-${sl.lid} "${sl.name}"`);
        out.push(`[${upPort}] -> switch port {${sp.guid}}[${spIn}] lid ${sp.lid}-${sp.lid} "${sp.name}"`);
        out.push(`[${spOut}] -> switch port {${dl.guid}}[${upPort}] lid ${dl.lid}-${dl.lid} "${dl.name}"`);
        out.push(`[${dh.leafPort}] -> ca port {${dh.portGuid}}[1] lid ${dstLid}-${dstLid} "${dh.name} HCA-1"`);
      }
      out.push(`To Ca {${dh.nodeGuid}} portnum 1 lid ${dstLid}-${dstLid} "${dh.name} HCA-1"`);
      return { out: out.join('\n') };
    }

    if (cmd === 'ibping'){
      if (args.includes('-S')){
        f.ibpingServer = true;
        return { out: `ibping server listening on ${h.name} (LID ${f.smRunning ? h.baseLid : 0}, GUID ${h.portGuid})... [background ready]` };
      }
      if (!f.smRunning) return { out: 'ibping: failed — no active Subnet Manager (Base lid is 0).' };
      let target = null;
      const lIdx = args.indexOf('-L'), gIdx = args.indexOf('-G');
      if (lIdx >= 0 && args[lIdx + 1]){
        const found = findNodeByLid(f, parseInt(args[lIdx + 1], 10));
        if (found && found.kind === 'host') target = found.obj;
      } else if (gIdx >= 0 && args[gIdx + 1]){
        target = findHostByGuid(f, args[gIdx + 1]);
      } else if (args[0] && /^\d+$/.test(args[0])){
        const found = findNodeByLid(f, parseInt(args[0], 10));
        if (found && found.kind === 'host') target = found.obj;
      }
      if (!target) return { out: 'usage: ibping -S  |  ibping -L <LID>  |  ibping -G <GUID>' };
      if (!canCommunicatePKey(f, h, target)){
        return { out: `ibwarn: ibping to ${target.name} (LID ${target.baseLid}) FAILED: PKey partition violation! (Limited-to-Limited communication blocked by HCA data-plane enforcement)` };
      }
      if (f.creditLoop){
        return { out: `ibwarn: ibping to ${target.name} (LID ${target.baseLid}) timed out — fabric credit loop deadlock detected!` };
      }
      return { out: [
        `Pong from ${target.name} (Lid ${target.baseLid}): time 0.094 ms`,
        `Pong from ${target.name} (Lid ${target.baseLid}): time 0.088 ms`,
        `Pong from ${target.name} (Lid ${target.baseLid}): time 0.085 ms`,
        `--- ${target.name} (Lid ${target.baseLid}) ibping statistics ---`,
        `3 packets transmitted, 3 received, 0% packet loss, rtt min/avg/max = 0.085/0.089/0.094 ms`
      ].join('\n') };
    }

    if (cmd === 'smpquery'){
      if (!f.smRunning) return { out: 'smpquery: failed — no active Subnet Manager in fabric.' };
      const op = (args[0] || '').toLowerCase();
      const lid = parseInt(args[1], 10);
      const found = findNodeByLid(f, lid);
      if (!op || !found) return { out: 'usage: smpquery <ND|PKeys|sl2vl|vlarb> <LID> [PORT]' };
      if (op === 'nd' || op === 'nodedesc'){
        return { out: `Node Description:...............${found.kind === 'host' ? found.obj.name + ' HCA-1' : found.obj.name}` };
      }
      if (op === 'pkeys'){
        if (found.kind !== 'host') return { out: `0xffff (Switch Port 0)` };
        const ks = hostPKeys(f, found.obj);
        const row = ks.map(k => k.hex).join(' ');
        const desc = ks.map(k => `${k.hex} (${k.name}: ${k.role.toUpperCase()})`).join(', ');
        return { out: `   0: ${row}\n# Active PKeys for ${found.obj.name} LID ${lid}: ${desc}` };
      }
      if (op === 'sl2vl'){
        const vals = f.sm.sl2vl.map(v => String(v).padStart(2)).join('|');
        return { out: `# SL2VL table: Lid ${lid}\n#                SL: | 0| 1| 2| 3| 4| 5| 6| 7| 8| 9|10|11|12|13|14|15|\nports: in  0, out  0: |${vals}|` };
      }
      if (op === 'vlarb'){
        const vls = [];
        const wts = [];
        for (let i = 0; i < 8; i++){
          const p = f.sm.vlarb[i] || [0, 0];
          vls.push(('0x' + p[0].toString(16)).padEnd(4));
          wts.push(('0x' + p[1].toString(16).toUpperCase().padStart(2,'0')).padEnd(4));
        }
        return { out: [
          `# VLArbitration tables: Lid ${lid} port 0 LowCap 8 HighCap 8`,
          `# Low priority VL Arbitration Table:`,
          `VL    : |0x0 |0x1 |0x2 |0x3 |0x0 |0x0 |0x0 |0x0 |`,
          `WEIGHT: |0xA0|0x70|0x32|0x19|0x0 |0x0 |0x0 |0x0 |`,
          `# High priority VL Arbitration Table:`,
          `VL    : |${vls.join('|')}|`,
          `WEIGHT: |${wts.join('|')}|`
        ].join('\n') };
      }
      return { out: `smpquery: unsupported operation "${args[0]}". Try ND, PKeys, sl2vl, or vlarb.` };
    }

    if (cmd === 'perfquery'){
      const lid = parseInt(args[0], 10);
      const port = parseInt(args[1] || '1', 10);
      const sw = Object.values(f.switches).find(s => s.lid === lid);
      if (!sw) return { out: 'usage: perfquery <LID> <PORT>  (e.g. perfquery 5 4 or perfquery 7 4)' };
      // Increment live counters dynamically based on routing/AR/link state
      if (sw.lid === 5 && sw.ib14Up) sw.xmitData += (f.sm.arMode ? 1245000 : 2100000);
      if (sw.lid === 7){
        if (!f.switches.spine01.ib14Up) sw.xmitData += 2480000;
        else if (f.sm.arMode || f.sm.lmc >= 1) sw.xmitData += 1238000;
      }
      return { out: [
        `# Port counters: Lid ${lid} port ${port} (${sw.name})`,
        `PortSelect:......................${port}`,
        `SymbolErrorCounter:..............${f.badCableHost ? 4821 : 0}`,
        `LinkErrorRecoveryCounter:........0`,
        `PortRcvErrors:...................0`,
        `XmitData:........................${sw.xmitData}`,
        `RcvData:.........................${Math.round(sw.xmitData * 0.96)}`
      ].join('\n') };
    }

    if (cmd === 'mlxlink'){
      const bad = f.badCableHost && (this.host === f.badCableHost || clean.includes('mt4129_pciconf0') && f.badCableHost === 'gpu01' && this.host === 'gpu01');
      const isBadHere = f.badCableHost === this.host;
      const raw = isBadHere ? '3.4e-09' : h.rawBer;
      const eff = isBadHere ? '4.8E-118' : h.effBer;
      const status = isBadHere ? 'UNDERPERFORMING BER (FEC AT LIMIT — REPLACE CABLE!)' : 'GOOD (Raw BER < 1e-12, Effective BER < 1.5E-254)';
      const lines = [
        `Operational Info (${h.name} / ${h.mst})`,
        `--------------------------------------------------`,
        `State                           : ${f.smRunning ? 'Active' : 'Initializing'}`,
        `Physical state                  : LinkUp`,
        `Speed                           : ${h.speed} (${h.rate} Gb/s)`,
        `FEC                             : Standard RS-FEC - RS(544,514)`,
        `Cable Type                      : ${h.cable}`
      ];
      if (args.includes('-m')){
        lines.push(`Module Info                     : NVIDIA LinkX ${h.cable}`);
        lines.push(`Temperature [C]                 : ${isBadHere ? '61 (Warn)' : '38'}`);
      }
      if (args.includes('-c') || args.includes('-e')){
        lines.push(`Raw Physical BER (pre-FEC)      : ${raw}`);
        lines.push(`Effective Physical BER (post)   : ${eff}`);
        lines.push(`Eye Opening Grade               : ${isBadHere ? '12 (Degraded)' : '96 (Healthy)'}`);
        lines.push(`CVT Assessment                  : ${status}`);
      }
      return { out: lines.join('\n') };
    }

    if (cmd === 'ibdiagnet'){
      if (!f.smRunning) return { out: 'ibdiagnet: ERROR — No active Subnet Manager found in fabric!' };
      const errs = [];
      if (f.creditLoop) errs.push('  -E- CREDIT LOOP DETECTED: Cyclic buffer-credit dependency on LEAF01 -> SPINE01 -> LEAF02 -> SPINE02 (routing_engine=minhop). Switch to updn or ftree!');
      if (f.badCableHost) errs.push(`  -E- HIGH SYMBOL ERROR / BER on ${f.badCableHost} (${f.hosts[f.badCableHost].mst}): Effective BER > 1.5E-254. Inspect with mlxlink -d ${f.hosts[f.badCableHost].mst} -c -e.`);
      if (f.wrongNeighbour) errs.push('  -W- WRONG NEIGHBOUR: LEAF02 port 4 connected to unexpected GUID vs Topology File.');
      const arNote = f.sm.arMode ? 'Adaptive Routing: ENABLED (ar_mode=1)' : 'Adaptive Routing: disabled';
      return { anim:true, out: [
        '---------- ibdiagnet Fabric Health Report ----------',
        `Fabric Discovery: 6 HCAs, 4 Switches, 10 Active Links`,
        `Master SM: ${f.smMaster} (LID ${f.hosts[f.smMaster].baseLid}), routing_engine=${f.sm.routing}, LMC=${f.sm.lmc}`,
        arNote,
        `QoS: ${f.sm.qos ? 'ENABLED (' + f.sm.maxVls + ' VLs)' : 'disabled'} | Partitions: ${f.sm.partitions.length}`,
        `Summary: ${errs.length} error(s), 0 fatal PM counters`,
        ...(errs.length ? errs : ['  -I- Fabric routing, PKeys, and link integrity checks PASSED (0 errors).'])
      ].join('\n') };
    }

    if (cmd === 'ib_write_bw' || cmd === 'ib_send_bw'){
      if (!f.smRunning) return { out: `${cmd}: Unable to reach peer — IB port not Active.` };
      const sIdx = args.indexOf('-S');
      const sl = sIdx >= 0 ? parseInt(args[sIdx + 1], 10) : 0;
      const inf = args.includes('--run_infinitely');
      const gbits = args.includes('--report_gbits');
      const targetArg = args.find(a => /^\d+\.\d+\.\d+\.\d+$/.test(a) || f.hosts[a]);
      if (!targetArg){
        return { out: `************************************\n* Waiting for client to connect... *\n* (${cmd} server listening on SL=${sl}) *\n************************************` };
      }
      // Compute dynamic QoS share if QoS is enabled
      let bwGbps = h.rate * 0.92;
      if (f.sm.qos){
        const vl = f.sm.sl2vl[sl] != null ? f.sm.sl2vl[sl] : 0;
        const tot = f.sm.vlarb.reduce((a, p) => a + p[1], 0) || 1;
        const entry = f.sm.vlarb.find(p => p[0] === vl);
        const w = entry ? entry[1] : 10;
        bwGbps = +(h.rate * (w / tot)).toFixed(2);
      }
      if (f.badCableHost === this.host) bwGbps = +(bwGbps * 0.22).toFixed(2);
      const val = gbits ? bwGbps.toFixed(2) : (bwGbps * 125).toFixed(2);
      const unit = gbits ? 'Gb/sec' : 'MB/sec';
      const peak = inf ? '0.00' : (gbits ? (bwGbps * 1.03).toFixed(2) : (bwGbps * 128).toFixed(2));
      return { out: [
        `---------------------------------------------------------------------------------------`,
        `                    RDMA_Write BW Test (${h.name} -> ${targetArg}, SL=${sl}, VL=${f.sm.sl2vl[sl]||0})`,
        ` #bytes     #iterations    BW peak[${unit}]    BW average[${unit}]   MsgRate[Mpps]`,
        ` 65536      223060         ${peak.padEnd(18)} ${val.padEnd(21)} ${(bwGbps / 524).toFixed(6)}`,
        `---------------------------------------------------------------------------------------`
      ].join('\n') };
    }

    if (cmd === 'ib_write_lat'){
      if (!f.smRunning) return { out: 'ib_write_lat: IB port not Active.' };
      const targetArg = args.find(a => /^\d+\.\d+\.\d+\.\d+$/.test(a) || f.hosts[a]);
      if (!targetArg) return { out: 'Waiting for client to connect... (ib_write_lat server ready)' };
      const lat = f.badCableHost === this.host ? '18.42' : (h.rate >= 400 ? '0.84' : '1.38');
      return { out: [
        `---------------------------------------------------------------------------------------`,
        `                    RDMA_Write Latency Test (${h.name} -> ${targetArg})`,
        ` #bytes #iterations    t_min[usec]    t_max[usec]  t_typical[usec]    t_avg[usec]`,
        ` 2      1000           ${(parseFloat(lat)-0.08).toFixed(2).padEnd(14)} ${(parseFloat(lat)+0.24).toFixed(2).padEnd(12)} ${lat.padEnd(18)} ${lat}`,
        `---------------------------------------------------------------------------------------`
      ].join('\n') };
    }

    if (cmd === 'ibdump'){
      const wIdx = args.indexOf('-w');
      const fname = wIdx >= 0 && args[wIdx + 1] ? args[wIdx + 1] : 'ib_capture.pcap';
      f.captures[fname] = true;
      return { anim:true, out: [
        `Initiating InfiniBand packet capture on ${h.dev} port 1 -> ${fname}`,
        `Capturing native IB frames (LRH + BTH + DETH + Payload + ICRC/VCRC)...`,
        `Frame 1: LRH[SLID=${h.baseLid} DLID=2 SL=0 VL=0] BTH[Op=RDMA_WRITE_ONLY QP=0x000142 PKey=0xffff] DETH[rkey=0x4a10f2] ICRC=OK VCRC=OK`,
        `Frame 2: LRH[SLID=2 DLID=${h.baseLid} SL=0 VL=0] BTH[Op=RC_ACK QP=0x000142 PKey=0xffff] ICRC=OK VCRC=OK`,
        `Captured 12 packets into ${fname}. Ready for Wireshark analysis.`
      ].join('\n') };
    }

    if (cmd === 'watch'){
      // Execute inner command once in simulation
      const m = clean.match(/['"](.+)['"]$/);
      if (m){
        const inner = m[1];
        if (inner.includes('perfquery 5') && inner.includes('perfquery 7')){
          const r5 = this.execLinuxCmd('perfquery 5 4');
          const r7 = this.execLinuxCmd('perfquery 7 4');
          return { out: `SPINE01-SX6036 (LID 5):\n${pipeFilter(r5.out, ['grep XmitData'])}\nSPINE02-SX6790 (LID 7):\n${pipeFilter(r7.out, ['grep XmitData'])}` };
        }
      }
      return { out: 'watch: ran snapshot (use perfquery 5 4 | grep XmitData and perfquery 7 4 | grep XmitData).' };
    }

    return { out: `bash: ${cmd}: command not found. Type "help" to see all simulated InfiniBand commands.` };
  }
}

window.SIMCORE = { newFabric, applyOpenSMConfig, hostPKeys, canCommunicatePKey, parseOpenSMConf, clone };
window.SIMSHELL = { Shell };
})();
