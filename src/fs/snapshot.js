import fs from "node:fs/promises";
import path from "node:path";

const snapshot = async () => {
  const folderPath = path.resolve("workspace");
  try {
    const files = await fs.readdir(folderPath, {
      recursive: true,
    });
    const filesContent = await Promise.all(
      files.map(async (value) => {
        const fileDetails = await fs.stat(path.resolve("workspace", value));
        if (fileDetails.isFile()) {
          const content = await fs.readFile(path.resolve("workspace", value), {
            encoding: "base64",
          });
          return {
            path: value,
            type: "file",
            size: fileDetails.size,
            content: content,
          };
        }
        return {
          path: value,
          type: "directory",
        };
      }),
    );
    const dataToWrite = {
      rootPath: folderPath,
      entries: filesContent,
    };
    await fs.writeFile(
      path.resolve("snapshot.json"),
      JSON.stringify(dataToWrite),
    );
  } catch {
    throw new Error("FS operation failed");
  }
};

await snapshot();
