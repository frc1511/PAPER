// This plugin makes it so that the config files use the json config first, and then will try to use the values inside of "
// It will use env when it is CI/CD and will idealy use the json files when it is local

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadEnv, type Plugin } from "vite";

const sources = {
  firebase: {
    file: "config/firebase.local.json",
    env: "FIREBASE_ENV",
  },
  PUBLIC_KEY: {
    file: "config/PUBLIC_KEY.json",
    env: "PUBLIC_KEY",
  },
  USD: {
    file: "config/USD.cfg.json",
    env: "USD_ENV",
  },
};

const moduleId = "virtual:config";
// The \0 prefix stops other plugins from treating this as a real file
const resolvedId = `\0${moduleId}`;

export default function configPlugin(): Plugin {
  let root: string;
  let env: Record<string, string>;

  return {
    name: "app-config",
    configResolved(config) {
      root = config.root;
      // An empty prefix loads variables without VITE_ too. Only those listed in `sources` get bundled
      env = loadEnv(config.mode, config.envDir || root, "");
    },
    resolveId(id) {
      if (id === moduleId) return resolvedId;
    },
    load(id) {
      if (id !== resolvedId) return;

      const entries = Object.entries(sources).map(([name, source]) => {
        const path = resolve(root, source.file);

        if (existsSync(path)) {
          this.addWatchFile(path);
          return [name, JSON.parse(readFileSync(path, "utf-8"))];
        }

        if (!env[source.env]) {
          this.error(
            `No env key: ${source.env} that has data which was searched for because the local JSON config did not exist`,
          );
        }

        return [name, JSON.parse(atob(env[source.env]))];
      });

      return `export default ${JSON.stringify(Object.fromEntries(entries))};`;
    },
  };
}
