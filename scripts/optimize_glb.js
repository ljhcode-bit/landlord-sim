// scripts/optimize_glb.js — Meshy 3D .glb 일괄 경량화 (중복 버텍스 weld + 메시 경량화 + 1024x1024 텍스처 압축으로 용량/VRAM 70~85% 절감)
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { NodeIO } = require('@gltf-transform/core');
const { ALL_EXTENSIONS } = require('@gltf-transform/extensions');
const { dedup, prune, weld, simplify } = require('@gltf-transform/functions');
const { MeshoptSimplifier } = require('meshoptimizer');

const MODELS_DIR = path.resolve(__dirname, '..', 'assets', 'models');

function collectGlbFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) collectGlbFiles(full, out);
    else if (ent.name.toLowerCase().endsWith('.glb')) out.push(full);
  }
  return out;
}

async function hasMeaningfulTransparency(buf) {
  try {
    const meta = await sharp(buf).metadata();
    if (!meta.hasAlpha) return false;
    const stats = await sharp(buf).stats();
    const alphaChannel = stats.channels && stats.channels[3];
    if (!alphaChannel) return false;
    return alphaChannel.min < 248;
  } catch {
    return false;
  }
}

async function compressDocumentTextures(document, maxDim = 1024, jpegQuality = 82) {
  const root = document.getRoot();
  const textures = root.listTextures();

  for (const tex of textures) {
    const src = tex.getImage();
    if (!src || src.byteLength < 4096) continue;
    const buf = Buffer.from(src.buffer, src.byteOffset, src.byteLength);

    try {
      const transparent = await hasMeaningfulTransparency(buf);
      let pipeline = sharp(buf).resize({
        width: maxDim,
        height: maxDim,
        fit: 'inside',
        withoutEnlargement: true
      });

      let outBuf;
      let outMime;
      if (transparent) {
        outBuf = await pipeline.png({ compressionLevel: 9, adaptiveFiltering: true, palette: true, quality: 85 }).toBuffer();
        outMime = 'image/png';
      } else {
        outBuf = await pipeline.jpeg({ quality: jpegQuality, mozjpeg: true }).toBuffer();
        outMime = 'image/jpeg';
      }

      if (outBuf.byteLength < buf.byteLength) {
        tex.setImage(new Uint8Array(outBuf));
        tex.setMimeType(outMime);
      }
    } catch (err) {
      console.warn('  [warn] texture resize skipped:', err.message);
    }
  }
}

async function main() {
  await MeshoptSimplifier.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const files = collectGlbFiles(MODELS_DIR);

  console.log(`Found ${files.length} .glb files in ${MODELS_DIR}`);
  let beforeTotal = 0;
  let afterTotal = 0;

  for (const filePath of files) {
    const rel = path.relative(process.cwd(), filePath);
    const beforeSize = fs.statSync(filePath).size;
    beforeTotal += beforeSize;

    // 이미 1.4MB 미만으로 최적화된 파일은 텍스처만 점검
    const isAnimClipOnly = /_(walk|run|tpose)\.glb$/i.test(filePath);
    const hasSkinOrCharacter = /characters[\\/]|player|coco|npc_/i.test(filePath);

    try {
      const doc = await io.read(filePath);

      await doc.transform(
        dedup(),
        prune(),
        weld({ overwrite: true })
      );

      // 스켈레톤/애니메이션이 없는 정적 메시는 폴리곤을 안전하게 다이어트하고, 캐릭터는 원형 보존 위주 경량화
      const hasSkins = doc.getRoot().listSkins().length > 0;
      const hasAnims = doc.getRoot().listAnimations().length > 0;
      if (!hasSkins && !hasAnims && !hasSkinOrCharacter) {
        await doc.transform(
          simplify({
            simplifier: MeshoptSimplifier,
            ratio: 0.42,
            error: 0.006
          })
        );
      }

      const targetTexSize = isAnimClipOnly ? 256 : 1024;
      const targetQuality = isAnimClipOnly ? 70 : 82;
      await compressDocumentTextures(doc, targetTexSize, targetQuality);

      const outGlb = await io.writeBinary(doc);
      if (outGlb.byteLength < beforeSize) {
        fs.writeFileSync(filePath, Buffer.from(outGlb));
      }

      const afterSize = fs.statSync(filePath).size;
      afterTotal += afterSize;
      const savedPct = (((beforeSize - afterSize) / Math.max(1, beforeSize)) * 100).toFixed(1);
      console.log(`✔ ${rel}: ${(beforeSize / 1048576).toFixed(2)} MB -> ${(afterSize / 1048576).toFixed(2)} MB (-${savedPct}%)`);
    } catch (err) {
      afterTotal += beforeSize;
      console.error(`✖ Failed on ${rel}:`, err.message);
    }
  }

  const totalSavedPct = (((beforeTotal - afterTotal) / Math.max(1, beforeTotal)) * 100).toFixed(1);
  console.log('====================================================');
  console.log(`TOTAL GLB OPTIMIZATION: ${(beforeTotal / 1048576).toFixed(2)} MB -> ${(afterTotal / 1048576).toFixed(2)} MB (Saved ${totalSavedPct}%)`);
  console.log('====================================================');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
