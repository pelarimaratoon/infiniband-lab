// NVIDIA InfiniBand AI & HPC Networking — Course Curriculum, Cheat Sheet, Flashcards & Reference
window.DOMAINS = {
  1: { name: 'InfiniBand Fundamentals, Architecture & Hardware Stack', w: 25 },
  2: { name: 'RDMA, GPUDirect, Topologies & Packet Structure', w: 25 },
  3: { name: 'Partitioning (PKey), Routing, Congestion Control & QoS', w: 25 },
  4: { name: 'UFM, MLNX-OS Switch Management & Troubleshooting', w: 25 }
};

window.SRC = {
  fund: ['InfiniBand Fundamentals (39 slides)', ''],
  deep: ['InfiniBand Deep Dive for AI Data Centers (177 slides)', ''],
  ofed: ['NVIDIA MLNX_OFED / DOCA-OFED Documentation', 'https://network.nvidia.com/products/infiniband-drivers/linux/mlnx_ofed/'],
  ufm:  ['NVIDIA Unified Fabric Manager (UFM)', 'https://www.nvidia.com/en-gb/networking/infiniband/ufm/']
};

window.MODULES = [
  // ==================== DOMAIN 1 ====================
  {
    id: '1.1', d: 1, title: 'Why InfiniBand, Speed Evolution & Ethernet vs. IB',
    sections: [
      { h: 'Why AI & HPC Need Faster Networks', html: `
        <p>Traditional office and data center networks become severe bottlenecks when scaling distributed AI training and High-Performance Computing (HPC):</p>
        <ul>
          <li><b>Data Growth Explosion:</b> Massive datasets from AI, analytics, and scientific applications overwhelm general-purpose networks.</li>
          <li><b>Distributed Computing Needs:</b> Workloads execute across multi-node clusters requiring ultra-fast node-to-node communication.</li>
          <li><b>AI / ML Training Demands:</b> Frequent gradient synchronization across GPUs and nodes means slow networks directly increase training time.</li>
          <li><b>Real-Time &amp; Low-Latency Requirements:</b> Trading systems, simulations, and real-time analytics demand microsecond-level responses (~1–2 µs vs ~10–100 µs on Ethernet).</li>
          <li><b>Maximizing Compute Utilization:</b> Slow networks leave expensive GPUs and CPUs idle waiting for data.</li>
        </ul>
        <div class="analogy"><b>Analogy — Highway vs. Bullet Train:</b> Ethernet is like a general highway system carrying cars, trucks, and buses with traffic lights and congestion. InfiniBand is like a dedicated Shinkansen bullet train track—purpose-built, minimal stops, ultra-fast, and deterministic for AI and HPC.</div>
      `},
      { h: 'Evolution of InfiniBand Data Rates (4x Link)', html: `
        <table>
          <tr><th>Generation</th><th>Full Name</th><th>4x Speed</th><th>Year</th><th>Notes</th></tr>
          <tr><td><b>SDR</b></td><td>Single Data Rate</td><td>10 Gbps</td><td>2002</td><td>Initial InfiniBand generation</td></tr>
          <tr><td><b>QDR</b></td><td>Quad Data Rate</td><td>40 Gbps</td><td>2008</td><td>Used in classic lab HCAs (ConnectX-3 MT4099) &amp; IS5022</td></tr>
          <tr><td><b>FDR</b></td><td>Fourteen Data Rate</td><td>56 Gbps</td><td>2011</td><td>64b/66b encoding efficiency improvement</td></tr>
          <tr><td><b>EDR</b></td><td>Enhanced Data Rate</td><td>100 Gbps</td><td>2015</td><td>High-density HPC clusters</td></tr>
          <tr><td><b>HDR</b></td><td>High Data Rate</td><td>200 Gbps</td><td>2018</td><td>Quantum-1 (MQM8700), 50G PAM4 per lane</td></tr>
          <tr><td><b>NDR</b></td><td>Next Data Rate</td><td>400 Gbps</td><td>2021</td><td>Quantum-2 (MQM9700/QM9790), ConnectX-7, 100G per lane</td></tr>
          <tr><td><b>XDR</b></td><td>eXtream Data Rate</td><td>800 Gbps</td><td>2023</td><td>Quantum-X800, ConnectX-8, 200G per lane</td></tr>
          <tr><td><b>GDR*</b></td><td>Gigabit* Data Rate</td><td>1600 Gbps</td><td>2026*</td><td>*GDR is still not formally standardized</td></tr>
        </table>
      `},
      { h: 'TCP/IP (Ethernet) vs. InfiniBand Stack', html: `
        <table>
          <tr><th>Aspect</th><th>TCP/IP / Ethernet</th><th>InfiniBand</th></tr>
          <tr><td><b>Origin &amp; Purpose</b></td><td>1970s; general-purpose LAN/WAN/Internet</td><td>2000s; specialized for HPC, AI clusters &amp; storage</td></tr>
          <tr><td><b>Typical Latency</b></td><td>~10–100 µs</td><td>~1–2 µs (ultra-low)</td></tr>
          <tr><td><b>Transport Protocol</b></td><td>TCP (reliable), UDP (unreliable)</td><td>RC, UC, UD (hardware-defined in HCA)</td></tr>
          <tr><td><b>Reliability</b></td><td>Software-based (TCP retransmissions)</td><td>Hardware-based (RC in NIC)</td></tr>
          <tr><td><b>CPU Overhead</b></td><td>High (kernel + interrupts)</td><td>Very low (RDMA hardware offload)</td></tr>
          <tr><td><b>Data Movement</b></td><td>Copy-based (multiple kernel/user copies)</td><td>Zero-copy (RDMA direct memory transfer)</td></tr>
          <tr><td><b>Connection Handling</b></td><td>Socket-based</td><td>Queue Pairs (QP)</td></tr>
          <tr><td><b>Flow Control</b></td><td>Window-based (TCP), packet loss possible</td><td>Credit-based (lossless by design)</td></tr>
          <tr><td><b>Routing</b></td><td>Distributed (IP routing protocols)</td><td>Centralized (Subnet Manager)</td></tr>
        </table>
      `}
    ]
  },
  {
    id: '1.2', d: 1, title: 'InfiniBand 5-Layer Architecture & Linux Kernel Stack',
    sections: [
      { h: 'The Five InfiniBand Architecture Layers', html: `
        <div class="analogy"><b>Package Delivery Analogy:</b> Upper Layer = what you ordered (AI model/workload); Transport Layer = courier service type (express RC vs bulk UD); Network Layer = GPS &amp; traffic control (SM + LID routing); Link Layer = lane discipline &amp; traffic rules (VLs, CRC, credits); Physical Layer = roads &amp; highways (cables, QSFP/OSFP).</div>
        <table>
          <tr><th>Layer</th><th>Core Responsibility</th><th>Key Technologies &amp; Mechanisms</th><th>Hardware / Plane</th></tr>
          <tr><td><b>Upper Layer</b></td><td>Runs workloads &amp; applications</td><td>IPoIB, NVMe over Fabrics (NVMe-oF), GPUDirect RDMA, MPI, NCCL</td><td>App servers, GPU/HPC nodes, storage</td></tr>
          <tr><td><b>Transport Layer</b></td><td>Moves data end-to-end efficiently</td><td>Send/Receive Queues (QP), Transport Types (RC, UC, UD), RDMA Read/Write/Send, Zero-copy</td><td>HCA Hardware (Data Plane)</td></tr>
          <tr><td><b>Network Layer</b></td><td>Chooses path within/across network</td><td>LID (intra-subnet), GID (inter-subnet), Subnet Manager (SM), Routing Tables</td><td>Subnet Manager (Control Plane) &amp; IB Routers</td></tr>
          <tr><td><b>Link Layer</b></td><td>Ensures reliable hop-to-hop transfer</td><td>Packet framing, CRC error detection, Virtual Lanes (VLs), Credit-based flow control</td><td>InfiniBand Switches &amp; HCAs</td></tr>
          <tr><td><b>Physical Layer</b></td><td>Sends bits over physical wire</td><td>Copper (DAC) / Optical (AOC), QSFP/OSFP connectors, electrical/optical signaling, HDR/NDR/XDR speeds</td><td>HCA ports &amp; LinkX Cables</td></tr>
        </table>
      `},
      { h: 'Linux InfiniBand Kernel & User-Space Modules', html: `
        <p>From bottom (hardware/cable) to top (MPI/NCCL applications), the Linux RDMA stack consists of layered kernel modules and user-space libraries:</p>
        <ul>
          <li><code>mlx4_core</code> / <code>mlx5_core</code> — Base hardware driver (<code>mlx4_core</code> for ConnectX-3; <code>mlx5_core</code> for ConnectX-4 through ConnectX-8). Manages PCIe device, hardware queues, interrupts, and low-level NIC operations.</li>
          <li><code>mlx4_ib</code> / <code>mlx5_ib</code> — InfiniBand protocol driver bridging the hardware driver (<code>mlx*_core</code>) with the kernel RDMA subsystem (<code>ib_core</code>).</li>
          <li><code>ib_core</code> — Core RDMA subsystem in the Linux kernel providing the verbs API, device abstraction, Queue Pair (QP) handling, and memory registration.</li>
          <li><code>ib_uverbs</code> — User-space interface to RDMA verbs, enabling direct hardware access for tools and libraries such as <code>ibv_devinfo</code>, MPI, and NCCL.</li>
          <li><b>Applications &amp; Libraries:</b> MPI (Message Passing Interface), NCCL (NVIDIA Collective Communications Library), and <code>ibverbs</code> tools.</li>
        </ul>
        <pre>lsmod | grep -E "mlx|ib_"
modinfo mlx5_core | grep filename</pre>
      `}
    ]
  },
  {
    id: '1.3', d: 1, title: 'NVIDIA Hardware Ecosystem: HCAs, Cables, Switches, DPUs & MetroX',
    sections: [
      { h: 'NVIDIA Dominance Timeline', html: `
        <ul>
          <li><b>1999–2001 (Birth of InfiniBand):</b> Formed by Intel, IBM, Cisco, Sun to replace PCI + Ethernet bottlenecks with a high-speed, low-latency fabric.</li>
          <li><b>2001–2009 (Mellanox Emerges as Leader):</b> Mellanox Technologies becomes the primary commercial driver; InfiniBand becomes the default interconnect for supercomputers.</li>
          <li><b>2019–2020 (NVIDIA Acquires Mellanox):</b> NVIDIA vertically integrates InfiniBand with GPUs, positioning it as <i>"Not just networking — but an AI fabric."</i></li>
        </ul>
      `},
      { h: 'Cables: Direct Attached Copper (DAC) vs. Active Optical Cable (AOC)', html: `
        <table>
          <tr><th>Characteristic</th><th>DAC (Copper Cable)</th><th>AOC (Optical Fiber)</th></tr>
          <tr><td><b>Signal Type</b></td><td>Electrical signals over copper</td><td>Optical (light) signals over fiber</td></tr>
          <tr><td><b>Reach / Distance</b></td><td>Short range (~5–7 meters)</td><td>Long range (up to 100m+ depending on type)</td></tr>
          <tr><td><b>Power Consumption</b></td><td>Very low power</td><td>Higher power (electrical-to-optical conversion)</td></tr>
          <tr><td><b>Cost</b></td><td>Cheaper</td><td>More expensive</td></tr>
          <tr><td><b>Physical Handling</b></td><td>Thicker, heavier, less flexible</td><td>Thinner, lighter, more flexible</td></tr>
          <tr><td><b>EMI Sensitivity</b></td><td>Susceptible to Electromagnetic Interference (EMI)</td><td>Immune to EMI</td></tr>
        </table>
      `},
      { h: 'NVIDIA InfiniBand Hardware & Software Portfolio', html: `
        <table>
          <tr><th>Product Family</th><th>Type</th><th>Key Capabilities &amp; Latest Models</th></tr>
          <tr><td><b>LinkX</b></td><td>Cables &amp; Transceivers</td><td>Verified copper/optical interconnects up to <b>LinkX XDR 800G</b> (competitors: Amphenol, Molex, TE).</td></tr>
          <tr><td><b>ConnectX (1–9)</b></td><td>HCA / NIC</td><td><b>VPI (Virtual Protocol Interconnect)</b> supports both IB and Ethernet (RoCE) on one card; hardware crypto/firewall offload; used in DGX. Latest: <b>ConnectX-8 (C8180)</b>, ConnectX-9 announced.</td></tr>
          <tr><td><b>BlueField (1–4)</b></td><td>DPU</td><td>Integrates ConnectX NIC + Arm CPU; offloads networking, storage, security from host CPU; programmed via <b>DOCA SDK ("CUDA for infrastructure")</b>. Latest: <b>BlueField-3 (B3240)</b>, BlueField-4 announced.</td></tr>
          <tr><td><b>SX / IS (Legacy)</b></td><td>IB Switches</td><td><b>SX (Switch-X)</b> supports VPI (IB + Ethernet, e.g., SX6036, SX6790); <b>IS (InfiniScale)</b> is InfiniBand-only (e.g., IS5022 8-port 40G QSFP, IS5030).</td></tr>
          <tr><td><b>Quantum Series</b></td><td>Modern IB Switches</td><td><b>Quantum (HDR), Quantum-2 (NDR: QM9700, QM9790), Quantum-X800 (XDR)</b>. Fixed &amp; modular; in-network computing (SHARP), adaptive routing, self-healing.</td></tr>
          <tr><td><b>IB Router &amp; Gateway</b></td><td>Router / Gateway</td><td><b>Quantum-2 / X800 Router</b> connects separate IB subnets (multi-tenant cloud-scale HPC). <b>IB-to-Ethernet Gateway</b> translates IB ↔ IP/Ethernet to connect clusters to Ethernet data lakes.</td></tr>
          <tr><td><b>MetroX (1–3 XC)</b></td><td>Long-Haul IB</td><td>Extends native IB RDMA across geographically separated data centers up to <b>40 km</b>. Latest: <b>MetroX-3 XC</b> (NDR, 40 km, encrypted); enables live job migration.</td></tr>
          <tr><td><b>Software Stack</b></td><td>Drivers / Mgmt / AI</td><td><b>MLNX_OFED / DOCA_OFED</b> (drivers), <b>DOCA 3.x</b> (DPU SDK), <b>UFM 6.13+</b> (fabric monitoring/telemetry/Cyber-AI), <b>NCCL 2.20+</b> (topology-aware NVLink + IB GPU collectives).</td></tr>
        </table>
      `}
    ]
  },
  {
    id: '1.4', d: 1, title: 'OFED Drivers, 4-Step Bring-Up, Subnet Manager & Addressing',
    sections: [
      { h: 'MLNX_OFED vs. DOCA_OFED vs. Inbox Drivers', html: `
        <p>Default Linux inbox RDMA drivers often lack full performance tuning and latest ConnectX/BlueField hardware offloads. Replace them with NVIDIA-optimized stacks:</p>
        <ul>
          <li><b>MLNX_OFED:</b> Optimized RDMA drivers (verbs, IPoIB, SR-IOV, GPUDirect RDMA) for ConnectX-3 through ConnectX-7 (legacy 4.9 for ConnectX-3; modern 24.x).</li>
          <li><b>DOCA_OFED:</b> Next-generation OFED distribution integrated into NVIDIA DOCA, designed for SmartNICs/DPUs (BlueField-2 partial, BlueField-3 full), ConnectX-7/8, and offload-heavy AI/HPC fabrics.</li>
        </ul>
        <pre>lsmod | grep mlx
modinfo mlx5_core | grep filename
ofed_info
sudo ./mlnxofedinstall --add-kernel-support --fw-update</pre>
      `},
      { h: '4-Step InfiniBand Fabric Bring-Up Workflow', html: `
        <table>
          <tr><th>Step</th><th>Action</th><th>What Happens</th><th>Validation Command</th></tr>
          <tr><td><b>1</b></td><td>Hardware Setup</td><td>Install ConnectX HCAs and connect via DAC/AOC/switch</td><td>Physical Link LEDs ON</td></tr>
          <tr><td><b>2</b></td><td>Driver Installation</td><td>Install MLNX_OFED / DOCA_OFED RDMA stack</td><td><code>ibv_devinfo</code> / <code>ofed_info</code></td></tr>
          <tr><td><b>3</b></td><td>Start Subnet Manager</td><td>Run <code>opensm</code> on one node or managed switch</td><td><code>ibstat</code> shows <code>Active</code> &amp; valid Base LID / SM LID</td></tr>
          <tr><td><b>4</b></td><td>Fabric Discovery</td><td>Nodes discover peers &amp; switches across fabric</td><td><code>ibhosts</code>, <code>ibnodes</code>, <code>ibnetdiscover</code></td></tr>
        </table>
      `},
      { h: 'Subnet Manager (SM) Responsibilities & Placement', html: `
        <p>The <b>Subnet Manager (SM)</b> is the "brain" of an InfiniBand subnet. It discovers topology, assigns LIDs, computes and programs switch routing tables (LFTs), ensures loop/deadlock-free paths, manages PKey partitions, reacts to link state changes, and balances traffic. Only <b>one active Master SM</b> runs per subnet, with one or more <b>Standby SMs</b> for HA failover.</p>
        <ul>
          <li><b>Managed Switch (e.g., Quantum / SX6036):</b> Most common in production; always-on with the fabric.</li>
          <li><b>Any Compute Node (OpenSM):</b> Useful for labs, small clusters, or cost-sensitive setups.</li>
          <li><b>Dedicated Management Node (e.g., UFM server):</b> Preferred in large-scale AI/HPC clusters.</li>
        </ul>
      `},
      { h: 'InfiniBand Addressing: GUID vs. LID vs. GID', html: `
        <table>
          <tr><th>Identifier</th><th>Size</th><th>Scope</th><th>Assigned By</th><th>Changes?</th><th>Used For</th></tr>
          <tr><td><b>GUID</b></td><td>64-bit</td><td>Global hardware identity (System Image GUID, Node GUID per HCA, Port GUID per port)</td><td>Manufacturer (burned-in)</td><td>No (permanent)</td><td>Hardware identity; used by SM to assign LIDs &amp; PKeys</td></tr>
          <tr><td><b>LID</b></td><td>16-bit (<code>0x0001–0xFFFE</code>)</td><td>Local (within a single subnet)</td><td>Subnet Manager (dynamically)</td><td>Yes</td><td>Fast hardware LFT switch routing inside a subnet</td></tr>
          <tr><td><b>GID</b></td><td>128-bit (IPv6-like: 64-bit Subnet Prefix + 64-bit Interface ID)</td><td>Global across subnets (e.g. <code>FE80::...</code>)</td><td>SM (prefix) + Device (GUID)</td><td>Prefix can change</td><td>Inter-subnet routing via IB Routers</td></tr>
        </table>
      `}
    ]
  },

  // ==================== DOMAIN 2 ====================
  {
    id: '2.1', d: 2, title: 'DMA, RDMA Zero-Copy, Queue Pairs, Memory Keys & Credit Flow Control',
    sections: [
      { h: 'From DMA to RDMA (Zero-Copy & Kernel Bypass)', html: `
        <p><b>DMA (Direct Memory Access)</b> allows hardware devices to transfer data directly to/from system RAM without the CPU copying every byte (reducing CPU utilization from 90–100% down to 5–10%, yielding 10–100× faster movement).</p>
        <p><b>RDMA (Remote Direct Memory Access)</b> extends DMA across the network: one host reads or writes another host's memory directly, bypassing the CPU, OS kernel, and TCP/IP socket stack.</p>
        <div class="analogy"><b>Courier vs. Direct On-Demand Delivery:</b> Traditional TCP/IP is like shipping a parcel through multiple sorting warehouses (App → Socket → TCP/IP → Kernel buffer → Driver → NIC → wire → repeat on receiver). RDMA is like an on-demand courier picking up at your door and handing directly to the recipient's room—zero intermediate copies.</div>
      `},
      { h: 'Four Pillars of Native InfiniBand RDMA', html: `
        <ol>
          <li><b>Queue Pairs (QP) Built into Hardware:</b> In InfiniBand, apps communicate via hardware QPs instead of OS sockets. Each QP has a <b>Send Queue (SQ)</b> and <b>Receive Queue (RQ)</b>, paired with a <b>Completion Queue (CQ)</b>. Workflow: <code>ibv_create_qp()</code> → post work request to SQ (<code>ibv_post_send()</code>) → HCA fetches data via DMA &amp; transmits → remote HCA writes directly to memory → completion placed in CQ → app polls CQ (<code>ibv_poll_cq()</code>).</li>
          <li><b>Memory Registration (MR) &amp; Keys:</b> Before RDMA can touch RAM, the memory region must be registered with the HCA, generating:
            <ul>
              <li><code>lkey</code> (Local Key) — used by the local HCA for internal DMA access.</li>
              <li><code>rkey</code> (Remote Key) — shared with remote peers to authorize RDMA Read/Write access within registered bounds.</li>
            </ul>
          </li>
          <li><b>Top 5 Hardware Offloads in HCA:</b> (1) Transport processing (sequencing, ACK/NACK, retransmissions, in-order delivery), (2) Zero-copy DMA data movement, (3) Hardware QP execution, (4) Hardware packetization/segmentation &amp; reassembly, (5) Hardware <code>lkey</code>/<code>rkey</code> memory boundary protection.</li>
          <li><b>Lossless Credit-Based Flow Control:</b> Prevents packet drops before they occur. Just like a credit card limit or warehouse capacity, a sender only transmits packets when the receiver advertises available buffer credits. When credits reach 0, transmission pauses until buffers free up and refill credits.</li>
        </ol>
      `}
    ]
  },
  {
    id: '2.2', d: 2, title: 'GPUDirect RDMA, GPUDirect Storage & RDMA Benchmarking',
    sections: [
      { h: 'GPUDirect RDMA vs. GPUDirect Storage', html: `
        <table>
          <tr><th>Feature</th><th>GPUDirect RDMA</th><th>GPUDirect Storage (GDS)</th></tr>
          <tr><td><b>Scope</b></td><td>Across hosts (GPU ↔ remote GPU/NIC via IB/RoCE)</td><td>Within a host or networked storage (Storage ↔ GPU)</td></tr>
          <tr><td><b>Data Path</b></td><td>GPU HBM ↔ RDMA NIC (bypasses CPU, OS &amp; System RAM)</td><td>NVMe / Parallel Storage ↔ GPU HBM (bypasses CPU, OS &amp; System RAM)</td></tr>
          <tr><td><b>Main Use Case</b></td><td>Ultra-low latency multi-node GPU training (NCCL AllReduce)</td><td>High-throughput AI dataset loading &amp; checkpointing</td></tr>
          <tr><td><b>Hardware Needs</b></td><td>NVIDIA GPU + NVIDIA drivers + RDMA HCA (ConnectX)</td><td>NVIDIA GPU + NVMe / parallel storage (IBM Spectrum Scale, WekaFS, Lustre)</td></tr>
        </table>
      `},
      { h: 'RDMA Bandwidth & Latency Benchmarking', html: `
        <p>Use the <code>perftest</code> suite to validate RDMA throughput and sub-microsecond responsiveness:</p>
        <table>
          <tr><th>Feature</th><th><code>ib_write_bw</code></th><th><code>ib_write_lat</code></th></tr>
          <tr><td><b>Focus</b></td><td>Throughput / Speed</td><td>Delay / Responsiveness</td></tr>
          <tr><td><b>Message Size</b></td><td>Large (default 64 KB = 65536 bytes)</td><td>Very small (2 bytes default)</td></tr>
          <tr><td><b>Metric</b></td><td>MB/sec or Gb/sec (<code>--report_gbits</code>)</td><td>Microseconds (µs)</td></tr>
          <tr><td><b>Server / Client</b></td><td>Server: <code>ib_write_bw</code><br>Client: <code>ib_write_bw &lt;server_ip&gt;</code></td><td>Server: <code>ib_write_lat</code><br>Client: <code>ib_write_lat &lt;server_ip&gt;</code></td></tr>
        </table>
      `}
    ]
  },
  {
    id: '2.3', d: 2, title: 'Single vs. Multi-Subnet Design, Topologies & IB Routers',
    sections: [
      { h: 'Single-Subnet Scalability Limits & Challenges', html: `
        <p>An InfiniBand <b>fabric</b> is the entire network, whereas a <b>subnet</b> is a single routing domain controlled by one active Subnet Manager using 16-bit LIDs.</p>
        <table>
          <tr><th>Limit Type</th><th>Value</th><th>Explanation</th></tr>
          <tr><td><b>Theoretical Maximum</b></td><td>~65,536 LIDs</td><td>16-bit LID space (0–65535); <code>0x0001–0xFFFE</code> usable range</td></tr>
          <tr><td><b>Practical Maximum</b></td><td>~48K–64K endpoints</td><td>Some LIDs are reserved (multicast, LMC multiplies LIDs per port)</td></tr>
          <tr><td><b>Recommended Real-World Scale</b></td><td>~2K–10K nodes per subnet</td><td>Beyond this, SM sweep latency, congestion, and blast radius degrade operations</td></tr>
        </table>
        <p><b>Four Single-Subnet Challenges at Scale:</b> (1) <b>LID Scalability Limit</b>, (2) <b>Large Fault Domain</b>, (3) <b>Subnet Manager Bottleneck</b>, and (4) <b>Shared Congestion Domain</b>.</p>
      `},
      { h: 'Fabric Topologies & InfiniBand Routers', html: `
        <ul>
          <li><b>Fat-Tree (Clos / Leaf-Spine):</b> Standard AI/HPC design offering non-blocking full bisection bandwidth and multiple equal-cost paths across spine switches.</li>
          <li><b>Dragonfly+:</b> High-radix grouped topology minimizing hop count and long optical cable cost at exascale.</li>
          <li><b>3D Torus:</b> Direct switch-to-switch neighbor mesh popular in specific scientific simulations.</li>
          <li><b>Full Mesh:</b> Every switch connects directly to every other switch (small fabrics only).</li>
          <li><b>InfiniBand Router:</b> Connects separate InfiniBand subnets using 128-bit <b>GIDs (GRH)</b> to provide inter-subnet connectivity, traffic isolation, scalability extension, and independent SM domains. <i>Note: Switches scale most IB networks; IB Routers are used in advanced multi-subnet/multi-tenant designs.</i></li>
        </ul>
      `}
    ]
  },
  {
    id: '2.4', d: 2, title: 'InfiniBand Packet Structure & Capturing with ibdump',
    sections: [
      { h: 'Logical Structure of an InfiniBand Packet', html: `
        <table>
          <tr><th>Header / Field</th><th>Full Name</th><th>Required?</th><th>Contents &amp; Purpose</th></tr>
          <tr><td><b>LRH</b></td><td>Local Routing Header</td><td>Always</td><td>Intra-subnet switching: Source LID (SLID), Destination LID (DLID), Virtual Lane (VL), Service Level (SL).</td></tr>
          <tr><td><b>GRH</b></td><td>Global Routing Header</td><td>Optional</td><td>Inter-subnet routing across IB Routers (and RoCEv2/multicast): 128-bit Source GID &amp; Destination GID.</td></tr>
          <tr><td><b>BTH</b></td><td>Base Transport Header</td><td>Always</td><td>RDMA operation type (Opcode: READ, WRITE, SEND), Destination Queue Pair (QP), Partition Key (PKey), Packet Sequence Number (PSN).</td></tr>
          <tr><td><b>DETH / RETH</b></td><td>Extended Transport Header</td><td>Op-specific</td><td>Operation-specific metadata: Datagram Extended Transport Header (DETH) or RDMA Extended Transport Header (memory virtual address, <code>rkey</code>, DMA length, ACK info).</td></tr>
          <tr><td><b>Payload</b></td><td>Data Payload</td><td>Variable</td><td>Actual application or RDMA memory content being transferred (e.g., 4096-byte MTU).</td></tr>
          <tr><td><b>ICRC / VCRC</b></td><td>Invariant &amp; Variant CRC</td><td>Always</td><td><b>ICRC</b> (Invariant CRC) protects end-to-end fields that never change in transit; <b>VCRC</b> (Variant CRC) protects hop-by-hop fields (like VL/LRH) recalculated at every switch hop.</td></tr>
        </table>
      `},
      { h: 'Capturing InfiniBand Traffic with ibdump', html: `
        <p>Unlike standard Ethernet <code>tcpdump</code> (which only sees kernel IPoIB traffic), <code>ibdump</code> captures native hardware-offloaded RDMA and InfiniBand packets directly from the HCA into a Wireshark-compatible <code>.pcap</code> file:</p>
        <pre># Capture InfiniBand packets on device mlx4_0 port 1
ibdump -d mlx4_0 -i 1 -w ib_capture.pcap

# Generate native IB test traffic from another terminal
ibping -S                 # On target node
ibping -L &lt;LID&gt;           # On source node</pre>
      `}
    ]
  },

  // ==================== DOMAIN 3 ====================
  {
    id: '3.1', d: 3, title: 'Traffic Isolation & Partition Keys (PKeys)',
    sections: [
      { h: 'Why Traffic Isolation Matters & How PKeys Work', html: `
        <p>In shared AI fabrics (multi-tenant GPU clusters, Dev/Test/Prod, healthcare compliance, or mixed AI + storage workloads), <b>Partition Keys (PKeys)</b> logically isolate traffic within the same physical InfiniBand fabric.</p>
        <ul>
          <li>A <b>PKey</b> is a <b>16-bit field</b> (MSB bit 15 indicates membership: <code>1</code> = Full, <code>0</code> = Limited; lower 15 bits = Partition ID).</li>
          <li><b>Subnet Manager (Control Plane):</b> Defines partitions in <code>/etc/opensm/partitions.conf</code>, assigns PKeys to port GUIDs, and distributes PKey tables to HCAs/switches.</li>
          <li><b>Node HCA (Data Plane Enforcement):</b> Stores its PKey table, tags outgoing packets, validates incoming packets, and accepts or drops frames based on membership.</li>
          <li><b>Important Rule:</b> <b>Control Plane traffic (SM) is always allowed.</b> PKeys only govern <b>Data Plane</b> communication.</li>
        </ul>
      `},
      { h: 'Full vs. Limited Membership Rules', html: `
        <table>
          <tr><th>Source Member</th><th>Destination Member</th><th>Allowed?</th><th>Rule</th></tr>
          <tr><td><b>Full</b></td><td><b>Full</b></td><td><span class="pill g">Allowed</span></td><td>Full members can communicate with everyone in the same partition.</td></tr>
          <tr><td><b>Full</b></td><td><b>Limited</b></td><td><span class="pill g">Allowed</span></td><td>Shared services (e.g., Storage node) are made Full so Limited compute nodes can reach them.</td></tr>
          <tr><td><b>Limited</b></td><td><b>Limited</b></td><td><span class="pill r">Blocked</span></td><td><b>Limited members can NEVER talk to other Limited members</b> (ideal tenant isolation!).</td></tr>
        </table>
      `},
      { h: 'Configuring & Verifying /etc/opensm/partitions.conf', html: `
        <pre># /etc/opensm/partitions.conf
Default=0x7fff, ipoib : ALL=limited;

AI_Partition=0x8001, ipoib, indx0 :
  0x0002c90300f97611=full,
  0x0002c90300409251=limited,
  0x248a070300769e81=limited;

GPU_Partition=0x8002 :
  0x0002c90300f97611=full,
  0xb8599f0300e95860=full,
  0xb8599f0300e95870=full;</pre>
        <pre># Point OpenSM to partitions.conf or restart service
opensm -P /etc/opensm/partitions.conf
sudo systemctl restart opensm

# Verify PKeys on a port and validate fabric
smpquery PKeys &lt;LID&gt; &lt;PORT&gt;
ibdiagnet</pre>
      `}
    ]
  },
  {
    id: '3.2', d: 3, title: 'Linear Forwarding Tables (LFTs) & Routing Algorithms',
    sections: [
      { h: 'Topology vs. Routing Algorithm & LFT Lookup', html: `
        <p><b>Topology</b> is the fixed physical layout of roads (Fat-Tree, Dragonfly+, 3D Torus). <b>Routing Algorithm</b> is the path-selection logic computed by the Subnet Manager (SM) and programmed into every switch ASIC's <b>Linear Forwarding Table (LFT)</b>.</p>
        <ul>
          <li><b>SM (Control Plane) Workflow:</b> Discover topology → Assign LIDs → Run routing engine → Compute paths → Push LFTs to switches.</li>
          <li><b>Switch ASIC (Data Plane) Workflow:</b> Receive packet → Read Destination LID (DLID) in LRH → Lookup LFT in hardware → Forward packet out mapped egress port in nanoseconds.</li>
        </ul>
        <pre>ibroute &lt;switch_lid&gt;                  # Dump switch unicast LFT
ibtracert &lt;src_lid&gt; &lt;dst_lid&gt;         # Trace hop-by-hop path
cat /etc/opensm/opensm.conf | grep routing_engine</pre>
      `},
      { h: 'Comparing InfiniBand Routing Algorithms', html: `
        <table>
          <tr><th>Aspect</th><th>MINHOP</th><th>UPDN (Up/Down)</th><th>Fat-Tree (<code>ftree</code>)</th><th>Adaptive Routing (AR)</th></tr>
          <tr><td><b>Core Idea</b></td><td>Shortest path only</td><td>Strict UP (to spine) then DOWN (never up again)</td><td>Uses all equal-cost paths across spines</td><td>Real-time congestion-aware path selection</td></tr>
          <tr><td><b>Credit Loop Safe?</b></td><td><span class="pill r">No (Not guaranteed)</span></td><td><span class="pill g">Yes (up/down rule)</span></td><td><span class="pill g">Yes</span></td><td><span class="pill g">Yes (with safe base)</span></td></tr>
          <tr><td><b>Load Balancing</b></td><td>None</td><td>Very limited</td><td>Static (hash/LFT balanced)</td><td>Dynamic (mid-flow)</td></tr>
          <tr><td><b>Congestion Aware</b></td><td>No</td><td>No</td><td>No</td><td><b>Yes (real-time)</b></td></tr>
          <tr><td><b>AI / HPC Fit</b></td><td>Poor</td><td>Moderate</td><td>Good</td><td><b>Excellent (elephant flows)</b></td></tr>
          <tr><td><b>Hardware Req.</b></td><td>Minimal</td><td>Minimal</td><td>Moderate</td><td>Switch AR capability + MLNX_OFED OpenSM</td></tr>
        </table>
      `}
    ]
  },
  {
    id: '3.3', d: 3, title: 'Adaptive Routing, LMC Multipathing & Credit Loop Prevention',
    sections: [
      { h: 'Why Adaptive Routing Is Essential for AI Workloads', html: `
        <ul>
          <li><b>Spreads Elephant Flows:</b> AI gradient exchange, checkpointing, and dataset transfers create a few massive, long-lived flows that saturate switch buffers and break static hash-based load balancing.</li>
          <li><b>Avoids Static Flow Hashing Collisions:</b> Static load balancing pins each flow to a single hashed path for its entire lifetime—even if two elephant flows collide on one spine while another spine sits idle.</li>
          <li><b>Balances Low-Entropy Traffic:</b> AI collectives are highly repetitive and predictable (low entropy: the same GPUs repeatedly exchange huge tensors). AR dynamically steers packets across least-congested links in real time.</li>
        </ul>
        <div class="note warn"><b>Hardware Caveat — SX6036 Local-Port-Load AR:</b> Older SwitchX (SX6036) switches perform AR using <i>local port load only</i> with no inter-switch downstream congestion awareness; modern Quantum/Quantum-2 switches support full fabric-aware Adaptive Routing.</div>
      `},
      { h: '5-Step Adaptive Routing & LMC Configuration', html: `
        <ol>
          <li>Verify switch hardware support in MLNX-OS: <code>show system capabilities</code> (look for <code>IB: Supported, L2, Adaptive Routing</code>).</li>
          <li>Install <b>MLNX_OFED OpenSM</b> (standard Ubuntu distro <code>opensm</code> has <b>no AR support</b>).</li>
          <li>Configure <code>/etc/opensm/opensm.conf</code>:
            <pre>routing_engine ftree
lmc 1
root_guid_file /etc/opensm/ib-osm-roots.cfg
ar_mode 1
enable_ar_by_device_cap TRUE
ar_transport_mask 0x000A
ar_sl_mask 0x01
guid 0x0</pre>
          </li>
          <li>Create <code>/etc/opensm/ib-osm-roots.cfg</code> listing Core/Spine switch GUIDs (connect to the most switches) and Secondary roots.</li>
          <li>Restart OpenSM (<code>systemctl restart opensm</code>) and verify multi-LID paths via <code>ibaddr</code>, <code>ibtracert</code>, and live egress counters via <code>perfquery &lt;lid&gt; &lt;port&gt; | grep XmitData</code>.</li>
        </ol>
        <p><b>LMC (LID Mask Control):</b> Assigns 2<sup>LMC</sup> LIDs to a single port (LMC=0 → 1 LID; LMC=1 → 2 LIDs; LMC=2 → 4 LIDs), mapping each LID to a distinct switch path for multipathing.</p>
      `},
      { h: 'Credit Loops (Fabric Deadlock) & Prevention', html: `
        <p>A <b>credit loop</b> occurs when switches in a cyclic path wait on each other for buffer credits (e.g., Switch 1 waits on Spine 1 → Spine 1 waits on Switch 3 → Switch 3 waits on Spine 2 → Spine 2 waits on Switch 1), causing a fabric-level deadlock among the switches in the cycle.</p>
        <ul>
          <li><b>Use Deadlock-Free Routing:</b> Always use <code>updn</code> or <code>ftree</code> — avoid <code>minhop</code> in multi-tier topologies.</li>
          <li><b>Combine with Adaptive Routing:</b> Balances congestion (though do not rely on AR alone for deadlock freedom).</li>
          <li><b>Configure Virtual Lanes (VLs):</b> Separate traffic classes into independent credit buffers.</li>
          <li><b>Reduce Hotspots:</b> Avoid severe many-to-one incast patterns.</li>
          <li><b>Monitor with UFM:</b> Detect early congestion and credit stalls continuously.</li>
        </ul>
      `}
    ]
  },
  {
    id: '3.4', d: 3, title: 'QoS, Service Levels (SL), Virtual Lanes (VL) & Arbitration',
    sections: [
      { h: 'The InfiniBand QoS Mantra: QoS Decides → SL Labels → VL Delivers', html: `
        <div class="analogy"><b>Airport Boarding Analogy:</b> <b>QoS</b> = Airline boarding policy ("Who deserves priority?", defined by Subnet Manager). <b>SL (Service Level)</b> = Boarding group printed on your ticket (4-bit label 0–15 set by apps/MPI/NCCL/<code>ib_write_bw -S</code>). <b>VL (Virtual Lane)</b> = Separate physical boarding queues at the gate (independent logical channels &amp; buffers inside one link).</div>
        <ul>
          <li><b>VL0 – VL14:</b> Up to 15 usable data Virtual Lanes, each with its own buffer and credit-based flow control.</li>
          <li><b>VL15 (Special Management Lane):</b> Strictly reserved for Subnet Management (SM) MAD traffic. <b>Bypasses the VL arbiter completely and can never be congested by data traffic.</b></li>
        </ul>
      `},
      { h: 'opensm.conf & qos-policy.conf Architecture', html: `
        <p><code>opensm.conf</code> is the "constitution" (activates QoS, defines global <code>qos_sl2vl</code> mapping and <code>qos_vlarb_high</code> weights). <code>qos-policy.conf</code> is the "tenant classifier" using three blocks: <code>port-groups</code> (Who?), <code>qos-levels</code> (Which SL?), and <code>qos-match-rules</code> (Matching engine).</p>
        <pre># /etc/opensm/opensm.conf
qos TRUE
qos_max_vls 4
qos_policy_file /etc/opensm/qos-policy.conf
qos_sl2vl 0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,15
qos_vlarb_high 0:100,1:50,2:20,3:10</pre>
        <p><b>Relative Weights &amp; Credit Math (1 credit ≈ 1 MTU = 4096 bytes):</b> Weights only divide bandwidth when VLs compete. If FinCorp (VL0) is the sole sender, it gets 100% of the link. Under full 4-tenant contention on a 40 Gbps QDR link (total weight = 100 + 50 + 20 + 10 = 180):</p>
        <table>
          <tr><th>VL</th><th>SL</th><th>Tenant / Workload</th><th>Credits</th><th>Hex (<code>smpquery</code>)</th><th>Share</th><th>Approx BW (40G)</th></tr>
          <tr><td><b>VL0</b></td><td>SL0</td><td>FinCorp (HFT MPI — Highest)</td><td>100</td><td><code>0x64</code></td><td>55.6%</td><td>~22 Gbps</td></tr>
          <tr><td><b>VL1</b></td><td>SL1</td><td>BioGen (GPU RDMA — High)</td><td>50</td><td><code>0x32</code></td><td>27.8%</td><td>~11 Gbps</td></tr>
          <tr><td><b>VL2</b></td><td>SL2</td><td>MediaCo (Storage — Medium)</td><td>20</td><td><code>0x14</code></td><td>11.1%</td><td>~4.4 Gbps</td></tr>
          <tr><td><b>VL3</b></td><td>SL3–14</td><td>Spare / Low Priority</td><td>10</td><td><code>0x0A</code></td><td>5.6%</td><td>~2.4 Gbps</td></tr>
          <tr><td><b>VL15</b></td><td>SL15</td><td>SM / Management</td><td>Bypass</td><td>—</td><td>Always served</td><td>Cannot be congested</td></tr>
        </table>
      `},
      { h: 'Live Reload (SIGHUP) & MAD Verification', html: `
        <p><b>MAD (Management Datagram)</b> is the native out-of-band management packet format used by OpenSM, <code>smpquery</code>, <code>perfquery</code>, and <code>ibstat</code>.</p>
        <pre># Apply opensm.conf QoS edits LIVE without restarting OpenSM:
kill -HUP $(pgrep opensm)

# Verify pushed hardware tables via MAD queries:
smpquery sl2vl &lt;LID&gt;
smpquery vlarb &lt;LID&gt;

# Test QoS bandwidth enforcement between SL0 (port 18515) and SL3 (port 18516):
ib_write_bw -S 0 -p 18515 --run_infinitely --report_gbits 192.168.0.219
ib_write_bw -S 3 -p 18516 --run_infinitely --report_gbits 192.168.0.219</pre>
      `}
    ]
  },

  // ==================== DOMAIN 4 ====================
  {
    id: '4.1', d: 4, title: 'Unified Fabric Manager (UFM), Telemetry, Alerts & Cyber-AI',
    sections: [
      { h: 'Why UFM & Air-Traffic Control Tower Analogy', html: `
        <p>Manual CLI tools (<code>ibstat</code>, <code>ibnetdiscover</code>, <code>opensm</code>) work for 2–10 node labs, but break down at 100+ nodes under heavy AI workloads. <b>NVIDIA UFM (Unified Fabric Manager)</b> is the centralized platform providing <b>Visibility, Control, and Intelligence</b> across InfiniBand and Ethernet AI fabrics.</p>
        <div class="analogy"><b>Control Tower Analogy:</b> Just as an airport control tower tracks every aircraft and prevents runway bottlenecks, UFM monitors and orchestrates data traffic across every port and switch in an AI data center.</div>
        <ul>
          <li><b>UFM Enterprise Deployment Modes:</b> Hardware Appliance, Container (Docker/Podman), or Linux Package, managed via Web UI and REST APIs.</li>
          <li><b>Traffic Map &amp; Topology File:</b> Visualizes Spine/Leaf/Host tiers (Tier 1–4) and validates actual cabling against a text-based Topology File (e.g., <code>MQM8700 sw-ufm-hdr01 P40 -4x-50G-&gt; MQM9700 sw-ufm-ndr05 P62</code>).</li>
          <li><b>RBAC (Role-Based Access Control):</b> Assigns permissions to Roles (Admin, Operator, Viewer) rather than individual users—preventing unauthorized or accidental misconfigurations of routing, PKeys, or QoS.</li>
          <li><b>UFM Cyber-AI (5 Core Capabilities):</b> (1) AI-Powered Anomaly Detection, (2) Behavioral Baseline Modeling, (3) Predictive Failure Analysis, (4) Performance Bottleneck Identification, (5) Security Threat Detection.</li>
        </ul>
      `},
      { h: 'Critical UFM Alerts & Typical Resolutions', html: `
        <table>
          <tr><th>UFM Alert / Message</th><th>Root Cause</th><th>Typical Resolution</th></tr>
          <tr><td><b>Link Down / Port Down</b></td><td>Physical link failure, unplugged/bad cable, or admin shutdown</td><td>Check cable seating, port state, and remote device status</td></tr>
          <tr><td><b>High Symbol Error Rate</b></td><td>Signal integrity degradation (bad cable, dirty optics, EMI)</td><td>Inspect with <code>mlxlink</code>; replace cable/transceiver</td></tr>
          <tr><td><b>Congestion / High Port Util.</b></td><td>Traffic bottleneck causing latency &amp; GPU stragglers</td><td>Enable Adaptive Routing, tune QoS/VLs, balance traffic</td></tr>
          <tr><td><b>SM Not Active / Flapping</b></td><td>No stable Master SM or conflicting SM priorities</td><td>Ensure one active Master SM, configure HA priorities properly</td></tr>
          <tr><td><b>Wrong Neighbour</b></td><td>Cable plugged into unexpected port/device (LLDP/GUID mismatch)</td><td>Compare cabling against Topology File and re-patch</td></tr>
        </table>
      `}
    ]
  },
  {
    id: '4.2', d: 4, title: 'Device-Level Switch Management: MLNX-OS / Onyx & Upgrades',
    sections: [
      { h: 'UFM vs. MLNX-OS & Switch NOS Evolution', html: `
        <p><b>UFM</b> is the fabric-wide manager/orchestrator; <b>MLNX-OS (and its successor Onyx)</b> is the switch's local operating system ("worker") that executes device-level commands—similar in CLI style to Cisco IOS.</p>
        <ul>
          <li><b>2013–2016:</b> MLNX-OS 3.x introduced (Cisco-like CLI on Linux).</li>
          <li><b>2016–2019:</b> Web UI, Spectrum (Ethernet) + InfiniBand support, QoS, telemetry, admin/monitor roles.</li>
          <li><b>2020–2022:</b> Post-NVIDIA acquisition shift: InfiniBand → <b>Onyx</b>; Ethernet → <b>Cumulus Linux</b>.</li>
          <li><b>2022–Present:</b> MLNX-OS is legacy (3.9.x final); <b>Onyx</b> powers managed Quantum IB switches; <b>Cumulus Linux</b> is primary for Ethernet.</li>
        </ul>
      `},
      { h: 'Initial Configuration, User Roles & 8-Step CLI Upgrade', html: `
        <p><b>MLNX-OS User Roles (<code>show usernames</code>):</b></p>
        <ul>
          <li><code>admin</code> — Full CLI/Web configuration and management access.</li>
          <li><code>monitor</code> — Read-only status &amp; configuration viewing.</li>
          <li><code>xmladmin</code> — Full programmatic API/automation access (used by UFM &amp; scripts).</li>
          <li><code>xmluser</code> — Read-only programmatic API access.</li>
        </ul>
        <pre># Initial management IP via DHCP
Switch&gt; enable
Switch# configure terminal
Switch (config)# interface mgmt0
Switch (config interface mgmt0)# dhcp
Switch (config interface mgmt0)# exit

# 8-Step MLNX-OS CLI Firmware Upgrade Procedure
1. SSH into switch
2. show version
3. image fetch scp://user:pass@server/path/to/image.img
4. image install &lt;image_name&gt;
5. image boot next
6. show images
7. configuration write
8. reload</pre>
      `}
    ]
  },
  {
    id: '4.3', d: 4, title: '7-Layer Troubleshooting Stack & Connectivity Diagnostics',
    sections: [
      { h: 'The 7-Layer InfiniBand Troubleshooting Stack', html: `
        <table>
          <tr><th>Layer (Top → Bottom)</th><th>Common OS / Upstream Utilities</th><th>NVIDIA / Mellanox Tools</th></tr>
          <tr><td><b>7. Application</b></td><td>Application logs</td><td>NCCL tests, DCGM, UFM dashboards</td></tr>
          <tr><td><b>6. RDMA</b></td><td><code>ib_write_bw</code>, <code>ib_write_lat</code></td><td>NCCL performance tests, UFM telemetry</td></tr>
          <tr><td><b>5. Fabric</b></td><td><code>ibdiagnet</code>, <code>ibtracert</code>, <code>ibnetdiscover</code>, <code>ibnodes</code>, <code>ibhosts</code>, <code>ibswitches</code></td><td>UFM (Topology, Path Analysis, Telemetry)</td></tr>
          <tr><td><b>4. Subnet Manager</b></td><td><code>sminfo</code>, <code>smpquery</code>, <code>saquery -s</code></td><td>UFM (SM monitoring &amp; control)</td></tr>
          <tr><td><b>3. HCA</b></td><td><code>ibstat</code>, <code>ibv_devinfo</code></td><td><code>nvidia-smi</code> (partial), <code>mlxconfig</code></td></tr>
          <tr><td><b>2. Link</b></td><td><code>iblinkinfo</code></td><td><code>mlxlink</code> (extended diagnostics), UFM</td></tr>
          <tr><td><b>1. Cables</b></td><td>None</td><td><code>mlxlink</code></td></tr>
        </table>
      `},
      { h: 'Connectivity Troubleshooting Playbook', html: `
        <ul>
          <li><b>Port stuck in <code>Initializing</code> with <code>Base lid: 0</code> and <code>SM lid: 0</code>:</b> Run <code>ibstat</code> — this signature proves there is <b>no running Subnet Manager</b> in the fabric! Start <code>opensm</code>.</li>
          <li><b>Identify which host/switch is the Master SM:</b> Run <code>sminfo</code> to get the Master SM LID, then resolve it to a node description with <code>smpquery ND &lt;lid&gt;</code>.</li>
          <li><b>Full fabric health audit:</b> Run <code>ibdiagnet --pc --pm</code> (resets/reads performance counters, checks routing, PKeys, link errors, and SM health).</li>
          <li><b>Test basic IB connectivity (non-IP):</b> Run <code>ibping -S</code> on server and <code>ibping -L &lt;lid&gt;</code> or <code>ibping -G &lt;guid&gt;</code> on client.</li>
          <li><b>Trace suboptimal path / faulty hop:</b> Run <code>ibtracert &lt;src_lid&gt; &lt;dst_lid&gt;</code>.</li>
          <li><b>Verify new servers joined fabric:</b> Run <code>ibnetdiscover -p</code>, <code>ibnodes</code>, <code>ibhosts</code>, <code>ibswitches</code>.</li>
        </ul>
      `}
    ]
  },
  {
    id: '4.4', d: 4, title: 'Physical Layer BER Diagnostics & RDMA Performance Analysis',
    sections: [
      { h: 'Physical Layer & Bit Error Rate (BER) Thresholds with mlxlink', html: `
        <p>When links flap, CVT (Cable Validation Tool) in UFM flags underperforming links, or symbol errors spike, inspect the physical layer with <code>mlxlink</code>:</p>
        <ul>
          <li><code>mlxlink -d /dev/mst/device -m</code> — Inspects link status, cable/transceiver module info, FEC mode, and eye diagram health (covers passive DAC, active AOC, transceiver, and backplane links).</li>
          <li><code>mlxlink -d /dev/mst/device -c -e</code> — Displays physical counters (<code>-c</code>) and eye/BER metrics (<code>-e</code>):
            <ul>
              <li><b>Raw BER (pre-FEC):</b> Must be <b>&lt; 1e-12</b>.</li>
              <li><b>Effective BER (post-FEC):</b> Must be <b>&lt; 1.5E-254</b>.</li>
              <li><b>Replacement Trigger:</b> If Effective BER exceeds <code>1.5E-254</code> within a 6-hour CVT window, FEC is at its correction limit — <b>replace the DAC/AOC cable or transceiver immediately</b>.</li>
            </ul>
          </li>
        </ul>
      `},
      { h: 'Interpreting ib_write_bw & ib_write_lat Results', html: `
        <pre>#bytes   #iterations   BW peak[Gb/sec]   BW average[Gb/sec]   MsgRate[Mpps]
65536    223060        0.00              23.39                0.044611</pre>
        <table>
          <tr><th>Column</th><th>Meaning</th></tr>
          <tr><td><code>#bytes</code></td><td>Message size per RDMA write (default 65536 bytes = 64 KB).</td></tr>
          <tr><td><code>#iterations</code></td><td>Number of messages transmitted during the sampling interval.</td></tr>
          <tr><td><code>BW peak</code></td><td>Peak throughput — displays <code>0.00</code> when <code>--run_infinitely</code> is used (peak tracking disabled).</td></tr>
          <tr><td><code>BW average</code></td><td>Average sustained throughput (Gb/sec with <code>--report_gbits</code>; MB/sec by default).</td></tr>
          <tr><td><code>MsgRate</code></td><td>Million messages per second (Mpps).</td></tr>
        </table>
      `}
    ]
  }
];

window.CHEAT = [
  { g: 'HCA, Drivers & Local Status', d: '1.4', items: [
    ['ibstat', 'Show HCA state (Active/Initializing), Physical state (LinkUp), Rate, Base LID, LMC, SM LID, Node/Port GUID', 'fund'],
    ['ibv_devinfo -v', 'Detailed RDMA verbs HCA hardware capabilities, active MTU, and GID table', 'deep'],
    ['ibaddr', 'Display local port GID (128-bit) and LID range (reveals LMC multi-LIDs)', 'deep'],
    ['rdma link show', 'Show Linux RDMA devices, link state, and associated netdev interfaces', 'deep'],
    ['lsmod | grep mlx', 'Verify loaded Mellanox/NVIDIA kernel modules (mlx5_core, mlx5_ib, mlx4_core)', 'fund'],
    ['modinfo mlx5_core | grep filename', 'Check whether inbox OS driver or MLNX_OFED/DOCA_OFED driver is active', 'fund'],
    ['ofed_info', 'Display installed MLNX_OFED or DOCA_OFED version string', 'fund'],
    ['sudo ./mlnxofedinstall --add-kernel-support --fw-update', 'Install MLNX_OFED with kernel build support and automatic HCA firmware update', 'fund'],
    ['mlxconfig -d /dev/mst/mt4129_pciconf0 q', 'Query HCA firmware configuration (e.g., VPI LINK_TYPE_P1 InfiniBand vs Ethernet)', 'deep']
  ]},
  { g: 'Fabric Discovery & Connectivity', d: '4.3', items: [
    ['ibhosts', 'List all InfiniBand Host Channel Adapters (hosts) in the subnet', 'fund'],
    ['ibswitches', 'List all InfiniBand switches in the subnet', 'fund'],
    ['ibnodes', 'List all IB nodes (both hosts and switches) for quick post-expansion count', 'fund'],
    ['iblinkinfo', 'Quick link-level topology check showing every connected port speed & width', 'fund'],
    ['ibnetdiscover', 'Full fabric topology scan mapping HCAs, switches, GUIDs, LIDs, and ports', 'fund'],
    ['ibnetdiscover -p', 'Compact port-by-port fabric topology listing', 'deep'],
    ['ibping -S', 'Start InfiniBand native MAD ping server on target node', 'fund'],
    ['ibping -L <LID>', 'Send InfiniBand layer-2 MAD pings to destination LID (non-IP)', 'fund'],
    ['ibping -G <GUID>', 'Send InfiniBand MAD pings to destination 64-bit Port GUID', 'deep'],
    ['ibtracert <src_lid> <dst_lid>', 'Trace hop-by-hop switch path between source LID and destination LID', 'deep']
  ]},
  { g: 'Subnet Manager (OpenSM) & MAD Queries', d: '1.4', items: [
    ['sminfo', 'Query active Master Subnet Manager LID, GUID, priority, and activity count', 'deep'],
    ['smpquery ND <LID>', 'Resolve a LID to its human-readable Node Description (hostname/switch name)', 'deep'],
    ['saquery -s', 'Query Subnet Administration for all Subnet Managers in the fabric', 'deep'],
    ['systemctl status opensm', 'Check OpenSM Subnet Manager daemon state', 'deep'],
    ['systemctl restart opensm', 'Restart OpenSM to apply routing engine, AR, or partitions.conf changes', 'deep'],
    ['kill -HUP $(pgrep opensm)', 'Live-reload opensm.conf (e.g., QoS SL2VL/VLArb changes) without restarting OpenSM', 'deep'],
    ['opensm -P /etc/opensm/partitions.conf', 'Start OpenSM explicitly pointing to a partition configuration file', 'deep']
  ]},
  { g: 'Partitions (PKey), Routing & Adaptive Routing', d: '3.1', items: [
    ['smpquery PKeys <LID> <PORT>', 'Inspect the PKey table pushed by SM to a node port (0x8xxx = Full, 0x0xxx = Limited)', 'deep'],
    ['ibroute <switch_lid>', 'Display the unicast Linear Forwarding Table (LFT) programmed inside a switch ASIC', 'deep'],
    ['cat /etc/opensm/opensm.conf | grep routing_engine', 'Check configured OpenSM routing algorithm (minhop, updn, ftree)', 'deep'],
    ['cat /etc/opensm/opensm.conf | grep lmc', 'Check LID Mask Control (LMC) value for port multipathing', 'deep'],
    ['cat /etc/opensm/ib-osm-roots.cfg', 'View core/spine and secondary root switch GUIDs for Fat-Tree / Adaptive Routing', 'deep'],
    ['perfquery <LID> <PORT>', 'Read port performance counters (XmitData, RcvData, SymbolErrors) via MAD', 'deep']
  ]},
  { g: 'QoS, Service Levels & Virtual Lanes', d: '3.4', items: [
    ['grep -E "^qos_sl2vl|^qos_vlarb" /etc/opensm/opensm.conf', 'Verify active SL2VL mapping and VL arbitration weights in opensm.conf', 'deep'],
    ['smpquery sl2vl <LID>', 'Query live hardware SL-to-VL mapping table pushed to a fabric device', 'deep'],
    ['smpquery vlarb <LID>', 'Query live hardware High/Low priority VL Arbitration weights (hex) on a device', 'deep'],
    ['cat /etc/opensm/qos-policy.conf', 'Inspect tenant port-groups, qos-levels (SL assignments), and qos-match-rules', 'deep']
  ]},
  { g: 'RDMA Performance & Packet Capture', d: '2.2', items: [
    ['ib_write_bw', 'Start RDMA Write bandwidth server (default 64KB messages)', 'deep'],
    ['ib_write_bw -S 0 -p 18515 --run_infinitely --report_gbits <host>', 'Run continuous RDMA Write bandwidth test on SL0 reporting Gb/sec', 'deep'],
    ['ib_write_lat', 'Start RDMA Write latency server (microsecond precision)', 'deep'],
    ['ib_write_lat -d mlx5_0 <host>', 'Measure end-to-end point-to-point RDMA Write latency', 'deep'],
    ['ib_send_bw -d mlx5_0 -i 1 -q 8 -s 65536 --run_infinitely', 'Generate 8-QP multi-flow RDMA Send traffic to verify Adaptive Routing load balancing', 'deep'],
    ['ibdump -d mlx5_0 -i 1 -w ib_capture.pcap', 'Capture native InfiniBand packets (LRH/GRH/BTH/DETH/CRC) to a pcap file', 'deep']
  ]},
  { g: 'Physical Layer BER & Fabric Diagnostics', d: '4.4', items: [
    ['ibdiagnet --pc --pm', 'Full fabric health audit: error counters, config dumps, routing & PKey validation', 'deep'],
    ['mlxlink -d /dev/mst/mt4129_pciconf0 -m', 'Check physical link status, transceiver/cable module info, FEC mode, and eye health', 'deep'],
    ['mlxlink -d /dev/mst/mt4129_pciconf0 -c -e', 'Measure Raw BER (<1e-12) and Effective BER (<1.5E-254) plus eye diagram metrics', 'deep']
  ]},
  { g: 'MLNX-OS / Onyx Switch CLI', d: '4.2', items: [
    ['enable', 'Enter privileged EXEC mode on an MLNX-OS / Onyx managed switch', 'deep'],
    ['configure terminal', 'Enter global configuration mode on the switch', 'deep'],
    ['show system capabilities', 'Confirm switch hardware capabilities including IB L2 and Adaptive Routing support', 'deep'],
    ['show version', 'Display current MLNX-OS / Onyx software version and uptime', 'deep'],
    ['show inventory', 'Display switch chassis, power supplies, fans, and serial numbers', 'deep'],
    ['show interfaces', 'Display switch InfiniBand and management interface statuses', 'deep'],
    ['show usernames', 'List switch user accounts and RBAC roles (admin, monitor, xmladmin, xmluser)', 'deep'],
    ['interface ib 1/4', 'Enter InfiniBand switch port 1/4 configuration context (shutdown / no shutdown)', 'deep'],
    ['interface mgmt0', 'Configure switch out-of-band management port (e.g., dhcp)', 'deep'],
    ['image fetch scp://user:pass@server/image.img', 'Download new MLNX-OS firmware image onto switch', 'deep'],
    ['image install <image_name>', 'Install fetched firmware image into standby boot partition', 'deep'],
    ['image boot next', 'Switch active next-boot partition to the newly installed image', 'deep'],
    ['show images', 'Verify installed images and confirm next-boot partition', 'deep'],
    ['configuration write', 'Persist running switch configuration to non-volatile storage', 'deep'],
    ['reload', 'Reboot switch into the scheduled firmware image', 'deep']
  ]}
];

window.FLASHCARDS = [
  { d: 1, q: 'What are the 8 InfiniBand speed generations (4x) from 2002 to 2026*?', a: 'SDR (10G) → QDR (40G) → FDR (56G) → EDR (100G) → HDR (200G) → NDR (400G) → XDR (800G) → GDR* (1600G, not yet formally standardized).' },
  { d: 1, q: 'Typical latency of Ethernet (TCP/IP) vs. InfiniBand (RDMA)?', a: 'Ethernet: ~10–100 µs. InfiniBand: ~1–2 µs (ultra-low, hardware-offloaded, zero-copy).' },
  { d: 1, q: 'What are the 5 layers of the InfiniBand Architecture?', a: '1. Physical Layer (bits/cables/QSFP/OSFP), 2. Link Layer (framing/CRC/VLs/credits), 3. Network Layer (LID/GID/SM/routing), 4. Transport Layer (QPs, RC/UC/UD, RDMA), 5. Upper Layer (IPoIB, NVMe-oF, GPUDirect RDMA, MPI/NCCL).' },
  { d: 1, q: 'What does VPI stand for on NVIDIA ConnectX cards and SX switches?', a: 'Virtual Protocol Interconnect — allows a single adapter or switch (like ConnectX or SwitchX SX6036) to operate in either InfiniBand or Ethernet (RoCE) mode.' },
  { d: 1, q: 'Compare DAC (Copper) vs. AOC (Optical Fiber) InfiniBand cables.', a: 'DAC: electrical signals, ~5–7m max, very low power, cheaper, heavier, EMI-susceptible. AOC: light over fiber, 100m+ reach, higher power, pricier, thinner/lighter, immune to EMI.' },
  { d: 1, q: 'What is the role of each Linux IB module: mlx5_core, mlx5_ib, ib_core, ib_uverbs?', a: 'mlx5_core = base PCIe/NIC hardware driver; mlx5_ib = bridges hardware to RDMA stack; ib_core = Linux kernel RDMA subsystem (verbs/QP/MR); ib_uverbs = user-space interface enabling MPI, NCCL, and ibv_devinfo.' },
  { d: 1, q: 'Compare GUID, LID, and GID (bit size, scope, assigner).', a: 'GUID: 64-bit permanent hardware ID burned by manufacturer. LID: 16-bit (0x0001–0xFFFE) dynamic local subnet routing address assigned by SM. GID: 128-bit IPv6-like global address (64-bit Subnet Prefix + 64-bit Interface ID) used across IB Routers.' },
  { d: 1, q: 'What are the 3 places a Subnet Manager (SM) can run?', a: '1. Managed Switch (most common in production), 2. Any Compute Node running OpenSM (labs/small clusters), 3. Dedicated Management Node / UFM server (preferred in large-scale AI/HPC clusters).' },
  { d: 1, q: 'What does NVIDIA MetroX-3 XC do?', a: 'Long-haul InfiniBand extension system connecting geographically separated IB data centers up to 40 km apart with native encrypted NDR RDMA throughout.' },
  { d: 1, q: 'What is the difference between BlueField DPU and ConnectX HCA?', a: 'ConnectX is an HCA/NIC providing hardware network offloads. BlueField integrates a ConnectX NIC with an Arm CPU, programmable via DOCA SDK ("CUDA for infrastructure") to offload networking, storage, and zero-trust security.' },
  { d: 2, q: 'How does RDMA differ from traditional TCP/IP data transfer?', a: 'RDMA bypasses the OS kernel and TCP/IP stack, requires zero CPU involvement during data transfer, and performs zero-copy direct memory-to-memory DMA between NICs.' },
  { d: 2, q: 'What are the 3 queues involved in InfiniBand Queue Pair (QP) operation?', a: 'Send Queue (SQ) for posting outbound work requests (ibv_post_send), Receive Queue (RQ) for incoming messages, and Completion Queue (CQ) polled by the application (ibv_poll_cq) when the HCA finishes.' },
  { d: 2, q: 'Explain lkey vs. rkey in RDMA Memory Registration (MR).', a: 'lkey (Local Key) is used by the local RDMA NIC for internal memory access. rkey (Remote Key) is shared with remote peers to authorize direct RDMA Read/Write operations within the registered memory bounds.' },
  { d: 2, q: 'How does InfiniBand Credit-Based Flow Control achieve a lossless fabric?', a: 'The receiver advertises buffer credits before the sender transmits. Each packet consumes credits; if credits hit 0, the sender pauses until the receiver frees buffers and returns credits—preventing buffer overflow and packet drops.' },
  { d: 2, q: 'Compare GPUDirect RDMA vs. GPUDirect Storage (GDS).', a: 'GPUDirect RDMA: GPU memory ↔ RDMA NIC across hosts (ultra-low latency multi-node GPU training). GPUDirect Storage: Storage (NVMe/WekaFS/Spectrum Scale) ↔ GPU memory bypassing CPU & system RAM (high-throughput AI data loading).' },
  { d: 2, q: 'What are the theoretical, practical, and real-world recommended node limits for a single IB subnet?', a: 'Theoretical max: ~65,536 LIDs (16-bit). Practical max: ~48K–64K endpoints. Real-world recommended: ~2K–10K nodes per subnet to avoid SM bottlenecks, huge fault domains, and shared congestion.' },
  { d: 2, q: 'What is the difference between an InfiniBand Fabric and a Subnet?', a: 'A Fabric is the entire InfiniBand network (potentially spanning multiple subnets connected by IB Routers). A Subnet is a single LID-routed domain managed by one active Subnet Manager.' },
  { d: 2, q: 'Name the 6 logical sections of an InfiniBand packet in order.', a: 'LRH (Local Routing Header) → GRH (Global Routing Header, optional) → BTH (Base Transport Header) → DETH/RETH (Extended Transport Header) → Payload → ICRC/VCRC.' },
  { d: 2, q: 'What is the difference between ICRC and VCRC in an InfiniBand packet?', a: 'ICRC (Invariant CRC) verifies end-to-end fields that never change across hops. VCRC (Variant CRC) covers hop-by-hop fields (like LRH/VL) and is recalculated at every switch.' },
  { d: 2, q: 'How do you capture native InfiniBand RDMA/MAD packets to a pcap file?', a: 'Use ibdump: ibdump -d mlx4_0 -i 1 -w ib_capture.pcap (standard tcpdump only sees IPoIB kernel packets).' },
  { d: 3, q: 'What are the Full vs. Limited PKey membership rules?', a: 'Full members can talk to everyone (Full and Limited) in the same partition. Limited members can ONLY talk to Full members — never to other Limited members. SM Control Plane traffic is always allowed.' },
  { d: 3, q: 'Which component enforces PKey isolation on the data plane, and which distributes PKey tables?', a: 'The Subnet Manager defines and distributes PKey tables from /etc/opensm/partitions.conf. The Node HCA enforces isolation in the data plane by tagging outgoing packets and dropping unauthorized incoming packets.' },
  { d: 3, q: 'What is a Linear Forwarding Table (LFT) and how do you inspect it?', a: 'An ASIC lookup table inside every IB switch mapping Destination LID → Output Port, pre-programmed by the SM. Inspect with: ibroute <switch_lid>.' },
  { d: 3, q: 'Why does MINHOP risk credit loops while UPDN and Fat-Tree prevent them?', a: 'MINHOP picks shortest paths without hierarchy rules, allowing cyclic buffer-credit dependencies across switches. UPDN enforces strict UP-then-DOWN routing (never up again after going down), guaranteeing deadlock freedom.' },
  { d: 3, q: 'What are the 3 reasons Adaptive Routing (AR) is critical for AI workloads?', a: '1. Spreads long-lived Elephant Flows across multiple paths dynamically, 2. Avoids static hash-based load-balancing collisions, 3. Balances repetitive Low-Entropy GPU-to-GPU traffic in real time.' },
  { d: 3, q: 'Why can you NOT use the default Ubuntu distro opensm for Adaptive Routing?', a: 'Standard Ubuntu distro opensm lacks Adaptive Routing support; you must install the opensm binary from MLNX_OFED matching your stack.' },
  { d: 3, q: 'What does LMC (LID Mask Control) do, and how many LIDs does lmc 2 assign per port?', a: 'LMC assigns 2^LMC LIDs to a single port so each LID maps to a distinct route in switch LFTs (multipathing). lmc 0 = 1 LID, lmc 1 = 2 LIDs, lmc 2 = 4 LIDs.' },
  { d: 3, q: 'Explain the relationship between QoS, SL, and VL in 6 words.', a: 'QoS decides → SL labels → VL delivers. (SM sets QoS policy; packets carry 4-bit SL 0–15; switches map SL→VL into separate buffered lanes VL0–VL14 + VL15).' },
  { d: 3, q: 'What makes VL15 unique in InfiniBand QoS?', a: 'VL15 is reserved exclusively for Subnet Manager (SM) management traffic. It bypasses the VL arbiter completely, is always served, and cannot be congested by data traffic.' },
  { d: 3, q: 'With qos_vlarb_high 0:100,1:50,2:20,3:10 on a 40G link under full contention, what share does VL0 get?', a: 'Total weight = 180. VL0 gets 100/180 = 55.6% (~22 Gbps), hex weight 0x64. Remember: weights are relative—if VL0 is the only active sender, it gets 100% (40 Gbps).' },
  { d: 3, q: 'How do you apply QoS updates in opensm.conf without restarting OpenSM?', a: 'Send SIGHUP: kill -HUP $(pgrep opensm), then verify hardware tables with smpquery sl2vl <LID> and smpquery vlarb <LID>.' },
  { d: 3, q: 'What is a MAD in InfiniBand?', a: 'Management Datagram — the native InfiniBand management message format used by OpenSM, smpquery, perfquery, and ibstat to query and configure HCAs and switches separately from data traffic.' },
  { d: 4, q: 'List the 5 AI-driven capabilities of NVIDIA UFM Cyber-AI.', a: '1. AI-Powered Anomaly Detection, 2. Behavioral Baseline Modeling, 3. Predictive Failure Analysis, 4. Performance Bottleneck Identification, 5. Security Threat Detection.' },
  { d: 4, q: 'What does a UFM "Wrong Neighbour" alert mean and how do you fix it?', a: 'A cable is plugged into an unexpected switch port or device (GUID/LLDP topology mismatch). Fix: verify physical cabling against the UFM Topology File and re-patch.' },
  { d: 4, q: 'What are the 4 user roles in MLNX-OS?', a: 'admin (full config/mgmt), monitor (read-only), xmladmin (full API/automation access for UFM/scripts), xmluser (read-only API access).' },
  { d: 4, q: 'What is the 8-step MLNX-OS CLI switch upgrade sequence?', a: '1. SSH login → 2. show version → 3. image fetch scp://... → 4. image install <img > → 5. image boot next → 6. show images → 7. configuration write → 8. reload.' },
  { d: 4, q: 'If ibstat shows State: Initializing, Base lid: 0, SM lid: 0, what is the root cause?', a: 'There is no active Subnet Manager running in the fabric. Start OpenSM (systemctl start opensm) or enable the SM on a managed switch.' },
  { d: 4, q: 'How do you identify which server/switch is the active Master SM?', a: 'Step 1: Run sminfo to get the Master SM LID. Step 2: Run smpquery ND <lid> to resolve that LID to its Node Description/hostname.' },
  { d: 4, q: 'What are the Raw BER and Effective BER pass thresholds in mlxlink -c -e?', a: 'Raw BER (pre-FEC) must be < 1e-12. Effective BER (post-FEC) must be < 1.5E-254. Exceeding 1.5E-254 within a 6-hour CVT window means FEC is at its limit and the cable must be replaced.' },
  { d: 4, q: 'Why does BW peak show 0.00 in ib_write_bw output during a continuous QoS test?', a: 'Because the --run_infinitely flag disables peak bandwidth tracking; check BW average for sustained throughput.' }
];

window.DOCS = {
  about: `
    <h2>About This InfiniBand Study &amp; Exam Simulator</h2>
    <p>This interactive learning portal and exam simulator is built directly from the complete <b>InfiniBand Fundamentals for AI and HPC Data Centers</b> (39 slides) and <b>InfiniBand Deep Dive: Networking for AI Focused Datacenters</b> (177 slides) curricula.</p>
    <table>
      <tr><th>Component</th><th>What You Get</th></tr>
      <tr><td><b>Structured Course</b></td><td>16 objectives across 4 balanced domains (25% each), combining detailed study notes, analogies, hardware tables, guided terminal steps, ordering activities, and 8-question objective tests (80% pass mark).</td></tr>
      <tr><td><b>Visual Lab</b></td><td>Interactive SVG Leaf-Spine Routing &amp; Credit-Loop Simulator, RDMA/GPUDirect Zero-Copy Animator, Clickable Packet Header Inspector (LRH/GRH/BTH/DETH/CRC), and live QoS SL→VL &amp; VL Arbitration Bandwidth Calculator.</td></tr>
      <tr><td><b>Active-Recall Flashcards</b></td><td>40 flip cards covering speeds, layers, addressing, RDMA verbs, PKeys, routing, QoS math, UFM, MLNX-OS, and BER thresholds.</td></tr>
      <tr><td><b>8 Hands-On Labs</b></td><td>3 Exam-Style Lab Challenges + 5 Practice Labs running on a stateful simulated InfiniBand fabric (6 Linux hosts + 4 Leaf/Spine switches with live OpenSM, PKeys, LFTs, QoS, mlxlink BER, and MLNX-OS CLI).</td></tr>
      <tr><td><b>Exam &amp; Practice Tests</b></td><td>Practice Test 1 (30 scenario Qs), Practice Test 2 (30 deep-dive Qs), Comprehensive Assessment (50 Qs), and a 120-minute Full Exam Simulation (30 Qs + 3 timed hands-on challenges scored 50/50).</td></tr>
    </table>
    <div class="note ok"><b>Simulated Fabric Topology:</b> The terminal environment models a real 2-Spine / 2-Leaf InfiniBand fabric inspired by the Deep Dive lab: <code>ubuntu1</code> (Master SM / OpenSM), <code>ubuntu2</code>, <code>ubuntu3</code>, <code>gpu01</code>, <code>gpu02</code>, <code>storage01</code>, connected through <code>LEAF01-IS5022</code> (LID 4), <code>LEAF02-IS5030</code> (LID 6), <code>SPINE01-SX6036</code> (LID 5, MLNX-OS), and <code>SPINE02-SX6790</code> (LID 7, MLNX-OS).</div>
  `,
  matrix: `
    <h2>7-Layer InfiniBand Troubleshooting Decision Matrix</h2>
    <table>
      <tr><th>Symptom / Scenario</th><th>Command(s)</th><th>What to Verify</th></tr>
      <tr><td>Port stuck in <code>Initializing</code>; <code>Base lid: 0, SM lid: 0</code></td><td><code>ibstat</code></td><td>No active SM in fabric; start <code>opensm</code> on SM node or managed switch.</td></tr>
      <tr><td>Identify which node is Master Subnet Manager</td><td><code>sminfo</code> then <code>smpquery ND &lt;lid&gt;</code></td><td>Get Master SM LID from <code>sminfo</code>, then resolve hostname with <code>smpquery ND</code>.</td></tr>
      <tr><td>Map new servers, port LIDs &amp; link speeds</td><td><code>ibnetdiscover</code> / <code>ibnetdiscover -p</code></td><td>Verify GUIDs, LIDs, port numbers, speeds, and switch-to-host wiring.</td></tr>
      <tr><td>Quick count of hosts and switches</td><td><code>ibnodes</code>, <code>ibhosts</code>, <code>ibswitches</code></td><td>Confirm expected node &amp; switch count joined the fabric.</td></tr>
      <tr><td>Test basic native IB connectivity (non-IP)</td><td>Server: <code>ibping -S</code><br>Client: <code>ibping -L &lt;lid&gt;</code> or <code>-G &lt;guid&gt;</code></td><td>Verify MAD echo replies, SM routing, and PKey permission.</td></tr>
      <tr><td>Slow transfer between 2 nodes / check hops</td><td><code>ibtracert &lt;src_lid&gt; &lt;dst_lid&gt;</code></td><td>Inspect each switch hop along path; spot suboptimal routes or bad links.</td></tr>
      <tr><td>Suspected fabric-wide issue / full audit</td><td><code>ibdiagnet --pc --pm</code></td><td>Error counters, PKey tables, Unicast/Adaptive/Multicast routing validation.</td></tr>
      <tr><td>Link flapping or CVT Underperforming BER</td><td><code>mlxlink -d /dev/mst/device -m</code><br><code>mlxlink -d /dev/mst/device -c -e</code></td><td>Raw BER &lt; <code>1e-12</code>; Effective BER &lt; <code>1.5E-254</code> (if exceeded over 6h, replace cable).</td></tr>
      <tr><td>Verify RDMA throughput vs. latency</td><td><code>ib_write_bw -d &lt;dev&gt; &lt;ip&gt;</code><br><code>ib_write_lat -d &lt;dev&gt; &lt;ip&gt;</code></td><td>Near line-rate throughput (Gb/s) and sub-microsecond / ~1–2 µs latency.</td></tr>
      <tr><td>Verify PKey or QoS hardware tables</td><td><code>smpquery PKeys &lt;lid&gt; &lt;port&gt;</code><br><code>smpquery sl2vl &lt;lid&gt;</code> / <code>smpquery vlarb &lt;lid&gt;</code></td><td>Confirm Full (<code>0x8xxx</code>) vs Limited (<code>0x0xxx</code>) PKeys and hex VL weights.</td></tr>
    </table>
  `,
  labwalk: [
    {
      title: 'Exam Challenge 1 Walkthrough — Fabric Bring-Up & Subnet Manager Recovery',
      html: `
        <p><b>Scenario:</b> All host ports are stuck in <code>Initializing</code> with <code>Base lid: 0</code> and <code>SM lid: 0</code> because the Subnet Manager daemon is stopped.</p>
        <ol>
          <li>Inspect local HCA state and confirm no SM is active: <pre>ibstat</pre></li>
          <li>Verify Mellanox OFED drivers are loaded: <pre>lsmod | grep mlx
ofed_info</pre></li>
          <li>Start the OpenSM Subnet Manager service: <pre>systemctl start opensm</pre></li>
          <li>Verify the Master SM LID and resolve its hostname: <pre>sminfo
smpquery ND 1</pre></li>
          <li>Confirm port transitions to <code>Active</code> with valid LID and discover all hosts and switches: <pre>ibstat
ibhosts
ibswitches
ibnetdiscover -p</pre></li>
          <li>Validate native IB Layer-2 connectivity to <code>ubuntu2</code> (LID 2): <pre>ibping -L 2</pre></li>
        </ol>
      `
    },
    {
      title: 'Exam Challenge 2 Walkthrough — Multi-Tenant PKey Partition Isolation',
      html: `
        <p><b>Scenario:</b> Isolate compute nodes (<code>ubuntu1</code>, <code>ubuntu2</code>) from each other while allowing both to access shared <code>storage01</code> in <code>AI_Partition=0x8001</code>, and put <code>storage01</code>, <code>gpu01</code>, <code>gpu02</code> as Full members in <code>GPU_Partition=0x8002</code>.</p>
        <ol>
          <li>Check Port GUIDs and LIDs across the fabric: <pre>ibhosts</pre></li>
          <li>Edit <code>/etc/opensm/partitions.conf</code> with <code>vi /etc/opensm/partitions.conf</code>:
            <pre>Default=0x7fff, ipoib : ALL=limited;
AI_Partition=0x8001, ipoib, indx0 : 0x0002c90300f97661=full, 0x0002c90300f97611=limited, 0x0002c90300409251=limited;
GPU_Partition=0x8002 : 0x0002c90300f97661=full, 0xb8599f0300e95860=full, 0xb8599f0300e95870=full;</pre>
          </li>
          <li>Restart OpenSM to push PKey tables to every HCA: <pre>systemctl restart opensm</pre></li>
          <li>Inspect pushed PKey tables on <code>ubuntu1</code> (LID 1) and <code>storage01</code> (LID 12): <pre>smpquery PKeys 1 1
smpquery PKeys 12 1</pre></li>
          <li>Validate isolation: <code>ibping -L 12</code> (Limited → Full) succeeds, while <code>ibping -L 2</code> (Limited → Limited) is blocked by HCA PKey enforcement. Run <code>ibdiagnet</code> to confirm zero fabric errors.</li>
        </ol>
      `
    },
    {
      title: 'Exam Challenge 3 Walkthrough — Multi-Tenant QoS, SL2VL & Live SIGHUP Reload',
      html: `
        <p><b>Scenario:</b> Enable 4-VL QoS prioritizing FinCorp (VL0:100), BioGen (VL1:50), MediaCo (VL2:20), and Spare (VL3:10), reserving SL15→VL15 for SM management, and apply live without restarting OpenSM.</p>
        <ol>
          <li>Inspect current QoS settings: <pre>grep -E "^qos" /etc/opensm/opensm.conf</pre></li>
          <li>Edit <code>/etc/opensm/opensm.conf</code> (or use <code>vi</code> / <code>sed -i</code>) to set:
            <pre>qos TRUE
qos_max_vls 4
qos_policy_file /etc/opensm/qos-policy.conf
qos_sl2vl 0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,15
qos_vlarb_high 0:100,1:50,2:20,3:10</pre>
          </li>
          <li>Reload OpenSM live without interrupting the fabric: <pre>kill -HUP $(pgrep opensm)</pre></li>
          <li>Verify hardware tables via MAD queries: <pre>smpquery sl2vl 1
smpquery vlarb 1</pre></li>
          <li>Run competing RDMA Write bandwidth tests on SL0 vs. SL3: <pre>ib_write_bw -S 0 -p 18515 --run_infinitely --report_gbits 192.168.0.219
ib_write_bw -S 3 -p 18516 --run_infinitely --report_gbits 192.168.0.219</pre></li>
        </ol>
      `
    }
  ]
};
