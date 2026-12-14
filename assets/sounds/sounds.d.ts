/** Metro bundles a sound file as an asset id, which expo-audio accepts as a source. */
declare module '*.mp3' {
  const asset: number;
  export default asset;
}
