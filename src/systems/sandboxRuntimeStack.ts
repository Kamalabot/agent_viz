import type { ExternalSystemModel } from './systemModels';

export const sandboxRuntimeStackModel: ExternalSystemModel = {
  id: 'sandbox-vm',
  title: 'Sandbox MicroVM & Container Isolation Stack',
  subtitle: 'Defense-in-depth stack executing untrusted agent shell commands without risking host secrets or filesystem.',
  ossReference: 'Firecracker VMM (AWS) + Docker overlay2 + Jailer (cgroups v2 / seccomp-bpf)',
  accent: '#34d399',
  tiers: [
    {
      level: 5,
      name: 'Guest Agent Workload (pytest / bash / git)',
      role: 'Executes untrusted commands, installs dependencies, and runs tests inside an isolated rootfs.',
      ingressProtocol: 'virtio-vsock Command Payload',
      processorMechanic: 'Subprocess fork/exec + ANSI stdout emission',
      egressOutput: 'Exit Code + stdout/stderr',
      accent: '#34d399'
    },
    {
      level: 4,
      name: 'Ephemeral Guest Linux Kernel',
      role: 'Separate kernel instance; any privilege escalation stops dead inside this guest boundary.',
      ingressProtocol: 'Guest Syscalls',
      processorMechanic: 'Guest VFS + virtio-blk + virtio-net',
      egressOutput: 'VMExit / VirtIO Frame',
      accent: '#2dd4bf'
    },
    {
      level: 3,
      name: 'Firecracker VMM (~125ms Boot, Minimal Devices)',
      role: 'Stripped Rust hypervisor exposing only virtio-blk, virtio-vsock, virtio-net, and serial.',
      ingressProtocol: 'REST Control API / Socket',
      processorMechanic: 'API thread + VMM thread + 1 vCPU thread/core',
      egressOutput: 'KVM ioctl Execution',
      accent: '#f59e0b',
      linkedComponentId: 'firecracker-sandbox-vm'
    },
    {
      level: 2,
      name: 'Host Jailer: Namespaces + cgroups v2 + seccomp-bpf',
      role: 'Locks down the VMM process itself on the host so no unauthorized host syscall succeeds.',
      ingressProtocol: 'CLONE_NEWPID / NET / NS + BPF Filter',
      processorMechanic: 'CPU/RAM caps (cgroups v2) + syscall allowlist kill-switch',
      egressOutput: 'Jailed Host Process Execution',
      accent: '#fb7185'
    },
    {
      level: 1,
      name: 'Docker overlay2 Copy-on-Write Storage + /dev/kvm',
      role: 'Stacks read-only base image layers under a disposable writable upperdir.',
      ingressProtocol: 'Unpacked RootFS Block Image',
      processorMechanic: 'Copy-on-Write page faults + snapshot teardown on exit',
      egressOutput: 'Clean Git Diff Artifact',
      accent: '#60a5fa',
      linkedComponentId: 'git-worktree-isolation'
    }
  ]
};
