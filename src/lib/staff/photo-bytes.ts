// Keep the baseline JPEG pixel data emitted by canvas and drop optional application
// and comment segments (including EXIF, ICC and XMP). Do not serve inputs as HTML.
export function cleanJpeg(buffer: ArrayBuffer): ArrayBuffer | null {
  const b = new Uint8Array(buffer);
  if (b.length < 32 || b[0]!==255 || b[1]!==216 || b.at(-2)!==255 || b.at(-1)!==217) return null;
  const output=new Uint8Array(b.length);
  output.set(b.subarray(0,2));
  let i=2, written=2, frame=false;
  while (i+4<b.length-2) {
    const start=i;
    if (b[i++]!==255) return null;
    const mark=b[i++];
    const size=(b[i]<<8)|b[i+1];
    if(size<2 || i+size>b.length-2) return null;
    if(mark===0xc0) {
      if(size<8 || frame) return null;
      const h=(b[i+3]<<8)|b[i+4], w=(b[i+5]<<8)|b[i+6];
      if(h<1||w<1||h>1400||w>1400) return null;
      frame=true;
    } else if(mark===0xda) {
      if(!frame) return null;
      for(let j=i+size;j<b.length-2;j++){
        if(b[j]!==255) continue;
        const tag=b[++j];
        if(tag!==0 && !(tag>=0xd0&&tag<=0xd7)) return null;
      }
      output.set(b.subarray(start),written);
      return output.buffer.slice(0,written+b.length-start);
    } else if((mark>=0xe0 && mark<=0xef) || mark===0xfe) {
      i+=size;
      continue;
    } else if(![0xc4,0xdb,0xdd].includes(mark)) return null;
    i+=size;
    output.set(b.subarray(start,i),written);
    written+=i-start;
  }
  return null;
}
