import type { ExternalSystemModel } from './systemModels';

export const osKernelHardwareModel: ExternalSystemModel = {
  id: 'os-hardware',
  title: 'Host Operating System & Bare-Metal Hardware',
  subtitle: 'From User-Space Agent Processes down through ConPTY, DPAPI Keychain, Kernel VFS, Hypervisor, and CPU/RAM/NVMe.',
  ossReference: 'Windows ConPTY / DPAPI & Linux POSIX / KVM / NVMe Stack',
  accent: '#f59e0b',
  tiers: [
    {
      level: 5,
      name: 'User-Space Agent & IDE Processes',
      role: 'Runs Extension Host, Harness Loop, and local MCP subprocesses in isolated address spaces.',
      ingressProtocol: 'Function / Tool Dispatch',
      processorMechanic: 'JSON serialization & async event loops',
      egressOutput: 'Win32 / POSIX Syscalls',
      accent: '#a78bfa'
    },
    {
      level: 4,
      name: 'OS Terminal & Credential APIs (ConPTY / DPAPI)',
      role: 'Translates console I/O via conhost VT100 pipes and decrypts user-bound vault secrets.',
      ingressProtocol: 'CreatePseudoConsole / CryptUnprotectData',
      processorMechanic: 'hInput/hOutput pipes + user-context memory key hydration',
      egressOutput: 'VT100 Stream + RAM Bearer Key',
      accent: '#f59e0b',
      linkedComponentId: 'conpty-architecture'
    },
    {
      level: 3,
      name: 'OS Kernel: VFS, Pipes, FS Watchers & TCP Stack',
      role: 'Manages Named Pipes, ReadDirectoryChangesW/inotify rings, and TLS sockets.',
      ingressProtocol: 'IRP / Syscall Trap (ring 3 -> ring 0)',
      processorMechanic: 'Page cache dirty-page tracking & non-blocking epoll/IOCP',
      egressOutput: 'DMA Block Requests / NIC Frames',
      accent: '#38bdf8',
      linkedComponentId: 'os-ipc-fs-watcher'
    },
    {
      level: 2,
      name: 'Hypervisor & Hardware Virtualization (KVM / Hyper-V)',
      role: 'Enforces hardware EPT page tables and IOMMU boundaries for container MicroVMs.',
      ingressProtocol: 'ioctl(/dev/kvm) / vCPU VMExit',
      processorMechanic: 'VT-x / AMD-V ring isolation',
      egressOutput: 'Physical Memory & VirtIO Ring',
      accent: '#34d399',
      linkedComponentId: 'keychain-dpapi-vault'
    },
    {
      level: 1,
      name: 'Bare Metal: CPU L1-L3, System RAM, NVMe, NIC',
      role: 'Executes instructions, stores process heap & -shm mmap pages, persists SQLite WAL & Git objects.',
      ingressProtocol: 'PCIe / DDR5 / NVMe Queue',
      processorMechanic: 'Hardware DMA & flash page flush (fsync)',
      egressOutput: 'Durable Bits & Network Packets',
      accent: '#60a5fa'
    }
  ]
};
