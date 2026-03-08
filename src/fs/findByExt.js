import fs from "node:fs/promises";
import path from "node:path";
import utils from "node:util";

const findByExt = async () => {
  const options = {
    ext: { type: "string", default: "txt" },
  };
  const { values } = utils.parseArgs({ options });
  const folderPath = path.resolve("workspace");
  try {
    const files = await fs.readdir(folderPath, {
      recursive: true,
    });
    const filtered = files
      .filter(
        (file) =>
          path.extname(path.resolve("workspace", file)) === `.${values.ext}`,
      )
      .sort()
      .join("\n");
    if (filtered.length === 0) {
      console.log("No files found");
    } else {
      console.log(filtered);
    }
  } catch (err) {
    if ((err.code === "ENOENT")) {
      throw new Error("FS operation failed");
    } else {
      throw err;
    }
  }
};

await findByExt();
