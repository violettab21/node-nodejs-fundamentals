const { createHash } = await import("node:crypto");
import fsPromises from "node:fs/promises";
import path from "node:path";
//files to hash should be located in hash/files
const verify = async () => {
  try {
    const fileData = await fsPromises.readFile("checksums.json", "utf-8");
    const object = JSON.parse(fileData);
    const resultObject = {};
    for (let file in object) {
      const fileContent = await fsPromises.readFile(
        path.resolve(import.meta.dirname, "files", file),
        "utf-8",
      );

      await new Promise((resolve) => {
        const hash = createHash("sha256");
        hash.write(fileContent);
        hash.on("readable", () => {
          const data = hash.read();

          if (data && data.toString("hex") === object[file]) {
            console.log(data.toString("hex"));
            resultObject[file] = "OK";
          } else if (data && data.toString("hex") != object[file]) {
            console.log(data.toString("hex"));
            resultObject[file] = "FAIL";
          }
          resolve();
        });

        hash.end();
      });
    }

    console.log("Result", resultObject);
  } catch (err) {
    if (err.code === "ENOENT") {
      throw new Error("FS operation failed");
    } else {
      throw err;
    }
  }
};

await verify();
