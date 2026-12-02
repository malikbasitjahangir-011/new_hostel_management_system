import readline from "node:readline";

export async function promptText(message) {
  const interfaceInstance = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  const value = await new Promise((resolve) => interfaceInstance.question(message, resolve));
  interfaceInstance.close();
  return value.trim();
}

export function promptSecret(message) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== "function") {
      reject(new Error("Run this command in an interactive terminal to enter the password securely"));
      return;
    }

    let value = "";
    const wasRaw = input.isRaw;
    const finish = (error) => {
      input.removeListener("data", onData);
      input.setRawMode(wasRaw);
      input.pause();
      process.stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (chunk) => {
      for (const character of String(chunk)) {
        if (character === "\u0003") {
          finish(new Error("Password prompt cancelled"));
          return;
        }
        if (character === "\r" || character === "\n") {
          finish();
          return;
        }
        if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
        } else {
          value += character;
        }
      }
    };

    process.stdout.write(message);
    input.setRawMode(true);
    input.setEncoding("utf8");
    input.resume();
    input.on("data", onData);
  });
}
