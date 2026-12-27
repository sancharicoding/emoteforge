declare module 'upng-js' {
  const UPNG: {
    encode(
      imgs: ArrayBuffer[],
      w: number,
      h: number,
      cnum: number,
      dels?: number[]
    ): ArrayBuffer
    decode(buff: ArrayBuffer): {
      width: number
      height: number
      depth: number
      ctype: number
      frames: Array<{ delay: number }>
      data: Uint8Array
    }
    toRGBA8(out: unknown): ArrayBuffer[]
  }
  export default UPNG
}
