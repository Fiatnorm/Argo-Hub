/**
 * Balanced random allocation algorithms:
 * 1. Preferred IP -> Raw Nodes allocation (M >= N and M < N rules, naming, ordering)
 * 2. Custom SNI / Host domain pool (balanced Fisher-Yates shuffle)
 */

/**
 * In-place Fisher-Yates shuffle returning a new shuffled array.
 * `rng` defaults to `Math.random` and can be injected for deterministic tests.
 */
export function fisherYatesShuffle(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Select `count` unique indices uniformly at random from `[0, total - 1]`.
 */
export function sampleUniqueIndices(total, count, rng = Math.random) {
  if (count <= 0 || total <= 0) return new Set();
  if (count >= total) {
    return new Set(Array.from({ length: total }, (_, i) => i));
  }
  const indices = Array.from({ length: total }, (_, i) => i);
  const shuffled = fisherYatesShuffle(indices, rng);
  return new Set(shuffled.slice(0, count));
}

/**
 * Format 1-based sequence index as zero-padded two digits (01, 02, ..., 09, 10, ..., 100).
 */
export function formatSequence(seq) {
  return String(seq).padStart(2, '0');
}

/**
 * Allocate preferred IPs to raw nodes according to specification 3.1:
 *
 * Let M = preferredIPs.length, N = rawNodes.length.
 * Preferred IPs are shuffled uniformly via Fisher-Yates before assignment so
 * protocols/nodes receive a randomized even share instead of sequential slices.
 * - M >= N:
 *   1. Each node gets floor(M / N) preferred IPs.
 *   2. Remaining M % N preferred IPs are assigned to M % N distinct randomly chosen nodes.
 *   3. Each generated node is named `${originalName}-${pad2(seq)}` starting from `01`.
 * - M < N:
 *   1. Randomly pick M distinct nodes; each gets 1 shuffled preferred IP and is named `${originalName}-01`.
 *   2. Remaining N - M nodes keep their ORIGINAL address/port AND ORIGINAL name (no suffix).
 * - Output ordering:
 *   Ordered by original node index (0..N-1), with each node's variants strictly ascending -01, -02, -03...
 *
 * Returns array of plan entries:
 * `{ node, target: { host, uriHost, port } | null, remark: string, usedPreferred: boolean }`
 */
export function allocatePreferredIPs(rawNodes, preferredIPs, rng = Math.random) {
  const N = rawNodes.length;
  const M = preferredIPs.length;

  if (N === 0) return [];

  if (M === 0) {
    return rawNodes.map((node) => ({
      node,
      target: null,
      remark: node.remark,
      usedPreferred: false,
    }));
  }

  const shuffledIPs = fisherYatesShuffle(preferredIPs, rng);
  const plan = [];

  if (M >= N) {
    const base = Math.floor(M / N);
    const rem = M % N;
    const bonusSet = sampleUniqueIndices(N, rem, rng);

    let ipCursor = 0;
    for (let i = 0; i < N; i++) {
      const node = rawNodes[i];
      const count = base + (bonusSet.has(i) ? 1 : 0);
      for (let seq = 1; seq <= count; seq++) {
        plan.push({
          node,
          target: shuffledIPs[ipCursor++],
          remark: `${node.remark}-${formatSequence(seq)}`,
          usedPreferred: true,
        });
      }
    }
  } else {
    // M < N
    const selectedSet = sampleUniqueIndices(N, M, rng);
    let ipCursor = 0;
    for (let i = 0; i < N; i++) {
      const node = rawNodes[i];
      if (selectedSet.has(i)) {
        plan.push({
          node,
          target: shuffledIPs[ipCursor++],
          remark: `${node.remark}-01`,
          usedPreferred: true,
        });
      } else {
        plan.push({
          node,
          target: null,
          remark: node.remark,
          usedPreferred: false,
        });
      }
    }
  }

  return plan;
}

/**
 * Build a balanced, randomly shuffled domain assignment pool of length K from D domains:
 * - Each domain appears `floor(K / D)` times
 * - Remaining `K % D` slots are drawn randomly without replacement from the D domains
 * - The resulting length-K array is shuffled via Fisher-Yates
 *
 * Guarantees: max(count) - min(count) <= 1 for any two domains.
 */
export function buildBalancedDomainPool(domains, totalNodes, rng = Math.random) {
  const D = domains.length;
  const K = totalNodes;
  if (D === 0 || K <= 0) return [];

  const base = Math.floor(K / D);
  const rem = K % D;
  const pool = [];

  for (let i = 0; i < D; i++) {
    for (let c = 0; c < base; c++) {
      pool.push(domains[i]);
    }
  }

  if (rem > 0) {
    const extraIndices = sampleUniqueIndices(D, rem, rng);
    for (const idx of extraIndices) {
      pool.push(domains[idx]);
    }
  }

  return fisherYatesShuffle(pool, rng);
}
