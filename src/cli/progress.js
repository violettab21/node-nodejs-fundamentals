import utils from "node:util";

const progress = () => {
  const options = {
    duration: { type: "string", default: "5000" },
    interval: { type: "string", default: "100" },
    length: { type: "string", default: "30" },
    color: { type: "string", default: "#ffffff" },
  };
  const resetColor = "\x1b[0m";
  const { values } = utils.parseArgs({ options });

  const transformColorToAnsi = (string) => {
    const red = parseInt(string.slice(1, 3), 16);
    const green = parseInt(string.slice(3, 5), 16);
    const blue = parseInt(string.slice(5), 16);

    if (
      !string.startsWith("#") ||
      string.length !== 7 ||
      isNaN(red) ||
      isNaN(green) ||
      isNaN(blue)
    ) {
      return `\x1b[37m`;
    }

    return `\x1b[38;2;${red};${green};${blue}m`;
  };
  const color = transformColorToAnsi(values.color);

  const getProgressBar = (currentProgress, length) => {
    const progressLength = Math.floor((currentProgress * length) / 100);
    const bar = `[${color}${"█".repeat(progressLength)}${resetColor}${" ".repeat(length - progressLength)}]`;

    return bar;
  };

  let progress = 0;

  const progressStep = (values.interval * 100) / values.duration;

  const interval = setInterval(() => {
    progress += progressStep;
    if (Math.round(progress) >= 100) {
      clearInterval(interval);

      process.stdout.write(`\r${getProgressBar(100, values.length)} ${100}%\n`);
      process.stdout.write("Done!\n");
    } else {
      process.stdout.write(
        `\r${getProgressBar(Math.round(progress), values.length)} ${Math.round(progress)}%`,
      );
    }
  }, +values.interval);
};

progress();
