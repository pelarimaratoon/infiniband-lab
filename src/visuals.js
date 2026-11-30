// Interactive Visual Lab: 4 Live Visual Simulators (Topology/Routing/Credit-Loop, RDMA/GPUDirect, Packet Inspector, QoS Calculator)
window.VIZLAB = (function(){
  const state = {
    tab: 'topo',
    // Topology state
    routing: 'ftree', // minhop | updn | ftree | ar | loop
    lmc: 0,
    spine1Down: false,
    selNode: 'SPINE01-SX6036',
    // RDMA state
    rdmaMode: 'rdma', // tcp | rdma | gdr | gds
    // Packet state
    pktInterSubnet: true,
    pktSeg: 'LRH',
    // QoS state
    linkSpeed: 40,
    w0: 100, w1: 50, w2: 20, w3: 10,
    soloMode: false
  };

  const NODE_INFO = {
    'SPINE01-SX6036': { role:'Spine Switch (Managed)', lid:'5', guid:'0x0002c90200425380', os:'MLNX-OS 3.9 / Onyx', note:'Core root switch in ib-osm-roots.cfg. Supports L2 & local-port-load Adaptive Routing.' },
    'SPINE02-SX6790': { role:'Spine Switch (Managed)', lid:'7', guid:'0x506b4b0300599750', os:'MLNX-OS 3.9 / Onyx', note:'Secondary Spine root switch providing equal-cost Fat-Tree & AR failover paths.' },
    'LEAF01-IS5022':  { role:'Leaf Switch (8-port 40G QSFP)', lid:'4', guid:'0x0002c902004e0790', os:'Unmanaged IB ASIC', note:'Connects ubuntu1, gpu01, ubuntu3 to both Spine switches via LFT lookup.' },
    'LEAF02-IS5030':  { role:'Leaf Switch (36-port IB)', lid:'6', guid:'0x0002c90300759bc0', os:'Unmanaged IB ASIC', note:'Connects ubuntu2, gpu02, storage01 to both Spine switches.' },
    'ubuntu1':   { role:'Host / Master SM (OpenSM)', lid:'1 (LMC1: 8,9)', guid:'0x0002c90300f97611', os:'MLNX_OFED 24.x', note:'Runs active Master OpenSM, pushes LFTs, PKeys, SL2VL & VLArb via MADs.' },
    'gpu01':     { role:'AI GPU Node (400G NDR)', lid:'8 (LMC1: 14,15)', guid:'0xb8599f0300e95860', os:'ConnectX-7 + GPUDirect', note:'Runs NCCL AllReduce elephant flows directly from GPU HBM via GPUDirect RDMA.' },
    'ubuntu2':   { role:'Compute Host (Client/Server)', lid:'2 (LMC1: 10,11)', guid:'0x0002c90300409251', os:'MLNX_OFED 24.x', note:'Isolated Limited PKey tenant in AI_Partition; ib_write_bw / ibping peer.' },
    'storage01': { role:'Shared Parallel Storage (Full PKey)', lid:'12 (LMC1: 18,19)', guid:'0x0002c90300f97661', os:'WekaFS / GDS', note:'Full member of BOTH AI_Partition (0x8001) and GPU_Partition (0x8002).' }
  };

  const PKT_SEGS = {
    LRH: { name:'LRH — Local Routing Header', bits:'64 bits (Always Present)', layer:'Link / Local Routing Layer', fields:['VL (4 bits) — Virtual Lane (0–15)', 'SL (4 bits) — Service Level (0–15)', 'DLID (16 bits) — Destination Local ID', 'SLID (16 bits) — Source Local ID', 'LNH — Link Next Header (GRH vs BTH)'], desc:'Used by every InfiniBand switch ASIC to look up the Destination LID in its Linear Forwarding Table (LFT) and switch packets within a single subnet.' },
    GRH: { name:'GRH — Global Routing Header', bits:'320 bits (Optional — Inter-Subnet)', layer:'Network Layer (IB Routers)', fields:['IPVer / TClass / FlowLabel (IPv6-like)', 'SGID (128 bits) — Source Global ID (64b Prefix + 64b GUID)', 'DGID (128 bits) — Destination Global ID', 'HopLimit — Prevents inter-subnet loops'], desc:'Included only when crossing InfiniBand Routers between separate subnets (or for multicast/RoCEv2). Analogy: Full street + city + country address.' },
    BTH: { name:'BTH — Base Transport Header', bits:'96 bits (Always Present)', layer:'Transport Layer (HCA Hardware)', fields:['Opcode (8 bits) — RDMA READ / WRITE / SEND / ACK', 'PKey (16 bits) — Partition Key (Bit 15 = Full/Limited)', 'DestQP (24 bits) — Destination Queue Pair', 'PSN (24 bits) — Packet Sequence Number (in-order RC)'], desc:'Processed completely in ConnectX HCA hardware! Identifies the target Queue Pair, validates PKey membership, and drives RC sequencing/ACKs.' },
    DETH: { name:'DETH / RETH — Extended Transport Header', bits:'64–128 bits (Op-Specific)', layer:'Transport Layer Metadata', fields:['Virtual Address (64 bits) — Remote Memory Pointer (RETH)', 'R_Key (32 bits) — Remote Memory Registration Key', 'DMA Length (32 bits) — Exact RDMA transfer size', 'Q_Key / Source QP (DETH for UD / MADs)'], desc:'Carries the remote memory address and rkey authorization token so the destination HCA writes directly into registered RAM/GPU HBM without CPU involvement.' },
    PAY: { name:'Payload — Application / Tensor Data', bits:'Up to 4096 bytes (4 KB MTU)', layer:'Upper Layer (MPI / NCCL / NVMe-oF)', fields:['Actual RDMA memory content (e.g., AI gradient slice)', 'Standard InfiniBand active_mtu = 4096 bytes', '1 VL Arbitration Credit ≈ 1 MTU (4096 bytes)'], desc:'Zero-copy payload read directly from source application or GPU memory by HCA DMA and placed directly into remote memory.' },
    CRC: { name:'ICRC + VCRC — Dual Cyclic Redundancy Check', bits:'32-bit ICRC + 16-bit VCRC', layer:'End-to-End & Hop-by-Hop Integrity', fields:['ICRC (Invariant CRC, 32-bit) — End-to-end invariant fields; verified at destination HCA', 'VCRC (Variant CRC, 16-bit) — Covers ALL fields including hop-varying LRH/VL; recomputed at every switch hop'], desc:'Guarantees silent corruption cannot pass undetected across multi-hop fabrics while allowing switches to update VL/LRH safely.' }
  };

  function render(host, esc, ic){
    const tabs = [
      ['topo', 'Fabric & Routing Simulator'],
      ['rdma', 'RDMA & GPUDirect Animator'],
      ['pkt',  'InfiniBand Packet Inspector'],
      ['qos',  'Live QoS & VLArb Calculator']
    ];
    host.innerHTML = `<div class="view">
      <div class="hdr"><div><div class="eyebrow">Interactive Visual Lab</div><h1>InfiniBand Architecture &amp; Protocol Simulators</h1>
      <p>Explore live Leaf-Spine routing, Credit-Loop deadlocks, Zero-Copy RDMA / GPUDirect data paths, clickable IB packet headers, and real-time QoS VL arbitration math.</p></div></div>
      <div class="tabs" id="vtabs" style="max-width:100%;margin-bottom:18px;flex-wrap:wrap">${tabs.map(([k,l]) => `<button data-vt="${k}" class="${state.tab===k?'on':''}">${l}</button>`).join('')}</div>
      <div id="vcontent"></div></div>`;
    host.querySelectorAll('#vtabs button').forEach(b => b.onclick = () => { state.tab = b.dataset.vt; render(host, esc, ic); });
    const box = host.querySelector('#vcontent');
    if (state.tab === 'topo') drawTopo(box, esc);
    else if (state.tab === 'rdma') drawRdma(box, esc);
    else if (state.tab === 'pkt') drawPkt(box, esc);
    else drawQos(box, esc);
  }

  function drawTopo(box, esc){
    const r = state.routing;
    const s1Down = state.spine1Down;
    const isLoop = r === 'loop';
    // Determine link classes
    const l1_s1 = isLoop ? 'loop' : (!s1Down ? 'act' : 'dead');
    const s1_l2 = isLoop ? 'loop' : (!s1Down ? 'act' : 'dead');
    const l1_s2 = isLoop ? 'loop' : (s1Down || r === 'ftree' || r === 'ar' || state.lmc === 1 ? 'alt' : '');
    const s2_l2 = isLoop ? 'loop' : (s1Down || r === 'ftree' || r === 'ar' || state.lmc === 1 ? 'alt' : '');
    const info = NODE_INFO[state.selNode] || NODE_INFO['SPINE01-SX6036'];
    const modeDesc = {
      minhop: '<b>MINHOP:</b> Always takes the first shortest path (via SPINE01 only). Zero congestion awareness, SPINE02 sits idle, and cyclic flows risk Credit Loop deadlocks!',
      updn:   '<b>UPDN (Up/Down):</b> Strictly goes UP (Leaf01 → Spine) then DOWN (Spine → Leaf02) — never going UP again after going DOWN. Mathematically guaranteed deadlock-free, but limited load balancing.',
      ftree:  '<b>Fat-Tree (ftree):</b> Splits flows statically across ALL equal-cost Spines (SPINE01 & SPINE02). Deadlock-free with high fabric utilization; enable LMC=1 for multi-LID path diversity.',
      ar:     '<b>Adaptive Routing (AR):</b> Dynamically monitors real-time port load and spreads repetitive low-entropy AI elephant flows across SPINE01 & SPINE02 mid-flow (and instantaneously fails over if a spine link drops!).',
      loop:   '<b>CREDIT LOOP DEADLOCK (MINHOP Fault):</b> Flow 1 (Leaf01 → Spine01 → Leaf02) and reverse Flow 2 (Leaf02 → Spine02 → Leaf01) form a cyclic buffer-credit dependency: Leaf01 waits on Spine01 → Spine01 waits on Leaf02 → Leaf02 waits on Spine02 → Spine02 waits on Leaf01! Fix: switch to UPDN or Fat-Tree.'
    }[r];

    box.innerHTML = `<div class="grid" style="grid-template-columns:minmax(0,1.45fr) minmax(300px,.85fr);gap:18px;align-items:start">
      <div class="card" style="padding:16px">
        <div class="row" style="margin-bottom:12px">
          <div class="chips" id="rmodes">
            <button data-r="minhop" class="${r==='minhop'?'on':''}">MINHOP</button>
            <button data-r="updn" class="${r==='updn'?'on':''}">UPDN</button>
            <button data-r="ftree" class="${r==='ftree'?'on':''}">Fat-Tree</button>
            <button data-r="ar" class="${r==='ar'?'on':''}">Adaptive Routing</button>
            <button data-r="loop" class="${r==='loop'?'on':''}" style="${r==='loop'?'background:var(--bad);border-color:var(--bad)':''}">Simulate Credit Loop</button>
          </div>
          <span class="spacer"></span>
          <button class="btn sm" id="tlmc">LMC: ${state.lmc} (${1<<state.lmc} LID${state.lmc?'s':''}/port)</button>
          <button class="btn sm" id="ts1" style="${s1Down?'border-color:var(--bad);color:var(--bad)':''}">${s1Down?'Restore SPINE01 Link':'Shutdown SPINE01 ib 1/4'}</button>
        </div>
        <div class="vizstage">
          <svg viewBox="0 0 740 380">
            <!-- Links Spine <-> Leaf -->
            <line x1="210" y1="86" x2="210" y2="180" class="vlink ${l1_s1}"/>
            <line x1="210" y1="86" x2="530" y2="180" class="vlink ${s1_l2}"/>
            <line x1="530" y1="86" x2="210" y2="180" class="vlink ${l1_s2}"/>
            <line x1="530" y1="86" x2="530" y2="180" class="vlink ${s2_l2}"/>
            <!-- Links Leaf <-> Hosts -->
            <line x1="165" y1="230" x2="110" y2="300" class="vlink act"/>
            <line x1="255" y1="230" x2="290" y2="300" class="vlink act"/>
            <line x1="485" y1="230" x2="455" y2="300" class="vlink act"/>
            <line x1="575" y1="230" x2="635" y2="300" class="vlink alt"/>
            <!-- Link Labels -->
            <text x="155" y="138" fill="#8ea3c9" font-size="11" font-family="monospace">ib 1/1</text>
            <text x="390" y="122" fill="${s1Down?'#fb7185':'#8ea3c9'}" font-size="11" font-family="monospace">${s1Down?'ib 1/4 [DOWN]':'ib 1/4'}</text>
            ${isLoop ? '<text x="370" y="156" text-anchor="middle" fill="#fb7185" font-size="13" font-weight="800">CYCLIC CREDIT WAIT — DEADLOCK!</text>' : ''}
            <!-- SPINES -->
            <g class="vnode ${state.selNode==='SPINE01-SX6036'?'sel':''}" data-n="SPINE01-SX6036">
              <rect x="115" y="34" width="190" height="52" rx="12" fill="#172542" stroke="${s1Down?'#fb7185':'#38bdf8'}" stroke-width="2"/>
              <text x="210" y="56" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">SPINE01-SX6036</text>
              <text x="210" y="74" text-anchor="middle" fill="#94a3b8" font-size="11">LID 5 · MLNX-OS · AR Cap</text>
            </g>
            <g class="vnode ${state.selNode==='SPINE02-SX6790'?'sel':''}" data-n="SPINE02-SX6790">
              <rect x="435" y="34" width="190" height="52" rx="12" fill="#172542" stroke="#2dd4bf" stroke-width="2"/>
              <text x="530" y="56" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">SPINE02-SX6790</text>
              <text x="530" y="74" text-anchor="middle" fill="#94a3b8" font-size="11">LID 7 · MLNX-OS · AR Cap</text>
            </g>
            <!-- LEAVES -->
            <g class="vnode ${state.selNode==='LEAF01-IS5022'?'sel':''}" data-n="LEAF01-IS5022">
              <rect x="120" y="180" width="180" height="50" rx="12" fill="#16283d" stroke="#76b900" stroke-width="2"/>
              <text x="210" y="202" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">LEAF01-IS5022</text>
              <text x="210" y="219" text-anchor="middle" fill="#94a3b8" font-size="11">LID 4 · LFT Switch ASIC</text>
            </g>
            <g class="vnode ${state.selNode==='LEAF02-IS5030'?'sel':''}" data-n="LEAF02-IS5030">
              <rect x="440" y="180" width="180" height="50" rx="12" fill="#16283d" stroke="#76b900" stroke-width="2"/>
              <text x="530" y="202" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">LEAF02-IS5030</text>
              <text x="530" y="219" text-anchor="middle" fill="#94a3b8" font-size="11">LID 6 · LFT Switch ASIC</text>
            </g>
            <!-- HOSTS -->
            <g class="vnode ${state.selNode==='ubuntu1'?'sel':''}" data-n="ubuntu1">
              <rect x="35" y="300" width="150" height="52" rx="11" fill="#131f33" stroke="#a78bfa" stroke-width="2"/>
              <text x="110" y="322" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">ubuntu1 (SM)</text>
              <text x="110" y="340" text-anchor="middle" fill="#a78bfa" font-size="11">${state.lmc?'LID 8, 9':'LID 1'} · OpenSM</text>
            </g>
            <g class="vnode ${state.selNode==='gpu01'?'sel':''}" data-n="gpu01">
              <rect x="215" y="300" width="150" height="52" rx="11" fill="#131f33" stroke="#76b900" stroke-width="2"/>
              <text x="290" y="322" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">gpu01 (NDR)</text>
              <text x="290" y="340" text-anchor="middle" fill="#76b900" font-size="11">${state.lmc?'LID 14, 15':'LID 8'} · 400G HCA</text>
            </g>
            <g class="vnode ${state.selNode==='ubuntu2'?'sel':''}" data-n="ubuntu2">
              <rect x="385" y="300" width="145" height="52" rx="11" fill="#131f33" stroke="#60a5fa" stroke-width="2"/>
              <text x="457" y="322" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">ubuntu2</text>
              <text x="457" y="340" text-anchor="middle" fill="#60a5fa" font-size="11">${state.lmc?'LID 10, 11':'LID 2'} · Limited</text>
            </g>
            <g class="vnode ${state.selNode==='storage01'?'sel':''}" data-n="storage01">
              <rect x="555" y="300" width="155" height="52" rx="11" fill="#131f33" stroke="#fb923c" stroke-width="2"/>
              <text x="632" y="322" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">storage01</text>
              <text x="632" y="340" text-anchor="middle" fill="#fb923c" font-size="11">${state.lmc?'LID 18, 19':'LID 12'} · Full PKey</text>
            </g>
          </svg>
        </div>
        <div class="note ${isLoop?'warn':'ok'}" style="margin-top:12px">${modeDesc}</div>
      </div>
      <div class="card">
        <div class="eyebrow">Node Inspector (Click any SVG device)</div>
        <h2 style="margin:6px 0">${esc(state.selNode)}</h2>
        <table>
          <tr><th>Role</th><td>${esc(info.role)}</td></tr>
          <tr><th>LID</th><td><code>${esc(info.lid)}</code></td></tr>
          <tr><th>GUID</th><td><code>${esc(info.guid)}</code></td></tr>
          <tr><th>Stack / OS</th><td>${esc(info.os)}</td></tr>
        </table>
        <p class="small muted">${esc(info.note)}</p>
        <div class="note" style="margin-top:12px"><b>Key Exam Concept:</b> Click <b>LMC</b> to see how <code>lmc 1</code> assigns 2 LIDs per port (e.g., 10 &amp; 11) so switches map each LID to a different Spine! Click <b>Shutdown SPINE01</b> to watch traffic fail over to SPINE02.</div>
      </div>
    </div>`;

    box.querySelectorAll('#rmodes button').forEach(b => b.onclick = () => { state.routing = b.dataset.r; drawTopo(box, esc); });
    box.querySelector('#tlmc').onclick = () => { state.lmc = state.lmc ? 0 : 1; drawTopo(box, esc); };
    box.querySelector('#ts1').onclick = () => { state.spine1Down = !state.spine1Down; drawTopo(box, esc); };
    box.querySelectorAll('.vnode').forEach(g => g.onclick = () => { state.selNode = g.dataset.n; drawTopo(box, esc); });
  }

  function drawRdma(box, esc){
    const m = state.rdmaMode;
    const meta = {
      tcp:  { title:'Traditional TCP/IP Networking (Copy-Based)', lat:'~10–100 µs', cpu:'High (90–100% under heavy load)', copies:'4+ Memory Copies (App ↔ Kernel ↔ NIC on both sides)', path:'App → Socket → TCP/IP → Kernel Buffer → Driver → NIC → Wire → NIC → Driver → Kernel → Socket → App', color:'#fb7185' },
      rdma: { title:'InfiniBand Native RDMA (Zero-Copy, Kernel Bypass)', lat:'~1–2 µs', cpu:'~5–10% (QP setup & CQ poll only)', copies:'0 Copies (Direct NIC-to-RAM DMA via lkey/rkey)', path:'Source App RAM ──(lkey/DMA)──▶ HCA Send Queue (QP) ──▶ IB Fabric ──▶ Remote HCA (validates rkey) ──(DMA)──▶ Dest App RAM + CQ', color:'#76b900' },
      gdr:  { title:'GPUDirect RDMA (Multi-Node GPU Training)', lat:'< 1 µs (NDR)', cpu:'Bypassed (CPU, OS & System RAM bypassed)', copies:'0 Host Copies (GPU HBM ↔ ConnectX HCA directly)', path:'Host 1 GPU HBM ──(PCIe Peer DMA)──▶ ConnectX HCA ──▶ IB Fabric ──▶ Host 2 ConnectX HCA ──(Peer DMA)──▶ Host 2 GPU HBM', color:'#2dd4bf' },
      gds:  { title:'GPUDirect Storage — GDS (AI Data Loading)', lat:'Ultra-Low I/O', cpu:'Bypassed (CPU, OS & System RAM bypassed)', copies:'0 Bounce Buffers (NVMe/WekaFS ↔ GPU HBM directly)', path:'NVMe / Parallel Storage (WekaFS, IBM Spectrum Scale) ──(Direct DMA)──▶ GPU HBM Memory', color:'#a78bfa' }
    }[m];

    box.innerHTML = `<div class="card">
      <div class="chips" id="rdmamodes" style="margin-bottom:14px">
        <button data-m="tcp" class="${m==='tcp'?'on':''}">1. Traditional TCP/IP</button>
        <button data-m="rdma" class="${m==='rdma'?'on':''}">2. Native IB RDMA (Zero-Copy)</button>
        <button data-m="gdr" class="${m==='gdr'?'on':''}">3. GPUDirect RDMA</button>
        <button data-m="gds" class="${m==='gds'?'on':''}">4. GPUDirect Storage (GDS)</button>
      </div>
      <div class="vizstage" style="padding:20px">
        <h3 style="color:${meta.color};margin:0 0 12px">${meta.title}</h3>
        <svg viewBox="0 0 780 230">
          <!-- Host 1 -->
          <rect x="20" y="18" width="245" height="194" rx="14" fill="#121d31" stroke="#2a3d60" stroke-width="2"/>
          <text x="142" y="40" text-anchor="middle" fill="#cbd5e1" font-weight="800" font-size="13">${m==='gds'?'AI Training Host':'Source Host (Node 1)'}</text>
          <rect x="40" y="54" width="205" height="42" rx="9" fill="${m==='gdr'||m==='gds'?'#1b3428':'#1d2c48'}" stroke="${meta.color}" stroke-width="2"/>
          <text x="142" y="79" text-anchor="middle" fill="#fff" font-weight="700" font-size="12.5">${m==='gdr'||m==='gds'?'NVIDIA GPU HBM Memory':'App Memory (MR + lkey)'}</text>
          <rect x="40" y="106" width="205" height="36" rx="8" fill="#182235" stroke="${m==='tcp'?'#fb7185':'#334155'}" stroke-dasharray="${m==='tcp'?'':'4 4'}"/>
          <text x="142" y="128" text-anchor="middle" fill="${m==='tcp'?'#fda4af':'#64748b'}" font-size="11.5">${m==='tcp'?'CPU + OS Kernel + TCP/IP (COPY x2)':'CPU / OS Kernel / SysRAM (BYPASSED)'}</text>
          <rect x="40" y="154" width="205" height="42" rx="9" fill="#162a3d" stroke="#38bdf8" stroke-width="2"/>
          <text x="142" y="179" text-anchor="middle" fill="#fff" font-weight="700" font-size="12">${m==='tcp'?'Standard Ethernet NIC':'ConnectX HCA (QP: SQ / RQ / CQ)'}</text>

          <!-- Fabric / Storage -->
          <rect x="315" y="92" width="150" height="62" rx="12" fill="#15243b" stroke="${meta.color}" stroke-width="2.5"/>
          <text x="390" y="119" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">${m==='tcp'?'Ethernet Network':m==='gds'?'PCIe / NVMe-oF':'InfiniBand Fabric'}</text>
          <text x="390" y="138" text-anchor="middle" fill="#94a3b8" font-size="11">${m==='tcp'?'Packet Loss Possible':'Lossless Credit Flow'}</text>

          <!-- Host 2 or Storage -->
          <rect x="515" y="18" width="245" height="194" rx="14" fill="#121d31" stroke="#2a3d60" stroke-width="2"/>
          <text x="637" y="40" text-anchor="middle" fill="#cbd5e1" font-weight="800" font-size="13">${m==='gds'?'High-Speed Storage':'Destination Host (Node 2)'}</text>
          <rect x="535" y="54" width="205" height="42" rx="9" fill="${m==='gds'?'#2a2042':m==='gdr'?'#1b3428':'#1d2c48'}" stroke="${meta.color}" stroke-width="2"/>
          <text x="637" y="79" text-anchor="middle" fill="#fff" font-weight="700" font-size="12.5">${m==='gds'?'NVMe / WekaFS / Spectrum Scale':m==='gdr'?'Remote GPU HBM Memory':'Remote Memory (rkey verified)'}</text>
          <rect x="535" y="106" width="205" height="36" rx="8" fill="#182235" stroke="${m==='tcp'?'#fb7185':'#334155'}" stroke-dasharray="${m==='tcp'?'':'4 4'}"/>
          <text x="637" y="128" text-anchor="middle" fill="${m==='tcp'?'#fda4af':'#64748b'}" font-size="11.5">${m==='tcp'?'CPU + OS Kernel + TCP/IP (COPY x2)':'CPU / OS Kernel / SysRAM (BYPASSED)'}</text>
          <rect x="535" y="154" width="205" height="42" rx="9" fill="#162a3d" stroke="#38bdf8" stroke-width="2"/>
          <text x="637" y="179" text-anchor="middle" fill="#fff" font-weight="700" font-size="12">${m==='gds'?'Storage Controller / RDMA NIC':m==='tcp'?'Standard Ethernet NIC':'Remote ConnectX HCA (DMA)'}</text>

          <!-- Animated Data Flow Path -->
          ${m === 'tcp'
            ? '<path d="M142,96 L142,154 M245,175 L315,123 M465,123 L535,175 M637,154 L637,96" class="vlink loop"/>'
            : '<path d="M245,75 C275,75 275,175 245,175 M245,175 L315,123 M465,123 L535,175 M535,175 C505,175 505,75 535,75" class="vlink act"/>'
          }
        </svg>
      </div>
      <div class="grid g3" style="margin-top:16px">
        <div class="card" style="padding:14px"><div class="eyebrow">Typical Latency</div><b style="font-size:18px">${meta.lat}</b></div>
        <div class="card" style="padding:14px"><div class="eyebrow">Host CPU Involvement</div><b style="font-size:15px">${meta.cpu}</b></div>
        <div class="card" style="padding:14px"><div class="eyebrow">Memory Copies</div><b style="font-size:15px">${meta.copies}</b></div>
      </div>
      <div class="note ok" style="margin-top:14px"><b>Data Path:</b> ${meta.path}</div>
    </div>`;
    box.querySelectorAll('#rdmamodes button').forEach(b => b.onclick = () => { state.rdmaMode = b.dataset.m; drawRdma(box, esc); });
  }

  function drawPkt(box, esc){
    const segs = state.pktInterSubnet ? ['LRH','GRH','BTH','DETH','PAY','CRC'] : ['LRH','BTH','DETH','PAY','CRC'];
    if (!segs.includes(state.pktSeg)) state.pktSeg = 'LRH';
    const cur = PKT_SEGS[state.pktSeg];
    box.innerHTML = `<div class="card">
      <div class="row" style="margin-bottom:10px">
        <h3 style="margin:0">Click any packet segment to inspect fields</h3>
        <span class="spacer"></span>
        <button class="btn sm ${state.pktInterSubnet?'pri':''}" id="pktmode">${state.pktInterSubnet ? 'Mode: Inter-Subnet (IB Router — GRH Included)' : 'Mode: Intra-Subnet (Single SM — No GRH)'}</button>
      </div>
      <div class="pktrow">
        ${segs.map(k => `<button class="pktseg ${k==='GRH'?'opt':''} ${state.pktSeg===k?'on':''}" data-p="${k}"><b>${k}</b><small>${k==='LRH'?'SLID / DLID':k==='GRH'?'SGID / DGID (Opt)':k==='BTH'?'RDMA Op / QP':k==='DETH'?'Addr / rkey':k==='PAY'?'4KB MTU Data':'ICRC + VCRC'}</small></button>`).join('')}
      </div>
      <div class="card" style="background:var(--surf2);margin-top:12px">
        <div class="row"><span class="pill p">${cur.layer}</span><span class="pill b">${cur.bits}</span></div>
        <h2 style="margin:10px 0 6px">${cur.name}</h2>
        <p class="muted">${cur.desc}</p>
        <ul>${cur.fields.map(f => `<li><b>${esc(f.split('—')[0])}</b>${f.includes('—') ? ' — ' + esc(f.split('—')[1]) : ''}</li>`).join('')}</ul>
      </div>
      <div class="note" style="margin-top:12px"><b>Capture Tip:</b> Run <code>ibdump -d mlx4_0 -i 1 -w ib_capture.pcap</code> to inspect real LRH, GRH, BTH, DETH, and ICRC/VCRC frames in Wireshark.</div>
    </div>`;
    box.querySelector('#pktmode').onclick = () => { state.pktInterSubnet = !state.pktInterSubnet; drawPkt(box, esc); };
    box.querySelectorAll('.pktseg').forEach(b => b.onclick = () => { state.pktSeg = b.dataset.p; drawPkt(box, esc); });
  }

  function drawQos(box, esc){
    const ws = [state.w0, state.w1, state.w2, state.w3];
    const tot = ws.reduce((a,b)=>a+b, 0) || 1;
    const tenants = [
      { vl:0, sl:'SL0', name:'FinCorp (HFT MPI)', col:'var(--d1)', w:state.w0, k:'w0' },
      { vl:1, sl:'SL1', name:'BioGen (GPU RDMA)', col:'var(--d2)', w:state.w1, k:'w1' },
      { vl:2, sl:'SL2', name:'MediaCo (Storage)', col:'var(--d3)', w:state.w2, k:'w2' },
      { vl:3, sl:'SL3–SL14', name:'Spare / Low Priority', col:'var(--d4)', w:state.w3, k:'w3' }
    ];
    const confStr = `qos TRUE\nqos_max_vls 4\nqos_policy_file /etc/opensm/qos-policy.conf\nqos_sl2vl 0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,15\nqos_vlarb_high 0:${state.w0},1:${state.w1},2:${state.w2},3:${state.w3}`;

    box.innerHTML = `<div class="grid g2" style="align-items:start">
      <div class="card">
        <h3>Configure VL Arbitration Weights &amp; Link Speed</h3>
        <div class="row" style="margin:10px 0 16px">
          <div class="chips" id="qspd">
            ${[[40,'40G QDR'],[200,'200G HDR'],[400,'400G NDR'],[800,'800G XDR']].map(([s,l]) => `<button data-s="${s}" class="${state.linkSpeed===s?'on':''}">${l}</button>`).join('')}
          </div>
          <span class="spacer"></span>
          <button class="btn sm ${state.soloMode?'pri':''}" id="qsolo">${state.soloMode ? 'Traffic: FinCorp ONLY (100% link!)' : 'Traffic: All 4 Tenants Competing'}</button>
        </div>
        ${tenants.map(t => `<div style="margin:12px 0">
          <div class="row small" style="justify-content:space-between"><b>VL${t.vl} · ${t.name} (${t.sl})</b><code>${t.w} credits (0x${t.w.toString(16).toUpperCase().padStart(2,'0')})</code></div>
          <input type="range" min="1" max="200" value="${t.w}" data-k="${t.k}" class="qosslider">
        </div>`).join('')}
        <div class="note ok" style="margin-top:12px"><b>VL15 (SL15 — Subnet Manager):</b> Always bypasses the VL arbiter! Guaranteed management access even under 100% congestion.</div>
      </div>
      <div class="card">
        <h3>Live Switch Egress Bandwidth Allocation (${state.linkSpeed} Gbps)</h3>
        <table>
          <tr><th>VL</th><th>Hex</th><th>Share</th><th>Approx BW</th></tr>
          ${tenants.map((t, idx) => {
            const pct = state.soloMode ? (idx === 0 ? 100 : 0) : +(100 * t.w / tot).toFixed(1);
            const bw = +(state.linkSpeed * pct / 100).toFixed(1);
            return `<tr><td><b>VL${t.vl}</b> <span class="dim small">${t.sl}</span></td><td><code>0x${t.w.toString(16).toUpperCase().padStart(2,'0')}</code></td><td><b>${pct}%</b><div class="bar thin" style="margin-top:4px"><i style="width:${pct}%;background:${t.col}"></i></div></td><td><b>~${bw} Gbps</b></td></tr>`;
          }).join('')}
          <tr><td><b>VL15</b> <span class="dim small">SL15</span></td><td><code>Bypass</code></td><td colspan="2"><span class="pill g">Always Served (SM Reserved)</span></td></tr>
        </table>
        <h3 style="margin-top:16px">Generated /etc/opensm/opensm.conf</h3>
        <pre>${esc(confStr)}</pre>
        <div class="small muted">Apply live without restart: <code>kill -HUP $(pgrep opensm)</code> · Verify: <code>smpquery vlarb 1</code></div>
      </div>
    </div>`;

    box.querySelectorAll('#qspd button').forEach(b => b.onclick = () => { state.linkSpeed = +b.dataset.s; drawQos(box, esc); });
    box.querySelector('#qsolo').onclick = () => { state.soloMode = !state.soloMode; drawQos(box, esc); };
    box.querySelectorAll('.qosslider').forEach(inp => inp.oninput = e => { state[e.target.dataset.k] = +e.target.value; drawQos(box, esc); });
  }

  return { render };
})();
