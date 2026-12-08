/** Metro bundles a sound file as an asset id, which expo-audio accepts as a source. */
declare module '*.ogg' {
  const asset: number;
  export default asset;
}
