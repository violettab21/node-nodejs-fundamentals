import { Worker } from "node:worker_threads";
import path from "node:path";
import os from "node:os";
import fsPromise from "node:fs/promises";

const main = async () => {
  const data = await fsPromise.readFile(path.resolve("data.json"));
  const array = JSON.parse(data);
  const numberOfCPU = os.cpus().length;
  let arrayCopy = array.slice(0);
  console.log("length", arrayCopy.length);
  let arrays = [];
  let finalArray = [];
  let indices = new Array(numberOfCPU).fill(0);
  let workers = [];
  for (let i = 0; i < numberOfCPU; i++) {
    const chunkLength = Math.ceil(arrayCopy.length / (numberOfCPU - i));
    const chunk = arrayCopy.slice(0, chunkLength);

    arrayCopy = arrayCopy.slice(chunkLength);
    workers.push(
      new Promise((resolve) => {
        const worker = new Worker(
          path.resolve(import.meta.dirname, "worker.js"),
        );
        console.log(`Sent to worker ${i + 1} chunk ${chunk}`);
        worker.postMessage(chunk);
        worker.on("message", (value) => {
          worker.terminate();
          resolve(value);
        });
      }),
    );
  }
  arrays = await Promise.all(workers);
  console.log("Check order of collected chunks received from workers:", arrays);
  while (finalArray.length < array.length) {
    let minValue;
    let indexOfMin;
    for (let j = 0; j < numberOfCPU; j++) {
      if (!minValue && arrays[j][indices[j]]) {
        minValue = arrays[j][indices[j]];
      } else if (!minValue && !arrays[j][indices[j]]) {
        continue;
      }

      if (arrays[j][indices[j]] && arrays[j][indices[j]] <= minValue) {
        minValue = arrays[j][indices[j]];
        indexOfMin = j;
      }
    }
    finalArray.push(minValue);
    indices[indexOfMin] += 1;
  }
  console.log("Result: ", finalArray);
};

await main();
