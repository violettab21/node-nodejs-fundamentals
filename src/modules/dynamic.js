import process from "node:process";
const dynamic = async () => {
  const args = process.argv;
  try {
    const plugin = await import(
      new URL(`./plugins/${args[2]}.js`, import.meta.url)
    );
    console.log(plugin.run());
  } catch {
    console.log("Plugin not found");
    process.exit(1);
  }
};

await dynamic();
