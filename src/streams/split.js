import fs from "node:fs";
import utils from "node:util";

const split = async () => {
  const options = {
    lines: { type: "string" },
  };

  const { values } = utils.parseArgs({ options });

  const readStream = fs.createReadStream("source.txt");

  let linesToProcess = [];
  let filesCount = 0;
  readStream.on("data", (chunk) => {
    const chunkLines = chunk.toString().split("\n");
    linesToProcess.push(...chunkLines);
    while (linesToProcess.length >= values.lines) {
      const fileContent = linesToProcess.slice(0, values.lines);
      linesToProcess = linesToProcess.slice(values.lines);
      const writeStream = fs.createWriteStream(`chunk_${filesCount + 1}.txt`);
      filesCount++;
      writeStream.write(fileContent.join("\n"));
      writeStream.end();
    }
  });

  readStream.on("end", () => {
    if (linesToProcess.length > 0) {
      const writeStream = fs.createWriteStream(`chunk_${filesCount + 1}.txt`);
      writeStream.write(linesToProcess.join("\n"));
      writeStream.end();
    }
  });
};

await split();
