import readline from "node:readline";
import process from "node:process";

const interactive = () => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: ">",
  });

  rl.prompt();

  rl.on("line", (command) => {
    switch (command) {
      case "uptime": {
        console.log(`Uptime: ${process.uptime().toFixed(2)}s`);
        rl.prompt();
        break;
      }
      case "cwd": {
        console.log(process.cwd());
        rl.prompt();
        break;
      }
      case "date": {
        const date = new Date().toISOString();
        console.log(date);
        rl.prompt();
        break;
      }
      case "exit": {
        rl.close();
        break;
      }
      default: {
        console.log("Unknown command");
        rl.prompt();
      }
    }
  });

  rl.on("close", () => {
    console.log("Goodbye!");
    process.exit();
  });
};

interactive();
