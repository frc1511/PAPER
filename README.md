# PAPER - Parts and Production Electronic Resource

![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)![Biome](https://img.shields.io/badge/biome-%2360A5FA.svg?style=for-the-badge&logo=biome&logoColor=white)![Firebase](https://img.shields.io/badge/firebase-%23DD2C00.svg?style=for-the-badge&logo=firebase&logoColor=white)![GitHub](https://img.shields.io/badge/github-%23121011.svg?style=for-the-badge&logo=github&logoColor=white)

> [!IMPORTANT]  
> This project is still in heavy development. Expect major changes frequently and no documentation.

## Currently in **ALPHA**

| Date        | Goal                                                            |
| ----------- | --------------------------------------------------------------- |
| Jul 14 2026 | Proof of Concept                                                |
| Nov 24 2026 | Alpha (Minimal Viable Product)                                  |
| Jan 5 2027  | Beta (Core Functionality Needed for 1511 Done)                  |
| Mar 1 2027  | Full releace (Bugs, Tests, CD/CI, Settings, Adaptability, etc.) |
| May 1 2027  | Documentation complete                                          |

### Setup

```zsh
npm i
npm run generate-keys
# This generated the USD signing keys
cp USD.cfg.default.ts USD.cfg.ts
cp config.default.ts config.local.ts
python3 -m venv ./admin
source ./admin/bin/activate
pip install -r ./admin/requirements.txt
# Now copy and paste './config.local.ts' (firebase app config) && './admin/credential.enc' (firebase admin credentials)
python3 ./admin/encrypter2000.py
# Save the key in a safe spot, you'll use it to login to the admin python script
npm run dev
```

Everywhere it refers to the ts config files, you just put them in the config folder now. And they end with json. `USD.cfg.json` and `firebase.local.json`

### Firebase failed-precondition

For the subteam feeds, an index needs to be created for the query so that it can be optimized / other database queries. A error will appear when an index is needed (which it will), it provides a link to create this index which you should follow and create. It will use minimal extra resources (maybe 10 extra reads a day when used regularly).

### Commits

Commits should follow the style provided by [Conventional Commits](https://gist.github.com/qoomon/5dfcdf8eec66a051ecd85625518cfd13). Currently, only commits from `SGOTI2` will be considered as long as the project remains in Alpha / Beta while the overall project structure / layout is being created.

### AI Disclosure

AI is/was used in the making of this project but did not generate any significant majority. No AI generated code is/was commited without a human reading every character and understanding its implications. Where AI was used, a disclosure is added in the relevent sections for its purpose and what was affected by its usage. This is the expectation for all future commits.

### Deployment

Cloudflare is used for deploying code. You can run it using `cf`, check the documentation as it applies to you. The cloudflare.config.ts assumes that a paper project exists under your cloudflare account (you'll have to create one). `cf deploy` will deploy the changes after you login: `cf auth login`. If its your first time you'll create your project in the CLI, make sure to register a workers subdomain and call it something like `paper1511`. You'll also need to add the subdomain to the authorized domains in authentication inside of firebase
