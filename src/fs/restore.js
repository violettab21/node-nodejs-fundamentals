import fs from "node:fs/promises";
import path from "node:path";

const restore = async () => {
  try {
    const filePath = path.resolve(import.meta.dirname, "../../snapshot.json");
    const data = await fs.readFile(filePath, { encoding: "utf-8" });
    const snapshot = JSON.parse(data);
    const restoredPath = path.resolve(
      import.meta.dirname,
      "../../workspace_restored",
    );
    try {
      await fs.access(restoredPath);
      throw new Error("FS operation failed");
    } catch (err) {
      if (err.code !== "ENOENT") {
        throw err;
      }
    }

    await fs.mkdir(
      path.resolve(import.meta.dirname, "../../workspace_restored"),
      {
        recursive: true,
      },
    );
    for (let file of snapshot.entries) {
      const recreatedPath = path.resolve(
        import.meta.dirname,
        "../../workspace_restored",
        file.path,
      );
      if (file.type === "file") {
        const folderPath = path.dirname(recreatedPath);
        await fs.mkdir(folderPath, { recursive: true });
        await fs.writeFile(recreatedPath, Buffer.from(file.content, "base64"));
      } else {
        await fs.mkdir(recreatedPath, {
          recursive: true,
        });
      }
    }
  } catch (err) {
    if (err.code === "ENOENT") {
      throw new Error("FS operation failed");
    } else {
      throw err;
    }
  }
};

await restore();
