// Convert the physical polyface meshes in the SPACE GASS ASCII DXF exports.
import { createReadStream } from "node:fs";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const output = "public/models/spacegass";
await mkdir(output, { recursive: true });

async function convert(file) {
  const vertices = [], groups = new Map(), lookup = new Map();
  const min = [Infinity, Infinity, Infinity], max = min.map(() => -Infinity);
  let local = [], indices, entity = "", data = {}, inEntities = false;
  let unit, section = "", pairs = 0, code, carry = "";
  function finish() {
    if (entity === "SECTION") inEntities = data[2] === "ENTITIES";
    if (entity === "ENDSEC") inEntities = false;
    if (!inEntities) return;
    if (entity === "POLYLINE") {
      indices = null;
      if (!(Number(data[70]) & 64)) return;
      local = [];
      const layer = data[8];
      if (!groups.has(layer)) groups.set(layer, []);
      indices = groups.get(layer);
    } else if (entity === "SEQEND") {
      indices = null;
    } else if (entity === "VERTEX" && indices) {
      if (data[71] !== undefined) {
        const face = [71, 72, 73, 74].map(k => Math.abs(Number(data[k] || 0))).filter(Boolean)
          .map(i => local[i - 1]);
        if (face.includes(undefined)) throw Error("Invalid polyface index in " + file);
        for (let i = 2; i < face.length; i++) {
          const tri = [face[0], face[i - 1], face[i]];
          if (new Set(tri).size === 3) indices.push(...tri);
        }
      } else {
        // DXF millimetres, Z up -> glTF metres, Y up.
        const point = [Number(data[10]), Number(data[30]), -Number(data[20])].map(n => Math.fround(n / 1000));
        if (!point.every(Number.isFinite)) throw Error("Invalid vertex in " + file);
        const key = point.join(",");
        if (!lookup.has(key)) {
          lookup.set(key, vertices.length / 3);
          vertices.push(...point);
          point.forEach((v, i) => { min[i] = Math.min(min[i], v); max[i] = Math.max(max[i], v); });
        }
        local.push(lookup.get(key));
      }
    }
  }
  for await (const chunk of createReadStream(path.join("DXF", file), { encoding: "latin1", highWaterMark: 1 << 20 })) {
    const lines = (carry + chunk).split("\n");
    carry = lines.pop();
    for (const line of lines) {
      if (pairs++ % 2 === 0) { code = Number(line); continue; }
      const value = line.trim();
      if (code === 9) section = value;
      if (section === "$INSUNITS" && code === 70) { unit = Number(value); section = ""; }
      if (code === 0) { finish(); entity = value; data = {}; }
      else if (entity === "SECTION" || inEntities) data[code] = value;
    }
  }
  finish();
  if (!vertices.length || unit !== 4) throw Error("Unexpected geometry or DXF units: " + file);
  const chunks = [], bufferViews = [], accessors = [], materials = [], primitives = [];
  let bytes = 0;
  function accessor(array, componentType, type, target, bounds = {}) {
    const buf = Buffer.from(array.buffer);
    bufferViews.push({ buffer: 0, byteOffset: bytes, byteLength: buf.length, target });
    const padding = (4 - buf.length % 4) % 4;
    chunks.push(buf, Buffer.alloc(padding)); bytes += buf.length + padding;
    accessors.push({ bufferView: bufferViews.length - 1, componentType, type, count: array.length / (type === "VEC3" ? 3 : 1), ...bounds });
    return accessors.length - 1;
  }
  const POSITION = accessor(Float32Array.from(vertices), 5126, "VEC3", 34962, { min, max });
  for (const [layer, faces] of groups) {
    if (!faces.length) continue;
    const wide = vertices.length / 3 > 65535;
    const id = accessor(wide ? Uint32Array.from(faces) : Uint16Array.from(faces), wide ? 5125 : 5123, "SCALAR", 34963);
    const color = /plate/i.test(layer) ? [0.54, 0.65, 0.72, 1] : [0.35, 0.53, 0.69, 1];
    materials.push({ doubleSided: true, pbrMetallicRoughness: { baseColorFactor: color, metallicFactor: 0.12, roughnessFactor: 0.7 } });
    primitives.push({ attributes: { POSITION }, indices: id, material: materials.length - 1 });
  }
  if (!primitives.length) throw Error("No faces in " + file);
  const doc = { asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives }], materials, accessors, bufferViews, buffers: [{ byteLength: bytes }] };
  const json = Buffer.from(JSON.stringify(doc));
  const jsonSize = Math.ceil(json.length / 4) * 4;
  const glb = Buffer.concat([Buffer.alloc(20), json, Buffer.alloc(jsonSize-json.length, 32), Buffer.alloc(8), ...chunks]);
  glb.write("glTF"); glb.writeUInt32LE(2, 4); glb.writeUInt32LE(glb.length, 8);
  glb.writeUInt32LE(jsonSize, 12); glb.write("JSON", 16); glb.writeUInt32LE(bytes, 20+jsonSize); glb.write("BIN\0", 24+jsonSize);
  const slug = path.parse(file).name.toLowerCase().replace(/&/g, "and").replace(/plateform/g, "platform").replaceAll(" ", "-");
  await writeFile(path.join(output, slug + ".glb"), glb);
  console.log(file, glb.length, "bytes;", [...groups].map(([l,f]) => l + "=" + f.length/3).join(", "));
}
for (const file of (await readdir("DXF")).filter(f => /\.dxf$/i.test(f))) await convert(file);
