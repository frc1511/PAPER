import { readFileSync } from "node:fs";

console.log("USD_ENV:", btoa(readFileSync("config/USD.cfg.json", "utf-8")));

console.log(
  "FIREBASE_ENV:",
  btoa(readFileSync("config/firebase.local.json", "utf-8")),
);

console.log(
  "PUBLIC_KEY:",
  btoa(readFileSync("config/PUBLIC_KEY.json", "utf-8")),
);

console.log(
  typeof JSON.parse(
    atob(btoa(readFileSync("config/PUBLIC_KEY.json", "utf-8"))),
  ),
);
