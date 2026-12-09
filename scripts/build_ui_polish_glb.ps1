# scripts/build_ui_polish_glb.ps1 — STEP 2 (v59): 3D UI 마감 보완용 고퀄리티 바이너리 glTF 2.0 (.glb) 6종 생성기
$ErrorActionPreference = 'Stop'

$outDir = Join-Path (Get-Location) 'assets\models\ui_polish'
if (-not (Test-Path $outDir)) {
  New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}

$csCode = @"
using System;
using System.IO;
using System.Text;
using System.Collections.Generic;

public class UiPolishGlbBuilder {
  struct Vec3 { public float X, Y, Z; public Vec3(float x, float y, float z) { X = x; Y = y; Z = z; } }

  class MeshPart {
    public List<float> Pos = new List<float>();
    public List<float> Norm = new List<float>();
    public List<uint> Idx = new List<uint>();
    public float[] Color;
    public float Roughness;
    public float Metallic;
    public float[] Emissive;

    public MeshPart(float r, float g, float b, float rough, float metal, float er = 0f, float eg = 0f, float eb = 0f) {
      Color = new float[] { r, g, b, 1f };
      Roughness = rough;
      Metallic = metal;
      Emissive = new float[] { er, eg, eb };
    }

    public void AddBox(float cx, float cy, float cz, float sx, float sy, float sz) {
      float hx = sx * 0.5f, hy = sy * 0.5f, hz = sz * 0.5f;
      Vec3[] n = {
        new Vec3(0,0,1), new Vec3(0,0,-1), new Vec3(1,0,0),
        new Vec3(-1,0,0), new Vec3(0,1,0), new Vec3(0,-1,0)
      };
      Vec3[][] f = {
        new Vec3[]{ new Vec3(-hx,-hy,hz), new Vec3(hx,-hy,hz), new Vec3(hx,hy,hz), new Vec3(-hx,hy,hz) },
        new Vec3[]{ new Vec3(hx,-hy,-hz), new Vec3(-hx,-hy,-hz), new Vec3(-hx,hy,-hz), new Vec3(hx,hy,-hz) },
        new Vec3[]{ new Vec3(hx,-hy,hz), new Vec3(hx,-hy,-hz), new Vec3(hx,hy,-hz), new Vec3(hx,hy,hz) },
        new Vec3[]{ new Vec3(-hx,-hy,-hz), new Vec3(-hx,-hy,hz), new Vec3(-hx,hy,hz), new Vec3(-hx,hy,-hz) },
        new Vec3[]{ new Vec3(-hx,hy,hz), new Vec3(hx,hy,hz), new Vec3(hx,hy,-hz), new Vec3(-hx,hy,-hz) },
        new Vec3[]{ new Vec3(-hx,-hy,-hz), new Vec3(hx,-hy,-hz), new Vec3(hx,-hy,hz), new Vec3(-hx,-hy,hz) }
      };
      for (int i = 0; i < 6; i++) {
        uint b = (uint)(Pos.Count / 3);
        for (int j = 0; j < 4; j++) {
          Pos.Add(cx + f[i][j].X); Pos.Add(cy + f[i][j].Y); Pos.Add(cz + f[i][j].Z);
          Norm.Add(n[i].X); Norm.Add(n[i].Y); Norm.Add(n[i].Z);
        }
        Idx.Add(b); Idx.Add(b+1); Idx.Add(b+2);
        Idx.Add(b); Idx.Add(b+2); Idx.Add(b+3);
      }
    }

    public void AddSphere(float cx, float cy, float cz, float rx, float ry, float rz, int segU = 18, int segV = 12) {
      uint baseIdx = (uint)(Pos.Count / 3);
      for (int v = 0; v <= segV; v++) {
        float phi = (float)Math.PI * v / segV;
        float sp = (float)Math.Sin(phi), cp = (float)Math.Cos(phi);
        for (int u = 0; u <= segU; u++) {
          float th = (float)(2.0 * Math.PI * u / segU);
          float st = (float)Math.Sin(th), ct = (float)Math.Cos(th);
          float nx = sp * ct, ny = cp, nz = sp * st;
          Pos.Add(cx + nx * rx); Pos.Add(cy + ny * ry); Pos.Add(cz + nz * rz);
          float len = (float)Math.Sqrt(nx*nx + ny*ny + nz*nz);
          if (len < 1e-5f) len = 1f;
          Norm.Add(nx/len); Norm.Add(ny/len); Norm.Add(nz/len);
        }
      }
      int ring = segU + 1;
      for (int v = 0; v < segV; v++) {
        for (int u = 0; u < segU; u++) {
          uint a = baseIdx + (uint)(v * ring + u);
          uint b = a + (uint)ring;
          Idx.Add(a); Idx.Add(b); Idx.Add(a + 1);
          Idx.Add(b); Idx.Add(b + 1); Idx.Add(a + 1);
        }
      }
    }

    public void AddCylinder(float cx, float cy, float cz, float rTop, float rBot, float h, int seg = 18) {
      uint baseIdx = (uint)(Pos.Count / 3);
      float hy = h * 0.5f;
      for (int i = 0; i <= seg; i++) {
        float th = (float)(2.0 * Math.PI * i / seg);
        float c = (float)Math.Cos(th), s = (float)Math.Sin(th);
        Pos.Add(cx + c * rBot); Pos.Add(cy - hy); Pos.Add(cz + s * rBot);
        Norm.Add(c); Norm.Add(0); Norm.Add(s);
        Pos.Add(cx + c * rTop); Pos.Add(cy + hy); Pos.Add(cz + s * rTop);
        Norm.Add(c); Norm.Add(0); Norm.Add(s);
      }
      for (int i = 0; i < seg; i++) {
        uint a = baseIdx + (uint)(i * 2);
        Idx.Add(a); Idx.Add(a + 1); Idx.Add(a + 2);
        Idx.Add(a + 1); Idx.Add(a + 3); Idx.Add(a + 2);
      }
      // top cap
      uint tc = (uint)(Pos.Count / 3);
      Pos.Add(cx); Pos.Add(cy + hy); Pos.Add(cz); Norm.Add(0); Norm.Add(1); Norm.Add(0);
      for (int i = 0; i <= seg; i++) {
        float th = (float)(2.0 * Math.PI * i / seg);
        Pos.Add(cx + (float)Math.Cos(th) * rTop); Pos.Add(cy + hy); Pos.Add(cz + (float)Math.Sin(th) * rTop);
        Norm.Add(0); Norm.Add(1); Norm.Add(0);
      }
      for (int i = 0; i < seg; i++) {
        Idx.Add(tc); Idx.Add(tc + 1 + (uint)i + 1); Idx.Add(tc + 1 + (uint)i);
      }
      // bottom cap
      uint bc = (uint)(Pos.Count / 3);
      Pos.Add(cx); Pos.Add(cy - hy); Pos.Add(cz); Norm.Add(0); Norm.Add(-1); Norm.Add(0);
      for (int i = 0; i <= seg; i++) {
        float th = (float)(2.0 * Math.PI * i / seg);
        Pos.Add(cx + (float)Math.Cos(th) * rBot); Pos.Add(cy - hy); Pos.Add(cz + (float)Math.Sin(th) * rBot);
        Norm.Add(0); Norm.Add(-1); Norm.Add(0);
      }
      for (int i = 0; i < seg; i++) {
        Idx.Add(bc); Idx.Add(bc + 1 + (uint)i); Idx.Add(bc + 1 + (uint)i + 1);
      }
    }

    public void AddTorus(float cx, float cy, float cz, float R, float r, int segU = 22, int segV = 10) {
      uint baseIdx = (uint)(Pos.Count / 3);
      for (int u = 0; u <= segU; u++) {
        float tu = (float)(2.0 * Math.PI * u / segU);
        float cu = (float)Math.Cos(tu), su = (float)Math.Sin(tu);
        for (int v = 0; v <= segV; v++) {
          float tv = (float)(2.0 * Math.PI * v / segV);
          float cv = (float)Math.Cos(tv), sv = (float)Math.Sin(tv);
          float x = (R + r * cv) * cu;
          float y = r * sv;
          float z = (R + r * cv) * su;
          Pos.Add(cx + x); Pos.Add(cy + y); Pos.Add(cz + z);
          Norm.Add(cv * cu); Norm.Add(sv); Norm.Add(cv * su);
        }
      }
      int ring = segV + 1;
      for (int u = 0; u < segU; u++) {
        for (int v = 0; v < segV; v++) {
          uint a = baseIdx + (uint)(u * ring + v);
          uint b = a + (uint)ring;
          Idx.Add(a); Idx.Add(b); Idx.Add(a + 1);
          Idx.Add(b); Idx.Add(b + 1); Idx.Add(a + 1);
        }
      }
    }
  }

  static void WriteGlb(string outPath, List<MeshPart> parts) {
    var bin = new MemoryStream();
    var bw = new BinaryWriter(bin);
    var bvList = new List<string>();
    var accList = new List<string>();
    var matList = new List<string>();
    var primList = new List<string>();

    for (int i = 0; i < parts.Count; i++) {
      var p = parts[i];
      // Positions
      while (bin.Position % 4 != 0) bw.Write((byte)0);
      long posOff = bin.Position;
      float minX = 1e9f, minY = 1e9f, minZ = 1e9f;
      float maxX = -1e9f, maxY = -1e9f, maxZ = -1e9f;
      for (int k = 0; k < p.Pos.Count; k += 3) {
        float x = p.Pos[k], y = p.Pos[k+1], z = p.Pos[k+2];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        bw.Write(x); bw.Write(y); bw.Write(z);
      }
      long posLen = bin.Position - posOff;
      int bvPos = bvList.Count;
      bvList.Add(string.Format("{{\"buffer\":0,\"byteOffset\":{0},\"byteLength\":{1},\"target\":34962}}", posOff, posLen));
      int accPos = accList.Count;
      accList.Add(string.Format(System.Globalization.CultureInfo.InvariantCulture,
        "{{\"bufferView\":{0},\"componentType\":5126,\"count\":{1},\"type\":\"VEC3\",\"min\":[{2:F4},{3:F4},{4:F4}],\"max\":[{5:F4},{6:F4},{7:F4}]}}",
        bvPos, p.Pos.Count / 3, minX, minY, minZ, maxX, maxY, maxZ));

      // Normals
      while (bin.Position % 4 != 0) bw.Write((byte)0);
      long normOff = bin.Position;
      for (int k = 0; k < p.Norm.Count; k++) bw.Write(p.Norm[k]);
      long normLen = bin.Position - normOff;
      int bvNorm = bvList.Count;
      bvList.Add(string.Format("{{\"buffer\":0,\"byteOffset\":{0},\"byteLength\":{1},\"target\":34962}}", normOff, normLen));
      int accNorm = accList.Count;
      accList.Add(string.Format("{{\"bufferView\":{0},\"componentType\":5126,\"count\":{1},\"type\":\"VEC3\"}}", bvNorm, p.Norm.Count / 3));

      // Indices
      while (bin.Position % 4 != 0) bw.Write((byte)0);
      long idxOff = bin.Position;
      for (int k = 0; k < p.Idx.Count; k++) bw.Write(p.Idx[k]);
      long idxLen = bin.Position - idxOff;
      int bvIdx = bvList.Count;
      bvList.Add(string.Format("{{\"buffer\":0,\"byteOffset\":{0},\"byteLength\":{1},\"target\":34963}}", idxOff, idxLen));
      int accIdx = accList.Count;
      accList.Add(string.Format("{{\"bufferView\":{0},\"componentType\":5125,\"count\":{1},\"type\":\"SCALAR\"}}", bvIdx, p.Idx.Count));

      var ic = System.Globalization.CultureInfo.InvariantCulture;
      string pbr = string.Format(ic,
        "\"baseColorFactor\":[{0},{1},{2},1],\"metallicFactor\":{3},\"roughnessFactor\":{4}",
        p.Color[0].ToString("F3", ic), p.Color[1].ToString("F3", ic), p.Color[2].ToString("F3", ic),
        p.Metallic.ToString("F3", ic), p.Roughness.ToString("F3", ic));
      string emi = string.Format(ic, "[{0},{1},{2}]",
        p.Emissive[0].ToString("F3", ic), p.Emissive[1].ToString("F3", ic), p.Emissive[2].ToString("F3", ic));
      matList.Add("{\"pbrMetallicRoughness\":{" + pbr + "},\"emissiveFactor\":" + emi + "}");

      primList.Add(string.Format("{{\"attributes\":{{\"POSITION\":{0},\"NORMAL\":{1}}},\"indices\":{2},\"material\":{3}}}", accPos, accNorm, accIdx, i));
    }

    while (bin.Position % 4 != 0) bw.Write((byte)0);
    byte[] binBytes = bin.ToArray();

    string json = string.Format(
      "{{\"asset\":{{\"version\":\"2.0\",\"generator\":\"AquariaUiPolishBuilder\"}},\"scene\":0,\"scenes\":[{{\"nodes\":[0]}}],\"nodes\":[{{\"mesh\":0}}],\"meshes\":[{{\"primitives\":[{0}]}}],\"materials\":[{1}],\"accessors\":[{2}],\"bufferViews\":[{3}],\"buffers\":[{{\"byteLength\":{4}}}]}}",
      string.Join(",", primList), string.Join(",", matList), string.Join(",", accList), string.Join(",", bvList), binBytes.Length
    );
    byte[] jsonBytes = Encoding.UTF8.GetBytes(json);
    int jsonPad = (4 - (jsonBytes.Length % 4)) % 4;
    byte[] jsonPadded = new byte[jsonBytes.Length + jsonPad];
    Array.Copy(jsonBytes, jsonPadded, jsonBytes.Length);
    for (int i = 0; i < jsonPad; i++) jsonPadded[jsonBytes.Length + i] = 0x20;

    uint totalLen = (uint)(12 + 8 + jsonPadded.Length + 8 + binBytes.Length);
    using (var fs = new FileStream(outPath, FileMode.Create, FileAccess.Write))
    using (var w = new BinaryWriter(fs)) {
      w.Write(Encoding.ASCII.GetBytes("glTF"));
      w.Write((uint)2);
      w.Write(totalLen);
      w.Write((uint)jsonPadded.Length);
      w.Write((uint)0x4E4F534A); // JSON
      w.Write(jsonPadded);
      w.Write((uint)binBytes.Length);
      w.Write((uint)0x004E4942); // BIN
      w.Write(binBytes);
    }
  }

  public static void BuildAll(string outDir) {
    // 1. ui_starfish_ink_stamp.glb — 3D 불가사리 인주 도장
    {
      var parts = new List<MeshPart>();
      var wood = new MeshPart(0.55f, 0.28f, 0.14f, 0.35f, 0.10f);
      wood.AddCylinder(0, 0.48f, 0, 0.22f, 0.16f, 0.56f);
      wood.AddSphere(0, 0.78f, 0, 0.28f, 0.24f, 0.28f);
      parts.Add(wood);
      var coralPad = new MeshPart(0.95f, 0.25f, 0.32f, 0.28f, 0.08f, 0.25f, 0.05f, 0.08f);
      coralPad.AddCylinder(0, 0.12f, 0, 0.56f, 0.60f, 0.22f);
      for (int i = 0; i < 5; i++) {
        float a = (float)(2.0 * Math.PI * i / 5.0);
        coralPad.AddSphere((float)Math.Cos(a)*0.34f, 0.24f, (float)Math.Sin(a)*0.34f, 0.18f, 0.10f, 0.18f);
      }
      parts.Add(coralPad);
      var goldRing = new MeshPart(1.0f, 0.82f, 0.25f, 0.20f, 0.85f, 0.22f, 0.16f, 0.02f);
      goldRing.AddTorus(0, 0.23f, 0, 0.54f, 0.06f);
      parts.Add(goldRing);
      WriteGlb(Path.Combine(outDir, "ui_starfish_ink_stamp.glb"), parts);
    }

    // 2. ui_golden_ma_stamp.glb — 3D 황금 M&A 승인 스탬프
    {
      var parts = new List<MeshPart>();
      var gold = new MeshPart(1.0f, 0.80f, 0.18f, 0.18f, 0.90f, 0.28f, 0.20f, 0.03f);
      gold.AddCylinder(0, 0.16f, 0, 0.62f, 0.66f, 0.24f);
      gold.AddTorus(0, 0.28f, 0, 0.60f, 0.07f);
      gold.AddCylinder(0, 0.56f, 0, 0.18f, 0.26f, 0.52f);
      gold.AddSphere(0, 0.90f, 0, 0.26f, 0.22f, 0.26f);
      parts.Add(gold);
      var ruby = new MeshPart(0.92f, 0.14f, 0.24f, 0.15f, 0.30f, 0.32f, 0.04f, 0.06f);
      ruby.AddSphere(0, 1.06f, 0, 0.16f, 0.16f, 0.16f);
      ruby.AddBox(0, 0.04f, 0, 0.72f, 0.08f, 0.72f);
      parts.Add(ruby);
      WriteGlb(Path.Combine(outDir, "ui_golden_ma_stamp.glb"), parts);
    }

    // 3. ui_pearl_anvil_hammer.glb — +10강 진주 모루 & 스타 세공 망치
    {
      var parts = new List<MeshPart>();
      var anvil = new MeshPart(0.26f, 0.32f, 0.48f, 0.26f, 0.82f, 0.06f, 0.12f, 0.22f);
      anvil.AddBox(0, 0.14f, 0, 0.86f, 0.24f, 0.52f);
      anvil.AddBox(0, 0.36f, 0, 0.56f, 0.22f, 0.38f);
      anvil.AddBox(0.08f, 0.54f, 0, 1.02f, 0.20f, 0.46f);
      parts.Add(anvil);
      var pearl = new MeshPart(0.96f, 0.94f, 1.0f, 0.12f, 0.35f, 0.25f, 0.35f, 0.45f);
      pearl.AddSphere(-0.46f, 0.55f, 0, 0.22f, 0.14f, 0.18f);
      parts.Add(pearl);
      var hammerGold = new MeshPart(1.0f, 0.84f, 0.28f, 0.16f, 0.92f, 0.35f, 0.24f, 0.04f);
      hammerGold.AddCylinder(0.24f, 0.92f, 0.08f, 0.18f, 0.18f, 0.46f);
      hammerGold.AddTorus(0.24f, 0.92f, 0.08f, 0.20f, 0.05f);
      parts.Add(hammerGold);
      var handle = new MeshPart(0.62f, 0.34f, 0.16f, 0.45f, 0.05f);
      handle.AddBox(-0.14f, 0.82f, 0.08f, 0.62f, 0.09f, 0.09f);
      parts.Add(handle);
      WriteGlb(Path.Combine(outDir, "ui_pearl_anvil_hammer.glb"), parts);
    }

    // 4. ui_trident_vortex_emblem.glb — 3D 황금 삼지창 해류 소용돌이 엠블럼
    {
      var parts = new List<MeshPart>();
      var vortex = new MeshPart(0.0f, 0.94f, 0.84f, 0.14f, 0.25f, 0.0f, 0.55f, 0.52f);
      vortex.AddTorus(0, 0.24f, 0, 0.56f, 0.09f);
      vortex.AddTorus(0, 0.52f, 0, 0.44f, 0.08f);
      vortex.AddTorus(0, 0.78f, 0, 0.30f, 0.06f);
      parts.Add(vortex);
      var trident = new MeshPart(1.0f, 0.82f, 0.22f, 0.16f, 0.92f, 0.32f, 0.24f, 0.04f);
      trident.AddCylinder(0, 0.54f, 0, 0.07f, 0.07f, 1.05f);
      trident.AddBox(0, 0.78f, 0, 0.54f, 0.09f, 0.09f);
      trident.AddCylinder(0, 0.98f, 0, 0.02f, 0.08f, 0.36f);
      trident.AddCylinder(-0.24f, 0.94f, 0, 0.02f, 0.07f, 0.30f);
      trident.AddCylinder(0.24f, 0.94f, 0, 0.02f, 0.07f, 0.30f);
      parts.Add(trident);
      WriteGlb(Path.Combine(outDir, "ui_trident_vortex_emblem.glb"), parts);
    }

    // 5. ui_golden_shell_trophy.glb — 3D 황금 조개 트로피
    {
      var parts = new List<MeshPart>();
      var baseWood = new MeshPart(0.45f, 0.24f, 0.12f, 0.38f, 0.15f);
      baseWood.AddCylinder(0, 0.14f, 0, 0.44f, 0.52f, 0.26f);
      parts.Add(baseWood);
      var gold = new MeshPart(1.0f, 0.82f, 0.20f, 0.16f, 0.92f, 0.30f, 0.22f, 0.03f);
      gold.AddCylinder(0, 0.38f, 0, 0.14f, 0.22f, 0.28f);
      gold.AddSphere(0, 0.76f, 0, 0.48f, 0.42f, 0.24f);
      gold.AddTorus(0, 0.74f, 0, 0.50f, 0.06f);
      parts.Add(gold);
      var pearl = new MeshPart(1.0f, 0.96f, 0.98f, 0.10f, 0.20f, 0.35f, 0.32f, 0.40f);
      pearl.AddSphere(0, 0.78f, 0.20f, 0.18f, 0.18f, 0.18f);
      parts.Add(pearl);
      WriteGlb(Path.Combine(outDir, "ui_golden_shell_trophy.glb"), parts);
    }

    // 6. ui_saga_chapter_crest.glb — 3D 스토리 챕터 배지 문장
    {
      var parts = new List<MeshPart>();
      var shield = new MeshPart(0.08f, 0.52f, 0.78f, 0.22f, 0.45f, 0.04f, 0.22f, 0.38f);
      shield.AddCylinder(0, 0.52f, 0, 0.52f, 0.44f, 0.18f);
      parts.Add(shield);
      var rim = new MeshPart(1.0f, 0.82f, 0.24f, 0.16f, 0.90f, 0.28f, 0.20f, 0.04f);
      rim.AddTorus(0, 0.52f, 0, 0.52f, 0.07f);
      rim.AddSphere(0, 0.96f, 0, 0.18f, 0.14f, 0.14f);
      parts.Add(rim);
      var gem = new MeshPart(0.0f, 0.94f, 0.82f, 0.12f, 0.20f, 0.05f, 0.52f, 0.48f);
      gem.AddSphere(0, 0.52f, 0.14f, 0.20f, 0.24f, 0.14f);
      parts.Add(gem);
      WriteGlb(Path.Combine(outDir, "ui_saga_chapter_crest.glb"), parts);
    }
  }
}
"@

Add-Type -TypeDefinition $csCode -Language CSharp
[UiPolishGlbBuilder]::BuildAll($outDir)

Get-ChildItem $outDir -Filter '*.glb' | Select-Object Name, Length | Format-Table -AutoSize
