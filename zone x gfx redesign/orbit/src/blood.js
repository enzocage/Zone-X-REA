// The checked-in module is compiled from engine/*.blood and the pinned
// Bloodshot sources. A fresh instance owns its scratch storage and route table.
export class Blood {
  constructor(module, patrols = []) {
    this.api = new WebAssembly.Instance(module).exports;
    this.api.__wasm_call_ctors?.();
    this.count = patrols.length * 4;
    if (this.count) {
      this.routes = this.reserve(this.count);
      new Int32Array(this.api.memory.buffer, this.routes, this.count).set(patrols.flat());
    }
  }

  reserve(words) {
    const ptr = this.api.blood_alloc(words * 4, 16) >>> 0;
    if (!ptr) throw Error("WebAssembly-Speicher erschöpft.");
    return ptr;
  }

  // This method is shared by the solver, click-to-move and manual inputs.
  traverse(state, to, floor, mechanism) {
    const busy = this.count && this.api.orbit_traffic(
      this.routes, this.count, state.phase, state.pos, to,
    );
    return this.api.orbit_transit(state.deck, floor, mechanism, state.power, busy);
  }

  curve(kind, fraction) {
    return this.api.orbit_curve(kind, fraction);
  }

  ink(normals, colors, lacquer) {
    const n = colors.length;
    if (!(this.capacity >= n)) {
      if (this.bank) this.api.blood_free(this.bank, this.capacity * 8);
      this.capacity = Math.max(n, 65536);
      this.bank = this.reserve(this.capacity * 2);
    }
    const memory = new Float32Array(this.api.memory.buffer, this.bank, n * 2);
    memory.set(normals);
    memory.set(colors, n);
    if (!this.api.orbit_ink(this.bank, n, this.bank + n*4, n, lacquer))
      throw Error("Farb- und Normalenpuffer stimmen nicht überein.");
    colors.set(memory.subarray(n));
  }

  mesh(kind, a = 0, b = 0, c = 0, d = 0, detail = 1) {
    const capacity = 65536;
    this.ptr ??= this.reserve(capacity);
    const n = this.api.orbit_mesh(kind, a, b, c, d, detail, this.ptr, capacity);
    if (!n) throw Error("Ungültiges Bloodshot-Modell " + kind);
    // Allocation may have grown memory. Do not retain views into Wasm.
    const data = new Float32Array(this.api.memory.buffer, this.ptr, n);
    const start = 2 + data[0] * 8;
    if (start + data[1] !== n) throw Error("Beschädigter Geometriepuffer.");
    return { vertices: data.slice(2, start), indices: new Uint16Array(data.subarray(start)) };
  }
}
