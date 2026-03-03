import fs from "node:fs/promises";
import path from "node:path";
import utils from "node:util";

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
      const filesNamesInput = values.files.split(",");
      filesToRecord = filesNamesInput.filter((fileName) =>
        files.includes(fileName),
      );
    } else {
      filesToRecord = files
        .filter(
          (file) =>
            path.extname(path.resolve("workspace/parts", file)) === `.txt`,
        )
        .sort((file1, file2) => path.basename(file1) < path.basename(file2));
    }
    for (let file of filesToRecord) {
      const data = await fs.readFile(path.resolve("workspace/parts", file));
      await fs.appendFile(path.resolve("workspace/merge.txt"), data);
    }
  } catch (err) {
    if ((err.code = "ENOENT")) {
      throw new Error("FS operation failed");
    } else {
      throw err;
    }
  }
};

await merge();
