self.onmessage = async ({data: {format, bytes}}) => {
  try {
    importScripts("occt-import-js.js");
    const decoder = await occtimportjs();
    const input = new Uint8Array(bytes);
    const result = format === "iges" ? decoder.ReadIgesFile(input, null) : decoder.ReadStepFile(input, null);
    if (!result.success) {
      self.postMessage(null);
      return;
    }

    const buffers = [];
    for (const mesh of result.meshes) {
      const positions = mesh.attributes.position;
      positions.array = new Float32Array(positions.array);
      buffers.push(positions.array.buffer);
      const normals = mesh.attributes.normal;
      if (normals) {
        normals.array = new Float32Array(normals.array);
        buffers.push(normals.array.buffer);
      }
      mesh.index.array = new Uint32Array(mesh.index.array);
      buffers.push(mesh.index.array.buffer);
    }
    self.postMessage(result, buffers);
  } catch {
    self.postMessage(null);
  }
};
