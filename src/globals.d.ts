// Global type overrides for Office.js
declare namespace Office {
  interface Context {
    platform: PlatformType;
    host: HostType;
  }
}

// CSS modules declaration (if needed)
declare module '*.module.css' {
  const classes: { [key: string]: string };
  export default classes;
}

// Allow importing assets
declare module '*.png' {
  const src: string;
  export default src;
}
declare module '*.svg' {
  const src: string;
  export default src;
}
