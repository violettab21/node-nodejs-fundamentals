import utils from "node:util";
import stream from "node:stream";

const filter = () => {
  const options = {
    pattern: { type: "string" },
  };
  const { values } = utils.parseArgs({ options });
  const reg = new RegExp(values.pattern);
  const transformStream = new stream.Transform({
    transform(chunk, encoding, callback) {
      this.push(
        chunk
          .toString()
          .trim()
          .split(`\n`)
          .filter((line) => reg.test(line))
          .join(`\n`) + "\n",
      );

      callback(null);
    },
  });

  stream.pipeline(process.stdin, transformStream, process.stdout, (err) => {
    console.log(err);
  });
};

filter();
