/**
 * 1:1 faithful Float32 implementation of E P I G O N E's C NeuralNet
 * (Ia_Beginner/XOR/nn.c & Ia_Beginner/CIRCLE/neural_network.c)
 * Automatically upgrades to compiled C WebAssembly (/ia_engine.wasm) when present.
 */

export type EngineBackend = 'C/WASM' | 'C-PORT/F32';

interface WasmExports {
  nn_seed: (seed: number) => void;
  nn_create: (slot: number, hiddenSize: number) => void;
  nn_forward: (slot: number, x0: number, x1: number) => number;
  nn_train: (slot: number, x0: number, x1: number, target: number, lr: number) => number;
  nn_get_w1: (slot: number, inputIdx: number, j: number) => number;
  nn_get_w2: (slot: number, j: number) => number;
  nn_get_a1: (slot: number, j: number) => number;
}

let wasmExports: WasmExports | null = null;
let wasmInitPromise: Promise<EngineBackend> | null = null;

export function initWasmEngine(): Promise<EngineBackend> {
  if (!wasmInitPromise) {
    wasmInitPromise = (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}ia_engine.wasm`);
        if (!res.ok) return 'C-PORT/F32';
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('text/html')) return 'C-PORT/F32';
        const bytes = await res.arrayBuffer();
        const { instance } = await WebAssembly.instantiate(bytes, {});
        const exports = instance.exports as unknown as WasmExports;
        if (typeof exports.nn_create === 'function') {
          wasmExports = exports;
          wasmExports.nn_seed((Date.now() & 0xffffffff) >>> 0);
          return 'C/WASM';
        }
      } catch {
        // Fallback seamlessly to exact Float32 C-port
      }
      return 'C-PORT/F32';
    })();
  }
  return wasmInitPromise;
}

export function getEngineBackend(): EngineBackend {
  return wasmExports ? 'C/WASM' : 'C-PORT/F32';
}

function sigmoid(x: number): number {
  return Math.fround(1.0 / (1.0 + Math.exp(-x)));
}

export class NeuralNetEngine {
  readonly slot: number;
  hiddenSize: number;
  // Exact Float32 fallback state mirroring struct NeuralNet in nn.h / circle.h
  private w1: Float32Array;
  private b1: Float32Array;
  private w2: Float32Array;
  private b2: number;
  private a1: Float32Array;
  private a2: number;

  constructor(slot: number, hiddenSize = 16) {
    this.slot = slot;
    this.hiddenSize = hiddenSize;
    this.w1 = new Float32Array(2 * hiddenSize);
    this.b1 = new Float32Array(hiddenSize);
    this.w2 = new Float32Array(hiddenSize);
    this.b2 = 0;
    this.a1 = new Float32Array(hiddenSize);
    this.a2 = 0;
    this.reset(hiddenSize);
  }

  reset(hiddenSize = this.hiddenSize): void {
    this.hiddenSize = hiddenSize;
    if (wasmExports) {
      wasmExports.nn_seed(((Date.now() + Math.floor(Math.random() * 99999)) & 0xffffffff) >>> 0);
      wasmExports.nn_create(this.slot, hiddenSize);
      return;
    }

    this.w1 = new Float32Array(2 * hiddenSize);
    this.b1 = new Float32Array(hiddenSize);
    this.w2 = new Float32Array(hiddenSize);
    this.b2 = 0;
    this.a1 = new Float32Array(hiddenSize);
    this.a2 = 0;

    // Initialisation Xavier identique à Ia_Beginner/XOR/nn.c
    const limit1 = Math.fround(Math.sqrt(6.0 / (2 + hiddenSize)));
    const limit2 = Math.fround(Math.sqrt(6.0 / (hiddenSize + 1)));

    for (let j = 0; j < hiddenSize; j++) {
      this.w1[j] = Math.fround(-limit1 + Math.random() * (2 * limit1));
      this.w1[hiddenSize + j] = Math.fround(-limit1 + Math.random() * (2 * limit1));
      this.b1[j] = 0;
      this.w2[j] = Math.fround(-limit2 + Math.random() * (2 * limit2));
    }
    this.b2 = 0;
  }

  forward(x0: number, x1: number): number {
    if (wasmExports) {
      return wasmExports.nn_forward(this.slot, x0, x1);
    }

    const hSize = this.hiddenSize;
    let outSum = this.b2;

    for (let j = 0; j < hSize; j++) {
      const z1 = Math.fround(x0 * this.w1[j] + x1 * this.w1[hSize + j] + this.b1[j]);
      const h = sigmoid(z1);
      this.a1[j] = h;
      outSum = Math.fround(outSum + h * this.w2[j]);
    }
    this.a2 = sigmoid(outSum);
    return this.a2;
  }

  train(x0: number, x1: number, target: number, lr: number): number {
    if (wasmExports) {
      return wasmExports.nn_train(this.slot, x0, x1, target, lr);
    }

    const pred = this.forward(x0, x1);
    const err = Math.fround(pred - target);
    const loss = Math.fround(err * err);
    const d2 = Math.fround(err * pred * (1.0 - pred));
    const hSize = this.hiddenSize;

    for (let j = 0; j < hSize; j++) {
      const h = this.a1[j];
      const d1 = Math.fround(d2 * this.w2[j] * h * (1.0 - h));
      this.w2[j] = Math.fround(this.w2[j] - lr * h * d2);
      this.b1[j] = Math.fround(this.b1[j] - lr * d1);
      this.w1[j] = Math.fround(this.w1[j] - lr * x0 * d1);
      this.w1[hSize + j] = Math.fround(this.w1[hSize + j] - lr * x1 * d1);
    }
    this.b2 = Math.fround(this.b2 - lr * d2);
    return loss;
  }

  getTopologySnapshot(): { w1: [number, number][]; w2: number[]; a1: number[] } {
    const w1: [number, number][] = [];
    const w2: number[] = [];
    const a1: number[] = [];
    for (let j = 0; j < this.hiddenSize; j++) {
      if (wasmExports) {
        w1.push([wasmExports.nn_get_w1(this.slot, 0, j), wasmExports.nn_get_w1(this.slot, 1, j)]);
        w2.push(wasmExports.nn_get_w2(this.slot, j));
        a1.push(wasmExports.nn_get_a1(this.slot, j));
      } else {
        w1.push([this.w1[j], this.w1[this.hiddenSize + j]]);
        w2.push(this.w2[j]);
        a1.push(this.a1[j]);
      }
    }
    return { w1, w2, a1 };
  }
}

export interface CirclePoint {
  x: number;
  y: number;
  label: number;
}

/** Exact match of Ia_Beginner/CIRCLE/training.c */
export function generateCircleDataset(count: number, radius = 0.7): CirclePoint[] {
  const pts: CirclePoint[] = [];
  const r2 = radius * radius;
  for (let i = 0; i < count; i++) {
    const x = -1.0 + Math.random() * 2.0;
    const y = -1.0 + Math.random() * 2.0;
    const label = x * x + y * y < r2 ? 1.0 : 0.0;
    pts.push({ x, y, label });
  }
  return pts;
}
