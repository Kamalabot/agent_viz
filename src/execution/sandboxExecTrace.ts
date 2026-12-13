import type { ExecutionFlowTrace } from './execModels';

export const sandboxExecTraceFlow: ExecutionFlowTrace = {
  id: 'sandbox-vm-exec',
  title: 'Sandbox VM Execution Stack (Firecracker + ConPTY)',
  subtitle: 'Traces untrusted pytest execution through Jailer, /dev/kvm, virtio-vsock, and guest Linux kernel.',
  accent: '#34d399',
  linkedComponentId: 'firecracker-sandbox-vm',
  frames: [
    {
      depth: 0,
      fnName: 'sandboxBridge.execInVm("pytest -vv")',
      subsystem: 'L3 OS/Sandbox Bridge',
      durationMs: 3,
      purpose: 'Strips all host DPAPI/Keychain secrets from env before dispatching command.',
      inputArgs: '{ cmd: "pytest -vv", stripHostSecrets: true }',
      returnVal: 'VsockEnvelope(len=48)',
      accent: '#f59e0b'
    },
    {
      depth: 1,
      fnName: 'jailer.verifyPolicy(cgroupsV2, seccompBpf)',
      subsystem: 'L2 Host Jailer',
      durationMs: 1,
      purpose: 'Enforces CPU/RAM caps and verifies host VMM thread stays within seccomp filter.',
      inputArgs: 'memMax="512MiB", pidLimit=64',
      returnVal: 'JailedContext::OK',
      accent: '#fb7185'
    },
    {
      depth: 2,
      fnName: 'firecrackerVmm.virtioVsockSend()',
      subsystem: 'L5 Firecracker /dev/kvm',
      durationMs: 2,
      purpose: 'Forwards command across guest hypervisor boundary via virtio-vsock ring.',
      inputArgs: 'cid=3, port=5005',
      returnVal: 'GuestSocketReadable',
      accent: '#f59e0b'
    },
    {
      depth: 3,
      fnName: 'guestKernel.forkAndExecve("/bin/sh")',
      subsystem: 'L5 Guest Linux Kernel',
      durationMs: 890,
      purpose: 'Runs test suite against overlay2 writable upperdir completely isolated from host.',
      inputArgs: 'overlay2(lower=repo_ro, upper=tmp_rw)',
      returnVal: 'exitCode=0, stdout="48 passed"',
      accent: '#34d399'
    },
    {
      depth: 4,
      fnName: 'sqliteWal.appendAndEmitOtel()',
      subsystem: 'L7 Backend WAL + OTel',
      durationMs: 12,
      purpose: 'Commits execution artifact to .db-wal and emits execute_tool OTLP span.',
      inputArgs: 'span="execute_tool(bash)", status="OK"',
      returnVal: 'WalFrame(44) + OtlpQueued',
      accent: '#60a5fa'
    }
  ]
};
