import fs from "node:fs/promises";
import path from "node:path";
import utils from "node:util";

//example of input with files node src/fs/merge.js --files file1.txt,file2.md
const merge = async () => {
  const options = {
    files: { type: "string" },
  };
  const { values } = utils.parseArgs({ options });

  const folderPath = path.resolve("workspace/parts");
  try {
    const files = await fs.readdir(folderPath, {
      recursive: true,
    });
    let filesToRecord;
    if (values.files) {
      filesToRecord = values.files.split(",");
    } else {
      filesToRecord = files
        .filter(
          (file) =>
            path.extname(path.resolve("workspace/parts", file)) === `.txt`,
        )
        .sort((file1, file2) => path.basename(file1) < path.basename(file2));
    }
    if (filesToRecord.length === 0) {
      throw new Error("FS operation failed");
    }
    for (let file of filesToRecord) {
      const data = await fs.readFile(path.resolve("workspace/parts", file));
      await fs.appendFile(path.resolve("workspace/merge.txt"), data);
    }
  } catch (err) {
    if (err.code === "ENOENT") {
      throw new Error("FS operation failed");
    } else {
      throw err;
    }
  }
};

await merge();
