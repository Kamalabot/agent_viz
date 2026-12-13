import type { ExternalSystemModel } from './systemModels';

export const llmCloudClusterModel: ExternalSystemModel = {
  id: 'llm-cloud',
  title: 'LLM Inference Cloud & GPU Cluster',
  subtitle: 'How an HTTPS prompt traverses edge routers, RadixAttention prefix trees, disaggregated GPUs, and HBM VRAM.',
  ossReference: 'vLLM (PagedAttention) & SGLang (RadixAttention) Serving Stack',
  accent: '#c084fc',
  tiers: [
    {
      level: 5,
      name: 'Edge TLS Gateway & Rate Limiter',
      role: 'Terminates TLS 1.3, validates Bearer token, enforces TPM/RPM token buckets.',
      ingressProtocol: 'HTTPS POST /v1/messages',
      processorMechanic: 'Token-bucket quota & streaming SSE keepalive upgrade',
      egressOutput: 'Validated Prompt Frame',
      accent: '#38bdf8'
    },
    {
      level: 4,
      name: 'RadixAttention Prefix Cache Router',
      role: 'Matches leading prompt tokens against an in-memory Radix Tree to find warm KV replicas.',
      ingressProtocol: 'Tokenized Prefix Hash',
      processorMechanic: 'Longest-prefix tree walk + LRU eviction across GPU workers',
      egressOutput: 'Worker Affinity + Cache Hit Mask',
      accent: '#34d399',
      linkedComponentId: 'paged-radix-kv-cache'
    },
    {
      level: 3,
      name: 'Disaggregated Prefill GPU Workers',
      role: 'Processes uncached suffix tokens in parallel via Compute-Bound Tensor Core GEMMs.',
      ingressProtocol: 'Uncached Tail Token IDs',
      processorMechanic: 'Multi-Head Attention Q·K·V prefill -> computes KV state',
      egressOutput: 'RDMA KV Transfer (InfiniBand / NVLink)',
      accent: '#818cf8',
      linkedComponentId: 'prefill-decode-disagg'
    },
    {
      level: 2,
      name: 'Decode GPUs + Logits & Softmax Engine',
      role: 'Generates tokens autoregressively, projects logits, applies temperature/top-p, emits SSE.',
      ingressProtocol: 'RDMA KV Blocks + Last Hidden State',
      processorMechanic: 'Memory-bandwidth-bound decode loop + vocabulary Softmax sampling',
      egressOutput: 'SSE delta + stop_reason=tool_use',
      accent: '#c084fc',
      linkedComponentId: 'bpe-tokenizer'
    },
    {
      level: 1,
      name: 'Physical GPU HBM3e VRAM & Tensor Cores',
      role: 'Stores FP8/BF16 weights and non-contiguous PagedAttention 16-token KV cache pages.',
      ingressProtocol: 'Block Table Virtual -> Physical Page ID',
      processorMechanic: 'SRAM <-> HBM3e streaming reads (<4% fragmentation)',
      egressOutput: 'Raw Tensor Activations',
      accent: '#facc15'
    }
  ]
};
