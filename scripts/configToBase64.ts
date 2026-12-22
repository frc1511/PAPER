import { readFileSync } from "node:fs";

console.log(
  "USD_ENV:",
  btoa(JSON.stringify(readFileSync("config/USD.cfg.json", "utf-8"))),
);

console.log(
  "FIREBASE_ENV:",
  btoa(JSON.stringify(readFileSync("config/firebase.local.json", "utf-8"))),
);

console.log(
  "PUBLIC_KEY:",
  btoa(JSON.stringify(readFileSync("config/PUBLIC_KEY.json", "utf-8"))),
);
