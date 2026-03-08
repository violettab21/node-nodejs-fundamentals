import fsPromise from "node:fs/promises";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const decompressDir = async () => {
  const compressedPath = path.resolve("workspace/compressed/archive.br");
  const decompressedPath = path.resolve("workspace/decompressed");

  try {
    await fsPromise.access(compressedPath);
  } catch (err) {
    if ((err.code = "ENOENT")) {
      throw new Error("FS operation failed");
    } else {
      throw err;
    }
  }

  const rs = fs.createReadStream(path.resolve(compressedPath));
  const decompressed = zlib.createBrotliDecompress();
  rs.pipe(decompressed);
  let decompressionRes = "";
  await new Promise((resolve) => {
    decompressed.on("data", (chunk) => {
      decompressionRes += chunk;
    });

    decompressed.on("end", () => {
      resolve();
    });
  });
  console.log("Decompressed data:", decompressionRes);
  const parts = decompressionRes
    .toString()
    .trim()
    .split("|")
    .filter((el) => el.length > 0)
    .map((el) => JSON.parse(el.trim()));

  await fsPromise.mkdir(decompressedPath, {
    recursive: true,
  });
  console.log("Transformed decompressed data:", parts);
  for (let file of parts) {
    const folderPath = path.dirname(path.resolve(decompressedPath, file.path));
    await fsPromise.mkdir(folderPath, { recursive: true });
    const ws = fs.createWriteStream(path.resolve(decompressedPath, file.path));
    ws.write(file.content);
    ws.end();
    await new Promise((resolve) => {
      ws.on("finish", resolve);
    });
  }
};

await decompressDir();
