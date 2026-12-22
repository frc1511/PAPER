declare module "virtual:config" {
  const config: {
    firebase: {
      apiKey: string;
      authDomain: string;
      projectId: string;
      storageBucket: string;
      messagingSenderId: string;
      appId: string;
      enableNetworking: boolean;
    };
    PUBLIC_KEY: {
      key: string;
    };
    USD: {
      subteamMapping: {
        [k: number]: string;
      };
      subteamPrefixes: string[]; // Up to 15 allowed
      subteamPrefixMapping: string[]; // Mapping of the prexies above to the name of a subteam for a coordinator, index === index of prefix
      subteamPrefixSubordinates: number[][]; // Mapping of the prefix indicies to the generic subteam mapping that they fall under
      machines: number[];
      machineMapping: {
        [machineId: number]: string;
      };
      SINNCT: {
        // Student Identification Number Name Conversion Table
        [SID: number]: string; // Student Identification Number
      };
    };
  };

  export default config;
}
