import stream from "node:stream";

const lineNumberer = () => {
  let number = 0;
  const transformStream = new stream.Transform({
    transform(chunk, encoding, callback) {
      this.push(
        chunk
          .toString()
          .trim()
          .split(`\n`)
          .map((line) => `${++number} ${line}`)
          .join(`\n`) + "\n",
      );

      callback(null);
    },
  });

  stream.pipeline(process.stdin, transformStream, process.stdout, (err) => {
    console.log(err);
  });
};

lineNumberer();
