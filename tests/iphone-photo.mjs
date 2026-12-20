import assert from "node:assert/strict";
import sharp from "sharp";
import {cleanJpeg} from "../src/lib/staff/photo-bytes.ts";

const photo=await sharp({create:{width:480,height:310,channels:3,background:"#405b41"}}).jpeg().toBuffer();
const tag=Buffer.from("Exif\0\0test-private-tag");
const block=Buffer.alloc(4);
block[0]=255; block[1]=225; block.writeUInt16BE(tag.length+2,2);
const tagged=Buffer.concat([photo.subarray(0,2),block,tag,photo.subarray(2)]);
const plain=cleanJpeg(Uint8Array.from(photo).buffer);
const cleaned=cleanJpeg(Uint8Array.from(tagged).buffer);
assert.ok(plain && cleaned);
assert.deepEqual(Buffer.from(cleaned),Buffer.from(plain));
assert.ok(!Buffer.from(cleaned).includes(tag));
assert.equal((await sharp(Buffer.from(cleaned)).metadata()).width,480);
assert.equal(cleanJpeg(Uint8Array.from(photo.subarray(0,-2)).buffer),null);
assert.equal(cleanJpeg(Uint8Array.from(Buffer.from("not an image")).buffer),null);
console.log("Safari JPEG input decodes, photo metadata is removed, malformed inputs are rejected.");
