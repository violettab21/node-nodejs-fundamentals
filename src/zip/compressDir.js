import fsPromise from "node:fs/promises";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const compressDir = async () => {
  const folderPath = path.resolve("workspace/toCompress");
  const newFolderPath = path.resolve("workspace/compressed");
  let files = [];
  try {
    files = await fsPromise.readdir(folderPath, {
      recursive: true,
    });
  } catch (err) {
    if ((err.code = "ENOENT")) {
      throw new Error("FS operation failed");
    } else {
      throw err;
    }
  }

  await fsPromise.mkdir(newFolderPath, {
    recursive: true,
  });
  const compressed = zlib.createBrotliCompress();
  const ws = fs.createWriteStream("workspace/compressed/archive.br");
  compressed.pipe(ws);

  for (let file of files) {
    const fileDetails = await fsPromise.stat(path.resolve(folderPath, file));
    if (fileDetails.isFile()) {
      const filePath = file;
      const fileName = path.basename(path.resolve(folderPath, file));
      const rs = fs.createReadStream(path.resolve(folderPath, file));
      let fileContent = "";
      await new Promise((resolve) => {
        rs.on("data", (chunk) => {
          fileContent += chunk;
        });
        rs.on("end", () => {
          compressed.write(
            JSON.stringify({
              path: filePath,
              fileName: fileName,
              content: fileContent,
            }) + "|",
          );
          console.log(
            "Compressed part",
            JSON.stringify({
              path: filePath,
              fileName: fileName,
              content: fileContent,
            }) + "|",
          );
          resolve();
        });
      });
    }
  }
  compressed.end();
};

await compressDir();
