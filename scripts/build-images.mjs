// Optimises the source photos (already published on the current site) into public/img.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
const S = 'assets/source', O = 'public/img';
await mkdir(O, { recursive: true });
const players = ['franck-kessie.png','kouame-autonne.png','jonathan-ngock-italeng.png','tian-varmaz-plava.png','lenny-sylla.webp','bradley-tshiteya.webp','kone-samba.png','mamadou-kone.png'];
for (const f of players) {
  const id = f.replace(/\.\w+$/, '');
  await sharp(`${S}/players/${f}`).flatten({ background: '#0b0b0d' }).resize(560, 560).webp({ quality: 76 }).toFile(`${O}/${id}.webp`);
}
// Note: assets/source/blog/* and assets/source/team/* are not used: their file names do not say for certain who is pictured.
// Logo mark: the largest published source is 270px; upscale + threshold to a clean white-on-transparent mask.
const src = sharp(`${S}/brand/favicon-512.png`).flatten({ background: '#fff' }).greyscale();
const meta = await src.metadata();
const up = await src.resize(meta.width * 6, null, { kernel: 'lanczos3' }).blur(3).threshold(128).negate().toBuffer();
const alpha = await sharp(up).extractChannel(0).toBuffer();
const { width, height } = await sharp(up).metadata();
await sharp({ create: { width, height, channels: 3, background: '#ffffff' } }).joinChannel(alpha).png().toFile(`${O}/logo-full.png`);
console.log('images ok', width, height);
// Crop the AG mark only (the wordmark is typeset live so it stays sharp).
await sharp(`${O}/logo-full.png`).extract({ left: 335, top: 335, width: 985, height: 631 }).resize(720).png({ compressionLevel: 9, palette: true }).toFile(`${O}/logo-mark.png`);
import { unlink } from 'node:fs/promises';
await unlink(`${O}/logo-full.png`);
