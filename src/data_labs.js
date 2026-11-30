// Hands-on Objective Activities (all 16 objectives) + 8 Full Labs (3 Exam-Style + 5 Practice Labs)
(function(){
const ran = (f, re) => f.ran.some(l => re.test(l));

window.HANDSON = {
  '1.1': {
    intro: 'Inspect local InfiniBand speed, link layer, and test low-latency RDMA vs. Ethernet metrics.',
    steps: [
      { c:'ibstat', d:'Inspect local ConnectX HCA state, Physical state (LinkUp), Rate (40G QDR), Base LID, LMC, and SM LID.' },
      { c:'ib_write_lat 192.168.0.219', d:'Measure native InfiniBand RDMA Write latency (~1.38 µs vs. ~10–100 µs on traditional Ethernet).' }
    ],
    order: {
      title: 'Order the InfiniBand Speed Generations (Slowest → Fastest)',
      items: ['SDR (10 Gbps, 2002)', 'QDR (40 Gbps, 2008)', 'FDR (56 Gbps, 2011)', 'EDR (100 Gbps, 2015)', 'HDR (200 Gbps, 2018)', 'NDR (400 Gbps, 2021)', 'XDR (800 Gbps, 2023)', 'GDR* (1600 Gbps, 2026*)']
    }
  },
  '1.2': {
    intro: 'Verify the Linux InfiniBand kernel module stack from hardware driver (mlx5_core) up to user-space verbs (ib_uverbs).',
    steps: [
      { c:'lsmod | grep mlx', d:'Confirm Mellanox/NVIDIA base hardware drivers (mlx5_core/mlx4_core) and IB protocol drivers (mlx5_ib/mlx4_ib) are loaded.' },
      { c:'lsmod | grep ib_', d:'Verify the kernel RDMA core (ib_core) and user-space verbs interface (ib_uverbs) are active.' },
      { c:'ibv_devinfo', d:'Query HCA device capabilities through the ib_uverbs user-space verbs API.' }
    ],
    order: {
      title: 'Order the 5 InfiniBand Architecture Layers (Bottom → Top)',
      items: ['Physical Layer (Cables, QSFP/OSFP, bits)', 'Link Layer (Framing, CRC, VLs, Credits)', 'Network Layer (LID/GID, Subnet Manager, Routing)', 'Transport Layer (Queue Pairs, RC/UC/UD, RDMA)', 'Upper Layer (IPoIB, NVMe-oF, GPUDirect RDMA, MPI/NCCL)']
    }
  },
  '1.3': {
    intro: 'Inspect VPI HCA firmware configuration, switch inventory, and physical transceiver details.',
    steps: [
      { c:'mlxconfig -d /dev/mst/mt4129_pciconf0 q', d:'Inspect ConnectX VPI LINK_TYPE_P1 (InfiniBand vs. Ethernet mode) and SR-IOV settings.' },
      { c:'mlxlink -d /dev/mst/mt4129_pciconf0 -m', d:'Verify LinkX cable type (Passive DAC vs. Active AOC) and transceiver module telemetry.' },
      { c:'ibswitches', d:'List all InfiniBand switches in the fabric (IS5022, IS5030, SX6036, SX6790).' }
    ]
  },
  '1.4': {
    intro: 'Verify OFED driver version, Subnet Manager status, and 64-bit GUID / 16-bit LID / 128-bit GID addressing.',
    steps: [
      { c:'ofed_info', d:'Confirm NVIDIA MLNX_OFED is installed rather than unoptimized inbox OS drivers.' },
      { c:'modinfo mlx5_core | grep filename', d:'Verify the kernel module loads from updates/dkms (MLNX_OFED).' },
      { c:'ibaddr', d:'Display the port 128-bit GID (FE80::...) and assigned 16-bit LID range.' },
      { c:'sminfo', d:'Confirm the active Master Subnet Manager LID, GUID, and priority.' },
      { c:'ibhosts', d:'List all discovered InfiniBand hosts in the subnet.' }
    ],
    order: {
      title: 'Order the 4-Step InfiniBand Fabric Bring-Up Workflow',
      items: ['1. Hardware Setup (Install ConnectX HCAs & DAC/AOC cables)', '2. Driver Installation (Install MLNX_OFED / DOCA_OFED stack)', '3. Start Subnet Manager (Run opensm on one node or managed switch)', '4. Fabric Discovery (Validate peers with ibhosts, ibnodes, ibnetdiscover)']
    }
  },
  '2.1': {
    intro: 'Explore RDMA verbs capabilities and benchmark native zero-copy RDMA bandwidth and latency.',
    steps: [
      { c:'ibv_devinfo -v', d:'Inspect RDMA HCA max_mtu (4096), port state, and GID table via ibverbs.' },
      { c:'ib_write_bw --report_gbits 192.168.0.219', d:'Run an RDMA Write bandwidth test measuring zero-copy DMA throughput.' },
      { c:'ib_write_lat 192.168.0.219', d:'Run an RDMA Write latency test measuring microsecond responsiveness.' }
    ],
    order: {
      title: 'Order the InfiniBand Queue Pair (QP) RDMA Send Workflow',
      items: ['Application creates Queue Pair (ibv_create_qp) and registers MR (lkey/rkey)', 'Application posts Work Request to Send Queue (ibv_post_send)', 'Local HCA fetches buffer via DMA and transmits packets over fabric', 'Remote HCA validates rkey and writes directly into remote memory', 'Completion entry written to Completion Queue (CQ)', 'Application polls Completion Queue (ibv_poll_cq)']
    }
  },
  '2.2': {
    intro: 'Jump to a 400G NDR GPU node (gpu01) and validate GPUDirect-ready RDMA bandwidth and sub-microsecond latency.',
    steps: [
      { c:'ssh gpu01', d:'Connect to 400G NDR GPU server gpu01.' },
      { c:'ibstat', d:'Confirm 400 Gb/s (4x NDR) Active link on ConnectX-7.' },
      { c:'ib_write_bw --report_gbits 192.168.0.102', d:'Benchmark NDR RDMA Write throughput to peer GPU node gpu02.' },
      { c:'ib_write_lat 192.168.0.102', d:'Confirm sub-microsecond (< 1 µs) GPU-node RDMA latency.' },
      { c:'exit', d:'Return to management node ubuntu1.' }
    ]
  },
  '2.3': {
    intro: 'Discover the full 2-Leaf / 2-Spine Fat-Tree subnet topology and inspect inter-leaf routing paths.',
    steps: [
      { c:'ibnetdiscover -p', d:'Generate a compact port-by-port topology map showing all hosts, leaves, and spines.' },
      { c:'ibnodes', d:'Count all 6 HCAs and 4 InfiniBand switches in the subnet.' },
      { c:'ibtracert 1 2', d:'Trace the multi-hop path from ubuntu1 (LEAF01) across a Spine to ubuntu2 (LEAF02).' }
    ]
  },
  '2.4': {
    intro: 'Inspect 128-bit GIDs and capture live native InfiniBand packets (LRH/BTH/DETH/ICRC/VCRC) with ibdump.',
    steps: [
      { c:'rdma link show', d:'Check Linux RDMA link state and active port interface.' },
      { c:'ibping -L 2', d:'Send native InfiniBand Layer-2 MAD pings to LID 2.' },
      { c:'ibdump -d mlx5_0 -i 1 -w ib_capture.pcap', d:'Capture native InfiniBand RDMA frames into ib_capture.pcap for Wireshark inspection.' }
    ],
    order: {
      title: 'Order the Logical Sections of an InfiniBand Packet (Start → End)',
      items: ['LRH (Local Routing Header — SLID/DLID/SL/VL)', 'GRH (Global Routing Header — optional 128-bit SGID/DGID)', 'BTH (Base Transport Header — RDMA Op, QP, PKey)', 'DETH / RETH (Extended Transport Header — Addr/rkey/ACK)', 'Payload (Actual data being transferred)', 'CRC (ICRC Invariant + VCRC Variant)']
    }
  },
  '3.1': {
    intro: 'Inspect PKey tables on hosts and observe Full vs. Limited partition configuration.',
    steps: [
      { c:'cat /etc/opensm/partitions.conf', d:'View the current OpenSM partition configuration.' },
      { c:'smpquery PKeys 1 1', d:'Query the active hardware PKey table pushed to ubuntu1 (LID 1, Port 1).' },
      { c:'ibping -L 2', d:'Test Data Plane connectivity to ubuntu2 (LID 2).' }
    ]
  },
  '3.2': {
    intro: 'Inspect switch Linear Forwarding Tables (LFTs) and verify the active OpenSM routing algorithm.',
    steps: [
      { c:'cat /etc/opensm/opensm.conf | grep routing_engine', d:'Verify which routing_engine (minhop / updn / ftree) OpenSM is configured to use.' },
      { c:'ibroute 4', d:'Dump the unicast Linear Forwarding Table (LFT) programmed into LEAF01-IS5022 (LID 4).' },
      { c:'ibroute 5', d:'Dump the unicast LFT programmed into SPINE01-SX6036 (LID 5).' },
      { c:'ibtracert 1 12', d:'Trace the hop-by-hop LFT path from ubuntu1 (LID 1) to storage01 (LID 12).' }
    ]
  },
  '3.3': {
    intro: 'Inspect Adaptive Routing prerequisites, root switch GUIDs, LMC, and spine egress counters.',
    steps: [
      { c:'cat /etc/opensm/ib-osm-roots.cfg', d:'Inspect the Core/Spine root switch GUIDs used by Fat-Tree and Adaptive Routing.' },
      { c:'cat /etc/opensm/opensm.conf | grep lmc', d:'Check the current LID Mask Control (LMC) value.' },
      { c:'perfquery 5 4 | grep XmitData', d:'Read egress XmitData counters on SPINE01-SX6036 (LID 5, Port 4).' },
      { c:'perfquery 7 4 | grep XmitData', d:'Read egress XmitData counters on SPINE02-SX6790 (LID 7, Port 4).' }
    ]
  },
  '3.4': {
    intro: 'Inspect opensm.conf QoS rules, tenant qos-policy.conf, and query live hardware SL2VL and VLArb tables via MAD.',
    steps: [
      { c:'grep -E "^qos" /etc/opensm/opensm.conf', d:'Inspect global QoS activation, max VLs, SL2VL mapping, and VL arbitration weights.' },
      { c:'cat /etc/opensm/qos-policy.conf', d:'Inspect tenant port-groups (FinCorp, BioGen, MediaCo), qos-levels, and qos-match-rules.' },
      { c:'smpquery sl2vl 1', d:'Query live SL-to-VL hardware mapping table on LID 1 via MAD.' },
      { c:'smpquery vlarb 1', d:'Query live High/Low priority VL Arbitration weights (hex) on LID 1 via MAD.' }
    ]
  },
  '4.1': {
    intro: 'Run fabric-wide health validation and check topology links as UFM monitors them at scale.',
    steps: [
      { c:'ibdiagnet --pc --pm', d:'Run full fabric health audit checking SM, routing, PKeys, and performance counters.' },
      { c:'iblinkinfo', d:'Inspect every link speed, state, and neighbor across both Leaf and Spine switches.' }
    ]
  },
  '4.2': {
    intro: 'SSH into managed switch SPINE01-SX6036 and explore MLNX-OS CLI inspection commands and RBAC roles.',
    steps: [
      { c:'ssh spine01', d:'Connect via SSH to managed Mellanox SX6036 switch.' },
      { c:'enable', d:'Enter privileged EXEC mode.' },
      { c:'show version', d:'Check current MLNX-OS release version and uptime.' },
      { c:'show system capabilities', d:'Verify IB L2 and Adaptive Routing hardware capability.' },
      { c:'show usernames', d:'Verify RBAC roles (admin, monitor, xmladmin, xmluser).' },
      { c:'exit', d:'Exit privileged mode (run exit again to disconnect to ubuntu1).' }
    ],
    order: {
      title: 'Order the 8-Step MLNX-OS CLI Firmware Upgrade Procedure',
      items: ['1. Log in to switch via SSH', '2. Verify current version (show version)', '3. Fetch new image (image fetch scp://...)', '4. Install image (image install <image_name>)', '5. Set next boot partition (image boot next)', '6. Verify schedule (show images)', '7. Save configuration (configuration write)', '8. Reboot switch (reload)']
    }
  },
  '4.3': {
    intro: 'Walk the 7-layer troubleshooting stack from SM identification to end-to-end fabric diagnostics.',
    steps: [
      { c:'sminfo', d:'Identify the active Master SM LID, GUID, and priority.' },
      { c:'smpquery ND 1', d:'Resolve the Master SM LID (1) to its human-readable Node Description.' },
      { c:'saquery -s', d:'Query Subnet Administration for all Subnet Managers in the fabric.' },
      { c:'ibdiagnet --pc --pm', d:'Validate full fabric health, counters, and routing.' }
    ],
    order: {
      title: 'Order the 7-Layer InfiniBand Troubleshooting Stack (Bottom → Top)',
      items: ['1. Cables (mlxlink)', '2. Link (iblinkinfo / mlxlink / UFM)', '3. HCA (ibstat, ibv_devinfo / mlxconfig)', '4. Subnet Manager (sminfo, smpquery, saquery -s / UFM)', '5. Fabric (ibdiagnet, ibtracert, ibnetdiscover, ibnodes / UFM)', '6. RDMA (ib_write_bw, ib_write_lat / NCCL perf / UFM telemetry)', '7. Application (App logs / NCCL tests, DCGM, UFM dashboards)']
    }
  },
  '4.4': {
    intro: 'Inspect physical-layer Raw BER (< 1e-12) and Effective BER (< 1.5E-254) using mlxlink and verify RDMA throughput.',
    steps: [
      { c:'mlxlink -d /dev/mst/mt4129_pciconf0 -m', d:'Check transceiver module, cable type, FEC mode, and operational state.' },
      { c:'mlxlink -d /dev/mst/mt4129_pciconf0 -c -e', d:'Measure Raw BER (pre-FEC < 1e-12) and Effective BER (post-FEC < 1.5E-254).' },
      { c:'ib_write_bw -S 0 --run_infinitely --report_gbits 192.168.0.219', d:'Confirm sustained RDMA Write average Gb/sec (note BW peak = 0.00 with --run_infinitely).' }
    ]
  }
};

window.LABS = [
  // ==================== EXAM LAB 1 ====================
  {
    id:'L1', exam:1, tag:'Exam Lab 1', d:'1.4', time:20,
    title:'Fabric Bring-Up & Subnet Manager Recovery',
    brief:'All cluster ports are stuck in Initializing with Base lid: 0 and SM lid: 0. Diagnose the outage, verify OFED drivers, restore the OpenSM Subnet Manager, identify the Master SM hostname, discover the fabric, and confirm Layer-2 IB ping reachability to ubuntu2.',
    setup: f => { f.smRunning = false; },
    tasks: [
      { t:'Inspect local HCA port status with ibstat to confirm Initializing / Base lid: 0 / SM lid: 0.', h:['ibstat'], ok: f => ran(f, /^ibstat\b/) },
      { t:'Verify Mellanox OFED drivers and version are installed (ofed_info).', h:['ofed_info'], ok: f => ran(f, /^ofed_info\b/) },
      { t:'Start the OpenSM Subnet Manager service.', h:['systemctl start opensm'], ok: f => f.smRunning },
      { t:'Query the active Master SM (sminfo) and resolve LID 1 to its hostname (smpquery ND 1).', h:['sminfo','smpquery ND 1'], ok: f => f.smRunning && ran(f, /^sminfo\b/) && ran(f, /^smpquery\s+ND\s+1\b/i) },
      { t:'Discover all fabric hosts and switches (ibnetdiscover -p or ibhosts + ibswitches).', h:['ibnetdiscover -p','ibhosts'], ok: f => f.smRunning && ran(f, /^(ibnetdiscover|ibhosts|ibnodes)\b/) },
      { t:'Validate native Layer-2 InfiniBand reachability to ubuntu2 (LID 2) using ibping.', h:['ibping -L 2'], ok: f => f.smRunning && ran(f, /^ibping\s+-L\s+2\b/) }
    ],
    checks: [
      ['Diagnosed HCA state with ibstat', f => ran(f, /^ibstat\b/)],
      ['Verified OFED driver version (ofed_info)', f => ran(f, /^ofed_info\b/)],
      ['OpenSM Subnet Manager is running (all ports Active)', f => f.smRunning],
      ['Resolved Master SM hostname via sminfo + smpquery ND 1', f => ran(f, /^sminfo\b/) && ran(f, /^smpquery\s+ND\s+1\b/i)],
      ['Confirmed native IB connectivity via ibping -L 2', f => f.smRunning && ran(f, /^ibping\s+-L\s+2\b/)]
    ],
    learn: [
      'Physical state: LinkUp + State: Initializing + Base lid: 0 + SM lid: 0 means NO Subnet Manager is running.',
      'Use sminfo followed by smpquery ND <lid> to identify which host/switch is the active Master SM.',
      'ibping tests native IB Layer-2 MAD connectivity without requiring IPoIB.'
    ]
  },

  // ==================== EXAM LAB 2 ====================
  {
    id:'L2', exam:2, tag:'Exam Lab 2', d:'3.1', time:25,
    title:'Multi-Tenant PKey Partition Isolation',
    brief:'Isolate compute tenants ubuntu1 and ubuntu2 so they CANNOT communicate with each other, while BOTH can access storage01 in AI_Partition (0x8001). Also create GPU_Partition (0x8002) with storage01, gpu01, and gpu02 as Full members. Restart OpenSM and verify via smpquery PKeys and ibping.',
    setup: f => {
      f.files['/etc/opensm/partitions.conf'] = '# /etc/opensm/partitions.conf\n# Default currently allows everyone:\nDefault=0x7fff, ipoib : ALL=full;\n';
      window.SIMCORE.applyOpenSMConfig(f, true);
    },
    tasks: [
      { t:'List fabric hosts and Port GUIDs so you know every GUID.', h:['ibhosts','ibnetdiscover -p'], ok: f => ran(f, /^(ibhosts|ibnetdiscover)\b/) },
      { t:'Edit /etc/opensm/partitions.conf: set Default=0x7fff to ALL=limited, add AI_Partition=0x8001 (storage01=full, ubuntu1=limited, ubuntu2=limited), and GPU_Partition=0x8002 (storage01, gpu01, gpu02=full).',
        h:['vi /etc/opensm/partitions.conf','(Tip: Click "Insert PKey template" inside the editor!)'],
        ok: f => {
          const txt = f.files['/etc/opensm/partitions.conf'];
          return /ALL\s*=\s*limited/i.test(txt) && /0x8001/i.test(txt) && /0x8002/i.test(txt);
        }
      },
      { t:'Restart OpenSM so the new PKey tables are pushed to all HCAs.', h:['systemctl restart opensm'],
        ok: f => f.sm.restartCount > 0 && !window.SIMCORE.canCommunicatePKey(f, f.hosts.ubuntu1, f.hosts.ubuntu2) && window.SIMCORE.canCommunicatePKey(f, f.hosts.ubuntu1, f.hosts.storage01) && window.SIMCORE.canCommunicatePKey(f, f.hosts.gpu01, f.hosts.gpu02)
      },
      { t:'Verify hardware PKey tables on ubuntu1 (LID 1) and storage01 (LID 12).', h:['smpquery PKeys 1 1','smpquery PKeys 12 1'], ok: f => ran(f, /^smpquery\s+PKeys\s+1\b/i) },
      { t:'Verify isolation with ibping: ubuntu1 -> storage01 (LID 12) succeeds, while ubuntu1 -> ubuntu2 (LID 2) is blocked.', h:['ibping -L 12','ibping -L 2'], ok: f => ran(f, /^ibping\s+-L\s+12\b/) && ran(f, /^ibping\s+-L\s+2\b/) }
    ],
    checks: [
      ['Default partition set to ALL=limited', f => /ALL\s*=\s*limited/i.test(f.files['/etc/opensm/partitions.conf'])],
      ['ubuntu1 and ubuntu2 are ISOLATED (Limited-to-Limited blocked)', f => !window.SIMCORE.canCommunicatePKey(f, f.hosts.ubuntu1, f.hosts.ubuntu2)],
      ['ubuntu1 and ubuntu2 can both reach storage01 (Limited-to-Full allowed)', f => window.SIMCORE.canCommunicatePKey(f, f.hosts.ubuntu1, f.hosts.storage01) && window.SIMCORE.canCommunicatePKey(f, f.hosts.ubuntu2, f.hosts.storage01)],
      ['gpu01, gpu02, and storage01 can communicate as Full members in 0x8002', f => window.SIMCORE.canCommunicatePKey(f, f.hosts.gpu01, f.hosts.gpu02) && window.SIMCORE.canCommunicatePKey(f, f.hosts.gpu01, f.hosts.storage01)],
      ['Verified PKeys with smpquery PKeys and tested isolation with ibping', f => ran(f, /^smpquery\s+PKeys/i) && ran(f, /^ibping\s+-L/)]
    ],
    learn: [
      'Full members can talk to everyone in the partition; Limited members can ONLY talk to Full members.',
      'A single shared Storage GUID can belong to multiple partitions simultaneously.',
      'PKeys enforce Data Plane isolation in the HCA while SM Control Plane traffic is always allowed.'
    ]
  },

  // ==================== EXAM LAB 3 ====================
  {
    id:'L3', exam:3, tag:'Exam Lab 3', d:'3.4', time:25,
    title:'Multi-Tenant QoS, SL2VL & Live SIGHUP Enforcement',
    brief:'Configure /etc/opensm/opensm.conf to activate 4-VL QoS with qos_sl2vl 0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,15 and qos_vlarb_high 0:100,1:50,2:20,3:10. Apply LIVE without restarting OpenSM (SIGHUP), verify hardware tables with smpquery, and benchmark SL0 vs. SL3.',
    setup: f => { /* default qos FALSE */ },
    tasks: [
      { t:'Inspect current QoS lines in /etc/opensm/opensm.conf.', h:['grep -E "^qos" /etc/opensm/opensm.conf'], ok: f => ran(f, /opensm\.conf/) },
      { t:'Edit /etc/opensm/opensm.conf to set qos TRUE, qos_max_vls 4, qos_sl2vl 0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,15, and qos_vlarb_high 0:100,1:50,2:20,3:10.',
        h:['vi /etc/opensm/opensm.conf','(Tip: Click "Insert QoS template" inside the editor!)'],
        ok: f => {
          const cfg = window.SIMCORE.parseOpenSMConf(f.files['/etc/opensm/opensm.conf']);
          return /^true$/i.test(cfg.qos||'') && cfg.qos_sl2vl === '0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,15' && cfg.qos_vlarb_high === '0:100,1:50,2:20,3:10';
        }
      },
      { t:'Apply the QoS change LIVE without restarting OpenSM using SIGHUP.', h:['kill -HUP $(pgrep opensm)'], ok: f => f.sm.hupCount > 0 && f.sm.qos },
      { t:'Verify hardware SL2VL and VL Arbitration tables (0x64, 0x32, 0x14, 0x0A) via MAD queries.', h:['smpquery sl2vl 1','smpquery vlarb 1'], ok: f => ran(f, /^smpquery\s+sl2vl\b/i) && ran(f, /^smpquery\s+vlarb\b/i) },
      { t:'Benchmark competing SL0 (high weight) vs. SL3 (low weight) RDMA Write bandwidth.', h:['ib_write_bw -S 0 -p 18515 --run_infinitely --report_gbits 192.168.0.219','ib_write_bw -S 3 -p 18516 --run_infinitely --report_gbits 192.168.0.219'], ok: f => ran(f, /ib_write_bw.*-S\s+0/) && ran(f, /ib_write_bw.*-S\s+3/) }
    ],
    checks: [
      ['qos TRUE and qos_max_vls 4 active in OpenSM', f => f.sm.qos && f.sm.maxVls === 4],
      ['SL2VL maps SL0→VL0, SL1→VL1, SL2→VL2, SL3-14→VL3, SL15→VL15', f => f.sm.sl2vl.join(',') === '0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,15'],
      ['VL Arbitration High weights set to 0:100,1:50,2:20,3:10 (0x64/0x32/0x14/0x0A)', f => f.sm.vlarb.map(p=>p.join(':')).join(',') === '0:100,1:50,2:20,3:10'],
      ['Applied live via kill -HUP $(pgrep opensm)', f => f.sm.hupCount > 0],
      ['Verified with smpquery sl2vl / vlarb and tested SL0 vs SL3 with ib_write_bw', f => ran(f, /^smpquery\s+sl2vl/i) && ran(f, /^smpquery\s+vlarb/i) && ran(f, /ib_write_bw.*-S\s+0/) && ran(f, /ib_write_bw.*-S\s+3/)]
    ],
    learn: [
      'QoS decides (SM policy) → SL labels (4-bit 0–15) → VL delivers (VL0–VL14 data + VL15 reserved SM).',
      'kill -HUP $(pgrep opensm) pushes QoS changes live with zero SM downtime.',
      'Weights 100/50/20/10 (0x64/0x32/0x14/0x0A) are relative: ~55.6% / 27.8% / 11.1% / 5.6% under contention.'
    ]
  },

  // ==================== PRACTICE LAB 4 ====================
  {
    id:'L4', exam:0, d:'3.3', time:20,
    title:'Adaptive Routing, LMC Multipathing & Spine Failover',
    brief:'Verify Adaptive Routing hardware capability on SPINE01-SX6036, enable ftree + lmc 1 + ar_mode 1 + enable_ar_by_device_cap TRUE in opensm.conf, restart OpenSM, confirm dual-spine LMC paths with ibtracert, and test failover by shutting down SPINE01 ib 1/4.',
    setup: f => {},
    tasks: [
      { t:'SSH to spine01, run enable, and confirm Adaptive Routing support via show system capabilities, then exit back to ubuntu1.', h:['ssh spine01','enable','show system capabilities','exit','exit'], ok: f => ran(f, /^show\s+system\s+capabilities/i) },
      { t:'Edit /etc/opensm/opensm.conf to set lmc 1, ar_mode 1, and enable_ar_by_device_cap TRUE.', h:['vi /etc/opensm/opensm.conf','(Tip: Click "Insert AR+LMC template" inside the editor!)'], ok: f => { const c = window.SIMCORE.parseOpenSMConf(f.files['/etc/opensm/opensm.conf']); return c.lmc === '1' && c.ar_mode === '1' && /^true$/i.test(c.enable_ar_by_device_cap||''); } },
      { t:'Restart OpenSM to allocate 2 LIDs per port (LMC=1) and enable Adaptive Routing.', h:['systemctl restart opensm'], ok: f => f.sm.lmc >= 1 && f.sm.arMode === 1 },
      { t:'Check dual LIDs with ibaddr and trace paths to ubuntu2 LID 10 vs LID 11 across Spine01 and Spine02.', h:['ibaddr','ibtracert 8 10','ibtracert 8 11'], ok: f => ran(f, /^ibaddr\b/) && ran(f, /^ibtracert\s+8\s+11\b/) },
      { t:'Simulate a spine link outage: ssh spine01 → enable → configure terminal → interface ib 1/4 → shutdown, then exit and check perfquery 7 4.', h:['ssh spine01','enable','configure terminal','interface ib 1/4','shutdown','exit','exit','exit','exit','perfquery 7 4'], ok: f => !f.switches.spine01.ib14Up && ran(f, /^perfquery\s+7\s+4/) }
    ],
    checks: [
      ['Verified switch AR capability (show system capabilities)', f => ran(f, /^show\s+system\s+capabilities/i)],
      ['Configured LMC=1 and Adaptive Routing (ar_mode 1, enable_ar_by_device_cap TRUE)', f => f.sm.lmc >= 1 && f.sm.arMode === 1 && f.sm.arByCap],
      ['Verified multi-LID path diversity via ibaddr & ibtracert', f => ran(f, /^ibaddr\b/) && ran(f, /^ibtracert/)],
      ['Tested Spine01 port 1/4 shutdown failover and monitored Spine02 with perfquery 7 4', f => !f.switches.spine01.ib14Up && ran(f, /^perfquery\s+7\s+4/)]
    ],
    learn: [
      'Always use MLNX_OFED OpenSM (not Ubuntu distro opensm) for Adaptive Routing.',
      'LMC=1 gives each port 2 LIDs (2^1), mapping each LID to an alternate spine in switch LFTs.',
      'perfquery <LID> <PORT> | grep XmitData verifies live load distribution and failover.'
    ]
  },

  // ==================== PRACTICE LAB 5 ====================
  {
    id:'L5', exam:0, d:'4.4', time:15,
    title:'Physical Layer BER & Failing DAC Cable Isolation',
    brief:'UFM CVT alerts "Underperforming BER" and distributed training on gpu01 has 4× slower throughput and 18 µs latency. Use ibdiagnet, iblinkinfo, ssh gpu01, and mlxlink -c -e to isolate the failing cable whose Effective BER exceeds 1.5E-254.',
    setup: f => { f.badCableHost = 'gpu01'; f.wrongNeighbour = true; },
    tasks: [
      { t:'Run a fabric-wide health audit with ibdiagnet --pc --pm to pinpoint the failing node and alerts.', h:['ibdiagnet --pc --pm'], ok: f => ran(f, /^ibdiagnet\b/) },
      { t:'Check link-level topology and error flags via iblinkinfo.', h:['iblinkinfo'], ok: f => ran(f, /^iblinkinfo\b/) },
      { t:'SSH into gpu01 and run mlxlink -d /dev/mst/mt4129_pciconf0 -c -e to inspect Raw BER and Effective BER.', h:['ssh gpu01','mlxlink -d /dev/mst/mt4129_pciconf0 -c -e'], ok: f => ran(f, /^mlxlink\b.*-c/) },
      { t:'Confirm the degraded RDMA throughput & latency impact using ib_write_bw and ib_write_lat to gpu02 (192.168.0.102).', h:['ib_write_bw --report_gbits 192.168.0.102','ib_write_lat 192.168.0.102'], ok: f => ran(f, /^ib_write_bw\b/) && ran(f, /^ib_write_lat\b/) }
    ],
    checks: [
      ['Ran fabric-wide ibdiagnet --pc --pm health report', f => ran(f, /^ibdiagnet\b/)],
      ['Inspected fabric link states with iblinkinfo', f => ran(f, /^iblinkinfo\b/)],
      ['Measured Raw BER (>1e-12) and Effective BER (>1.5E-254) on gpu01 via mlxlink -c -e', f => ran(f, /^mlxlink\b.*-[ce]/)],
      ['Quantified throughput and latency impact via ib_write_bw and ib_write_lat', f => ran(f, /^ib_write_bw\b/) && ran(f, /^ib_write_lat\b/)]
    ],
    learn: [
      'Healthy thresholds: Raw BER (pre-FEC) < 1e-12; Effective BER (post-FEC) < 1.5E-254.',
      'Effective BER > 1.5E-254 over a 6-hour CVT window means FEC is at its limit — replace the cable.'
    ]
  },

  // ==================== PRACTICE LAB 6 ====================
  {
    id:'L6', exam:0, d:'4.2', time:15,
    title:'MLNX-OS Switch Administration & 8-Step Firmware Upgrade',
    brief:'SSH into SPINE01-SX6036, enable DHCP on mgmt0, verify RBAC usernames and hardware inventory, and execute the full 8-step MLNX-OS CLI upgrade to version 3.9.3200.',
    setup: f => { f.switches.spine01.version = '3.9.2006'; f.switches.spine01.mgmtDhcp = false; },
    tasks: [
      { t:'SSH to spine01, enter privileged mode (enable), and check show version & show usernames.', h:['ssh spine01','enable','show version','show usernames'], ok: f => ran(f, /^show\s+version/i) && ran(f, /^show\s+usernames/i) },
      { t:'Enable DHCP on interface mgmt0 (configure terminal → interface mgmt0 → dhcp → exit → exit).', h:['configure terminal','interface mgmt0','dhcp','exit','exit'], ok: f => f.switches.spine01.mgmtDhcp },
      { t:'Fetch and install the new MLNX-OS 3.9.3200 image.', h:['image fetch scp://admin:pass@192.168.0.10/image-3.9.3200.img','image install image-3.9.3200.img'], ok: f => f.switches.spine01.installedImg === '3.9.3200' },
      { t:'Schedule next boot partition (image boot next), verify (show images), save config (configuration write), and reload.', h:['image boot next','show images','configuration write','reload'], ok: f => f.switches.spine01.version === '3.9.3200' && f.switches.spine01.configSaved }
    ],
    checks: [
      ['Verified current switch version and RBAC roles', f => ran(f, /^show\s+version/i) && ran(f, /^show\s+usernames/i)],
      ['Configured DHCP on interface mgmt0', f => f.switches.spine01.mgmtDhcp],
      ['Fetched, installed, and set next-boot partition for 3.9.3200', f => f.switches.spine01.version === '3.9.3200'],
      ['Saved switch configuration (configuration write) before reload', f => f.switches.spine01.configSaved && ran(f, /^configuration\s+write/i)]
    ],
    learn: [
      'Always run "image boot next" and "configuration write" before "reload", or the switch reboots into the old partition.',
      'MLNX-OS RBAC roles: admin, monitor, xmladmin (UFM/automation), and xmluser.'
    ]
  },

  // ==================== PRACTICE LAB 7 ====================
  {
    id:'L7', exam:0, d:'2.4', time:15,
    title:'Native InfiniBand Packet Capture & RDMA Benchmarking',
    brief:'Inspect GID addressing, run RDMA Write bandwidth and latency tests between ubuntu1 and ubuntu2, and capture live native InfiniBand frames (LRH, BTH, DETH, ICRC/VCRC) into ib_capture.pcap using ibdump.',
    setup: f => {},
    tasks: [
      { t:'Display the 128-bit GID and LID via ibv_devinfo -v and ibaddr.', h:['ibv_devinfo -v','ibaddr'], ok: f => ran(f, /^ibv_devinfo/) && ran(f, /^ibaddr/) },
      { t:'Capture native InfiniBand packets using ibdump -d mlx5_0 -i 1 -w ib_capture.pcap.', h:['ibdump -d mlx5_0 -i 1 -w ib_capture.pcap'], ok: f => !!f.captures['ib_capture.pcap'] },
      { t:'Run ib_write_bw --report_gbits 192.168.0.219 and ib_write_lat 192.168.0.219 to compare throughput vs. latency.', h:['ib_write_bw --report_gbits 192.168.0.219','ib_write_lat 192.168.0.219'], ok: f => ran(f, /^ib_write_bw/) && ran(f, /^ib_write_lat/) }
    ],
    checks: [
      ['Inspected 128-bit GID via ibv_devinfo -v and ibaddr', f => ran(f, /^ibv_devinfo/) && ran(f, /^ibaddr/)],
      ['Captured native IB packets into ib_capture.pcap with ibdump', f => !!f.captures['ib_capture.pcap']],
      ['Benchmarked both RDMA throughput (ib_write_bw) and latency (ib_write_lat)', f => ran(f, /^ib_write_bw/) && ran(f, /^ib_write_lat/)]
    ],
    learn: [
      'Use ibdump (not tcpdump) to capture hardware-offloaded RDMA packets including LRH, GRH, BTH, DETH, and ICRC/VCRC.',
      'ib_write_bw uses large messages (64 KB) for throughput; ib_write_lat uses tiny messages (2 B) for microsecond latency.'
    ]
  },

  // ==================== PRACTICE LAB 8 ====================
  {
    id:'L8', exam:0, d:'3.3', time:15,
    title:'Credit Loop Deadlock Diagnosis & Deadlock-Free Routing Fix',
    brief:'A Leaf-Spine fabric configured with routing_engine minhop has entered a cyclic switch credit loop deadlock causing ibping timeouts. Diagnose with ibdiagnet, change routing_engine to deadlock-free ftree or updn in /etc/opensm/opensm.conf, restart OpenSM, and verify traffic flows cleanly.',
    setup: f => {
      f.files['/etc/opensm/opensm.conf'] = f.files['/etc/opensm/opensm.conf'].replace(/routing_engine\s+\S+/, 'routing_engine minhop');
      window.SIMCORE.applyOpenSMConfig(f, true);
      f.creditLoop = true;
    },
    tasks: [
      { t:'Run ibdiagnet and ibping -L 2 to observe the credit-loop deadlock symptoms.', h:['ibdiagnet','ibping -L 2'], ok: f => ran(f, /^ibdiagnet/) },
      { t:'Verify the current routing_engine in /etc/opensm/opensm.conf.', h:['cat /etc/opensm/opensm.conf | grep routing_engine'], ok: f => ran(f, /routing_engine/) },
      { t:'Edit /etc/opensm/opensm.conf (vi or sed -i) to change routing_engine from minhop to ftree or updn.', h:["sed -i 's/^routing_engine.*/routing_engine ftree/' /etc/opensm/opensm.conf",'vi /etc/opensm/opensm.conf'], ok: f => /^(ftree|updn)$/i.test(window.SIMCORE.parseOpenSMConf(f.files['/etc/opensm/opensm.conf']).routing_engine || '') },
      { t:'Restart OpenSM and confirm ibping -L 2 and ibdiagnet pass with 0 credit loops.', h:['systemctl restart opensm','ibping -L 2','ibdiagnet'], ok: f => !f.creditLoop && ran(f, /^ibping\s+-L\s+2/) }
    ],
    checks: [
      ['Diagnosed cyclic credit loop with ibdiagnet', f => ran(f, /^ibdiagnet/)],
      ['Changed routing_engine from minhop to deadlock-free ftree or updn', f => /^(ftree|updn)$/.test(f.sm.routing)],
      ['Restarted OpenSM and cleared the credit-loop deadlock', f => !f.creditLoop],
      ['Verified clean end-to-end reachability with ibping -L 2', f => !f.creditLoop && ran(f, /^ibping\s+-L\s+2/)]
    ],
    learn: [
      'Credit loops are fabric-level switch buffer deadlocks caused by cyclic credit waits (common under MINHOP).',
      'Prevent credit loops by using deadlock-free routing (UPDN or Fat-Tree), configuring VLs, reducing hotspots, and monitoring with UFM.'
    ]
  }
];

// Challenge mode question checklists & solutions for Exam Labs (L1, L2, L3)
window.CHALQ = {
  L1: {
    ctx: 'Exam Challenge 1: The fabric is down with ports stuck in Initializing (Base lid 0, SM lid 0). Restore Subnet Manager control and verify end-to-end Layer-2 IB connectivity.',
    q: [
      ['Inspect HCA port state (ibstat) and verify OFED drivers (ofed_info).', [0, 1]],
      ['Start the OpenSM Subnet Manager so all ports transition to Active.', [2]],
      ['Identify the Master SM hostname using sminfo and smpquery ND 1.', [3]],
      ['Verify Layer-2 InfiniBand reachability to ubuntu2 (LID 2) via ibping.', [4]]
    ]
  },
  L2: {
    ctx: 'Exam Challenge 2: Implement multi-tenant PKey isolation in /etc/opensm/partitions.conf so ubuntu1 & ubuntu2 are isolated from each other, both reach storage01 (0x8001), and gpu01/gpu02/storage01 are Full in 0x8002.',
    q: [
      ['Set Default=0x7fff to ALL=limited in /etc/opensm/partitions.conf.', [0]],
      ['Configure AI_Partition (0x8001) so ubuntu1 and ubuntu2 are isolated (Limited) while both reach storage01 (Full), and restart OpenSM.', [1, 2]],
      ['Configure GPU_Partition (0x8002) with storage01, gpu01, and gpu02 as Full members.', [3]],
      ['Verify hardware PKeys with smpquery PKeys and test isolation with ibping.', [4]]
    ]
  },
  L3: {
    ctx: 'Exam Challenge 3: Activate 4-VL QoS (SL0→VL0, SL1→VL1, SL2→VL2, SL3–14→VL3, SL15→VL15; weights 0:100,1:50,2:20,3:10), apply LIVE via SIGHUP, verify via MAD queries, and benchmark SL0 vs. SL3.',
    q: [
      ['Enable qos TRUE and qos_max_vls 4 in /etc/opensm/opensm.conf.', [0]],
      ['Configure qos_sl2vl and qos_vlarb_high (0:100,1:50,2:20,3:10) and reload LIVE via kill -HUP $(pgrep opensm).', [1, 2, 3]],
      ['Verify hardware tables (smpquery sl2vl / vlarb) and benchmark SL0 vs. SL3 with ib_write_bw.', [4]]
    ]
  }
};

window.CHALANS = {
  L1: [
    ['ibstat', 'ofed_info'],
    ['systemctl start opensm'],
    ['sminfo', 'smpquery ND 1'],
    ['ibping -L 2']
  ],
  L2: [
    ['vi /etc/opensm/partitions.conf  (set Default=0x7fff, ipoib : ALL=limited;)'],
    ['Add AI_Partition=0x8001, ipoib, indx0 : 0x0002c90300f97661=full, 0x0002c90300f97611=limited, 0x0002c90300409251=limited;', 'systemctl restart opensm'],
    ['Add GPU_Partition=0x8002 : 0x0002c90300f97661=full, 0xb8599f0300e95860=full, 0xb8599f0300e95870=full;', 'systemctl restart opensm'],
    ['smpquery PKeys 1 1', 'ibping -L 12', 'ibping -L 2']
  ],
  L3: [
    ['vi /etc/opensm/opensm.conf  (set qos TRUE and qos_max_vls 4)'],
    ['Set qos_sl2vl 0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,15 and qos_vlarb_high 0:100,1:50,2:20,3:10', 'kill -HUP $(pgrep opensm)'],
    ['smpquery sl2vl 1', 'smpquery vlarb 1', 'ib_write_bw -S 0 -p 18515 --run_infinitely --report_gbits 192.168.0.219', 'ib_write_bw -S 3 -p 18516 --run_infinitely --report_gbits 192.168.0.219']
  ]
};
})();
