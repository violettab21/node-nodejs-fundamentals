import { parentPort } from "worker_threads";

const sortArray = (arr) => {
  const arrNew = [...arr];
  return arrNew.sort((a, b) => a - b);
};

parentPort.on("message", (data) => {
  parentPort.postMessage(sortArray(data));
});
