# scripts/build_story_saga_glb.ps1
# Generates 8 high-detail multi-material PBR Binary glTF 2.0 (.glb) models in assets/models/story_saga/
# (npc_shark_tycoon_kang, npc_shark_apron_kang, npc_beluga_queen_bella, npc_octopus_don_octo,
#  npc_lobster_count_leblanc, prop_shark_repo_sub, prop_chained_legacy_vault, prop_atlantis_seal_monolith)

$ErrorActionPreference = 'Stop'
$outDir = Join-Path (Split-Path $PSScriptRoot -Parent) "assets\models\story_saga"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$csSource = @"
using System;
using System.IO;
using System.Text;
using System.Collections.Generic;
using System.Globalization;

public class GlbSagaBuilder {
    public class MatDef {
        public string Name;
        public float R, G, B, A;
        public float Rough;
        public float Metal;
        public float Er, Eg, Eb;
        public bool IsBlend;
    }

    public class PrimPart {
        public int MatIdx;
        public List<float> Pos = new List<float>();
        public List<float> Norm = new List<float>();
        public List<uint> Idx = new List<uint>();
    }

    private List<MatDef> mats = new List<MatDef>();
    private Dictionary<int, PrimPart> prims = new Dictionary<int, PrimPart>();

    private static float SrgbToLin(float c) {
        return c <= 0.04045f ? c / 12.92f : (float)Math.Pow((c + 0.055f) / 1.055f, 2.4);
    }

    public int AddMat(string hex, float rough = 0.28f, float metal = 0.08f, string emiHex = null, float emiStr = 0f, float alpha = 1f) {
        string h = hex.TrimStart('#');
        float sr = Convert.ToInt32(h.Substring(0, 2), 16) / 255f;
        float sg = Convert.ToInt32(h.Substring(2, 2), 16) / 255f;
        float sb = Convert.ToInt32(h.Substring(4, 2), 16) / 255f;
        float er = 0, eg = 0, eb = 0;
        if (!string.IsNullOrEmpty(emiHex)) {
            string eh = emiHex.TrimStart('#');
            er = SrgbToLin(Convert.ToInt32(eh.Substring(0, 2), 16) / 255f) * emiStr;
            eg = SrgbToLin(Convert.ToInt32(eh.Substring(2, 2), 16) / 255f) * emiStr;
            eb = SrgbToLin(Convert.ToInt32(eh.Substring(4, 2), 16) / 255f) * emiStr;
        }
        int id = mats.Count;
        mats.Add(new MatDef {
            Name = "mat_" + id,
            R = SrgbToLin(sr), G = SrgbToLin(sg), B = SrgbToLin(sb), A = alpha,
            Rough = rough, Metal = metal,
            Er = er, Eg = eg, Eb = eb,
            IsBlend = alpha < 0.995f
        });
        prims[id] = new PrimPart { MatIdx = id };
        return id;
    }

    private static void RotateXYZ(ref float x, ref float y, ref float z, float rx, float ry, float rz) {
        if (rx != 0f) {
            float c = (float)Math.Cos(rx), s = (float)Math.Sin(rx);
            float ny = y * c - z * s, nz = y * s + z * c;
            y = ny; z = nz;
        }
        if (ry != 0f) {
            float c = (float)Math.Cos(ry), s = (float)Math.Sin(ry);
            float nx = x * c + z * s, nz = -x * s + z * c;
            x = nx; z = nz;
        }
        if (rz != 0f) {
            float c = (float)Math.Cos(rz), s = (float)Math.Sin(rz);
            float nx = x * c - y * s, ny = x * s + y * c;
            x = nx; y = ny;
        }
    }

    private static void Normalize(ref float x, ref float y, ref float z) {
        float l = (float)Math.Sqrt(x * x + y * y + z * z);
        if (l > 1e-6f) { x /= l; y /= l; z /= l; } else { x = 0; y = 1; z = 0; }
    }

    public void AddEllipsoid(int mat, float cx, float cy, float cz, float rx, float ry, float rz, float rotX = 0, float rotY = 0, float rotZ = 0, int segU = 22, int segV = 14) {
        var p = prims[mat];
        uint baseIdx = (uint)(p.Pos.Count / 3);
        for (int iv = 0; iv <= segV; iv++) {
            float v = (float)iv / segV;
            float phi = (v - 0.5f) * (float)Math.PI;
            float cp = (float)Math.Cos(phi), sp = (float)Math.Sin(phi);
            for (int iu = 0; iu <= segU; iu++) {
                float u = (float)iu / segU;
                float th = u * (float)Math.PI * 2f;
                float ct = (float)Math.Cos(th), st = (float)Math.Sin(th);
                float lx = rx * cp * ct, ly = ry * sp, lz = rz * cp * st;
                float nx = cp * ct / Math.Max(0.001f, rx);
                float ny = sp / Math.Max(0.001f, ry);
                float nz = cp * st / Math.Max(0.001f, rz);
                Normalize(ref nx, ref ny, ref nz);
                RotateXYZ(ref lx, ref ly, ref lz, rotX, rotY, rotZ);
                RotateXYZ(ref nx, ref ny, ref nz, rotX, rotY, rotZ);
                p.Pos.Add(cx + lx); p.Pos.Add(cy + ly); p.Pos.Add(cz + lz);
                p.Norm.Add(nx); p.Norm.Add(ny); p.Norm.Add(nz);
            }
        }
        int stride = segU + 1;
        for (int iv = 0; iv < segV; iv++) {
            for (int iu = 0; iu < segU; iu++) {
                uint a = baseIdx + (uint)(iv * stride + iu);
                uint b = a + 1;
                uint c = a + (uint)stride;
                uint d = c + 1;
                p.Idx.Add(a); p.Idx.Add(b); p.Idx.Add(c);
                p.Idx.Add(b); p.Idx.Add(d); p.Idx.Add(c);
            }
        }
    }

    public void AddBox(int mat, float cx, float cy, float cz, float sx, float sy, float sz, float rotX = 0, float rotY = 0, float rotZ = 0) {
        var p = prims[mat];
        float hx = sx * 0.5f, hy = sy * 0.5f, hz = sz * 0.5f;
        float[][] faces = new float[][] {
            new float[] { 0,0,1,  -hx,-hy,hz,  hx,-hy,hz,  hx,hy,hz,  -hx,hy,hz },
            new float[] { 0,0,-1,  hx,-hy,-hz, -hx,-hy,-hz, -hx,hy,-hz, hx,hy,-hz },
            new float[] { 1,0,0,   hx,-hy,hz,  hx,-hy,-hz, hx,hy,-hz,  hx,hy,hz },
            new float[] { -1,0,0, -hx,-hy,-hz, -hx,-hy,hz, -hx,hy,hz, -hx,hy,-hz },
            new float[] { 0,1,0,  -hx,hy,hz,   hx,hy,hz,   hx,hy,-hz, -hx,hy,-hz },
            new float[] { 0,-1,0, -hx,-hy,-hz, hx,-hy,-hz, hx,-hy,hz, -hx,-hy,hz }
        };
        foreach (var f in faces) {
            uint baseIdx = (uint)(p.Pos.Count / 3);
            float nx = f[0], ny = f[1], nz = f[2];
            RotateXYZ(ref nx, ref ny, ref nz, rotX, rotY, rotZ);
            for (int k = 0; k < 4; k++) {
                float vx = f[3 + k * 3], vy = f[4 + k * 3], vz = f[5 + k * 3];
                RotateXYZ(ref vx, ref vy, ref vz, rotX, rotY, rotZ);
                p.Pos.Add(cx + vx); p.Pos.Add(cy + vy); p.Pos.Add(cz + vz);
                p.Norm.Add(nx); p.Norm.Add(ny); p.Norm.Add(nz);
            }
            p.Idx.Add(baseIdx); p.Idx.Add(baseIdx + 1); p.Idx.Add(baseIdx + 2);
            p.Idx.Add(baseIdx); p.Idx.Add(baseIdx + 2); p.Idx.Add(baseIdx + 3);
        }
    }

    public void AddCylinder(int mat, float cx, float cy, float cz, float rBot, float rTop, float h, float rotX = 0, float rotY = 0, float rotZ = 0, int seg = 20) {
        var p = prims[mat];
        uint baseIdx = (uint)(p.Pos.Count / 3);
        float hh = h * 0.5f;
        float slope = (rBot - rTop) / Math.Max(0.001f, h);
        for (int i = 0; i <= seg; i++) {
            float th = (float)i / seg * (float)Math.PI * 2f;
            float ct = (float)Math.Cos(th), st = (float)Math.Sin(th);
            float nx = ct, ny = slope, nz = st;
            Normalize(ref nx, ref ny, ref nz);
            float bx = rBot * ct, by = -hh, bz = rBot * st;
            float tx = rTop * ct, ty = hh, tz = rTop * st;
            float rnx = nx, rny = ny, rnz = nz;
            RotateXYZ(ref bx, ref by, ref bz, rotX, rotY, rotZ);
            RotateXYZ(ref tx, ref ty, ref tz, rotX, rotY, rotZ);
            RotateXYZ(ref rnx, ref rny, ref rnz, rotX, rotY, rotZ);
            p.Pos.Add(cx + bx); p.Pos.Add(cy + by); p.Pos.Add(cz + bz);
            p.Norm.Add(rnx); p.Norm.Add(rny); p.Norm.Add(rnz);
            p.Pos.Add(cx + tx); p.Pos.Add(cy + ty); p.Pos.Add(cz + tz);
            p.Norm.Add(rnx); p.Norm.Add(rny); p.Norm.Add(rnz);
        }
        for (int i = 0; i < seg; i++) {
            uint a = baseIdx + (uint)(i * 2);
            uint b = a + 1;
            uint c = a + 2;
            uint d = a + 3;
            p.Idx.Add(a); p.Idx.Add(c); p.Idx.Add(b);
            p.Idx.Add(b); p.Idx.Add(c); p.Idx.Add(d);
        }
        // Caps
        for (int cap = 0; cap < 2; cap++) {
            float y = cap == 0 ? -hh : hh;
            float r = cap == 0 ? rBot : rTop;
            if (r < 0.0005f) continue;
            float cnx = 0, cny = cap == 0 ? -1f : 1f, cnz = 0;
            RotateXYZ(ref cnx, ref cny, ref cnz, rotX, rotY, rotZ);
            uint cIdx = (uint)(p.Pos.Count / 3);
            float ox = 0, oy = y, oz = 0;
            RotateXYZ(ref ox, ref oy, ref oz, rotX, rotY, rotZ);
            p.Pos.Add(cx + ox); p.Pos.Add(cy + oy); p.Pos.Add(cz + oz);
            p.Norm.Add(cnx); p.Norm.Add(cny); p.Norm.Add(cnz);
            for (int i = 0; i <= seg; i++) {
                float th = (float)i / seg * (float)Math.PI * 2f;
                float vx = r * (float)Math.Cos(th), vy = y, vz = r * (float)Math.Sin(th);
                RotateXYZ(ref vx, ref vy, ref vz, rotX, rotY, rotZ);
                p.Pos.Add(cx + vx); p.Pos.Add(cy + vy); p.Pos.Add(cz + vz);
                p.Norm.Add(cnx); p.Norm.Add(cny); p.Norm.Add(cnz);
            }
            for (int i = 0; i < seg; i++) {
                uint v1 = cIdx + 1 + (uint)i;
                uint v2 = cIdx + 2 + (uint)i;
                if (cap == 0) { p.Idx.Add(cIdx); p.Idx.Add(v2); p.Idx.Add(v1); }
                else { p.Idx.Add(cIdx); p.Idx.Add(v1); p.Idx.Add(v2); }
            }
        }
    }

    public void AddTorus(int mat, float cx, float cy, float cz, float R, float r, float rotX = 0, float rotY = 0, float rotZ = 0, int segU = 24, int segV = 12) {
        var p = prims[mat];
        uint baseIdx = (uint)(p.Pos.Count / 3);
        for (int iu = 0; iu <= segU; iu++) {
            float u = (float)iu / segU * (float)Math.PI * 2f;
            float cu = (float)Math.Cos(u), su = (float)Math.Sin(u);
            for (int iv = 0; iv <= segV; iv++) {
                float v = (float)iv / segV * (float)Math.PI * 2f;
                float cv = (float)Math.Cos(v), sv = (float)Math.Sin(v);
                float lx = (R + r * cv) * cu, ly = r * sv, lz = (R + r * cv) * su;
                float nx = cv * cu, ny = sv, nz = cv * su;
                RotateXYZ(ref lx, ref ly, ref lz, rotX, rotY, rotZ);
                RotateXYZ(ref nx, ref ny, ref nz, rotX, rotY, rotZ);
                p.Pos.Add(cx + lx); p.Pos.Add(cy + ly); p.Pos.Add(cz + lz);
                p.Norm.Add(nx); p.Norm.Add(ny); p.Norm.Add(nz);
            }
        }
        int stride = segV + 1;
        for (int iu = 0; iu < segU; iu++) {
            for (int iv = 0; iv < segV; iv++) {
                uint a = baseIdx + (uint)(iu * stride + iv);
                uint b = a + 1;
                uint c = a + (uint)stride;
                uint d = c + 1;
                p.Idx.Add(a); p.Idx.Add(c); p.Idx.Add(b);
                p.Idx.Add(b); p.Idx.Add(c); p.Idx.Add(d);
            }
        }
    }

    public void SaveGlb(string filePath) {
        var binMs = new MemoryStream();
        var bw = new BinaryWriter(binMs);
        var bufferViews = new List<string>();
        var accessors = new List<string>();
        var primJson = new List<string>();
        var ic = CultureInfo.InvariantCulture;

        foreach (var kv in prims) {
            var p = kv.Value;
            if (p.Idx.Count == 0) continue;

            // Pad to 4 bytes
            while (binMs.Position % 4 != 0) bw.Write((byte)0);
            long posOff = binMs.Position;
            float minX = 1e9f, minY = 1e9f, minZ = 1e9f;
            float maxX = -1e9f, maxY = -1e9f, maxZ = -1e9f;
            for (int i = 0; i < p.Pos.Count; i += 3) {
                float x = p.Pos[i], y = p.Pos[i + 1], z = p.Pos[i + 2];
                if (x < minX) minX = x; if (x > maxX) maxX = x;
                if (y < minY) minY = y; if (y > maxY) maxY = y;
                if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
                bw.Write(x); bw.Write(y); bw.Write(z);
            }
            long posLen = binMs.Position - posOff;
            int posBv = bufferViews.Count;
            bufferViews.Add(string.Format(ic, "{{\"buffer\":0,\"byteOffset\":{0},\"byteLength\":{1},\"target\":34962}}", posOff, posLen));
            int posAcc = accessors.Count;
            accessors.Add(string.Format(ic, "{{\"bufferView\":{0},\"componentType\":5126,\"count\":{1},\"type\":\"VEC3\",\"min\":[{2},{3},{4}],\"max\":[{5},{6},{7}]}}",
                posBv, p.Pos.Count / 3, minX, minY, minZ, maxX, maxY, maxZ));

            long normOff = binMs.Position;
            for (int i = 0; i < p.Norm.Count; i++) bw.Write(p.Norm[i]);
            long normLen = binMs.Position - normOff;
            int normBv = bufferViews.Count;
            bufferViews.Add(string.Format(ic, "{{\"buffer\":0,\"byteOffset\":{0},\"byteLength\":{1},\"target\":34962}}", normOff, normLen));
            int normAcc = accessors.Count;
            accessors.Add(string.Format(ic, "{{\"bufferView\":{0},\"componentType\":5126,\"count\":{1},\"type\":\"VEC3\"}}", normBv, p.Norm.Count / 3));

            long idxOff = binMs.Position;
            for (int i = 0; i < p.Idx.Count; i++) bw.Write(p.Idx[i]);
            long idxLen = binMs.Position - idxOff;
            int idxBv = bufferViews.Count;
            bufferViews.Add(string.Format(ic, "{{\"buffer\":0,\"byteOffset\":{0},\"byteLength\":{1},\"target\":34963}}", idxOff, idxLen));
            int idxAcc = accessors.Count;
            accessors.Add(string.Format(ic, "{{\"bufferView\":{0},\"componentType\":5125,\"count\":{1},\"type\":\"SCALAR\"}}", idxBv, p.Idx.Count));

            primJson.Add(string.Format(ic, "{{\"attributes\":{{\"POSITION\":{0},\"NORMAL\":{1}}},\"indices\":{2},\"material\":{3}}}", posAcc, normAcc, idxAcc, p.MatIdx));
        }

        while (binMs.Position % 4 != 0) bw.Write((byte)0);
        byte[] binBytes = binMs.ToArray();

        var matJson = new List<string>();
        foreach (var m in mats) {
            string alphaPart = m.IsBlend ? ",\"alphaMode\":\"BLEND\",\"doubleSided\":true" : "";
            string emiPart = (m.Er > 0.001f || m.Eg > 0.001f || m.Eb > 0.001f)
                ? string.Format(ic, ",\"emissiveFactor\":[{0},{1},{2}]", m.Er.ToString("F4", ic), m.Eg.ToString("F4", ic), m.Eb.ToString("F4", ic)) : "";
            string pbr = string.Format(ic,
                "\"baseColorFactor\":[{0},{1},{2},{3}],\"metallicFactor\":{4},\"roughnessFactor\":{5}",
                m.R.ToString("F4", ic), m.G.ToString("F4", ic), m.B.ToString("F4", ic), m.A.ToString("F4", ic),
                m.Metal.ToString("F3", ic), m.Rough.ToString("F3", ic));
            matJson.Add("{\"name\":\"" + m.Name + "\",\"pbrMetallicRoughness\":{" + pbr + "}" + emiPart + alphaPart + "}");
        }

        string json = string.Format(ic,
            "{{\"asset\":{{\"version\":\"2.0\",\"generator\":\"AquariaSagaGLBBuilder\"}},\"scene\":0,\"scenes\":[{{\"nodes\":[0]}}],\"nodes\":[{{\"mesh\":0}}],\"meshes\":[{{\"primitives\":[{0}]}}],\"materials\":[{1}],\"buffers\":[{{\"byteLength\":{2}}}],\"bufferViews\":[{3}],\"accessors\":[{4}]}}",
            string.Join(",", primJson),
            string.Join(",", matJson),
            binBytes.Length,
            string.Join(",", bufferViews),
            string.Join(",", accessors)
        );

        byte[] jsonRaw = Encoding.UTF8.GetBytes(json);
        int jsonPad = (4 - (jsonRaw.Length % 4)) % 4;
        byte[] jsonChunk = new byte[jsonRaw.Length + jsonPad];
        Array.Copy(jsonRaw, jsonChunk, jsonRaw.Length);
        for (int i = 0; i < jsonPad; i++) jsonChunk[jsonRaw.Length + i] = 0x20;

        int totalLen = 12 + 8 + jsonChunk.Length + 8 + binBytes.Length;
        using (var fs = new FileStream(filePath, FileMode.Create, FileAccess.Write))
        using (var w = new BinaryWriter(fs)) {
            w.Write(Encoding.ASCII.GetBytes("glTF"));
            w.Write((uint)2);
            w.Write((uint)totalLen);
            w.Write((uint)jsonChunk.Length);
            w.Write((uint)0x4E4F534A); // JSON
            w.Write(jsonChunk);
            w.Write((uint)binBytes.Length);
            w.Write((uint)0x004E4942); // BIN
            w.Write(binBytes);
        }
    }
}
"@

Add-Type -TypeDefinition $csSource -Language CSharp

function Build-SharkKang([bool]$apronMode, [string]$fileName) {
    $b = New-Object GlbSagaBuilder
    $sharkBlue = $b.AddMat('#4B6B8A', 0.36, 0.08)
    $belly = $b.AddMat('#EBF4FA', 0.42, 0.04)
    $suitNavy = $b.AddMat('#172554', 0.48, 0.10)
    $shirt = $b.AddMat('#FFFDF8', 0.45, 0.04)
    $tieRed = $b.AddMat('#E63946', 0.34, 0.08)
    $gold = $b.AddMat('#FFD166', 0.20, 0.78, '#FF9F1C', 0.25)
    $dark = $b.AddMat('#111827', 0.22, 0.15)
    $apronPink = $b.AddMat('#FF8FAB', 0.52, 0.02)
    $gloveMint = $b.AddMat('#00F5D4', 0.26, 0.08)

    # Legs & Shoes
    $b.AddCylinder($suitNavy, -0.15, 0.22, 0, 0.09, 0.11, 0.42)
    $b.AddCylinder($suitNavy, 0.15, 0.22, 0, 0.09, 0.11, 0.42)
    $b.AddEllipsoid($dark, -0.15, 0.06, 0.05, 0.10, 0.06, 0.15)
    $b.AddEllipsoid($dark, 0.15, 0.06, 0.05, 0.10, 0.06, 0.15)

    # Torso (suit vest or pink polka-dot dishwashing apron!)
    $b.AddEllipsoid($suitNavy, 0, 0.72, 0, 0.34, 0.38, 0.26)
    $b.AddEllipsoid($shirt, 0, 0.78, 0.22, 0.14, 0.22, 0.07)
    if ($apronMode) {
        $b.AddBox($apronPink, 0, 0.64, 0.26, 0.42, 0.52, 0.06)
        $b.AddEllipsoid($shirt, -0.10, 0.74, 0.30, 0.04, 0.04, 0.02)
        $b.AddEllipsoid($shirt, 0.10, 0.62, 0.30, 0.04, 0.04, 0.02)
        $b.AddEllipsoid($shirt, -0.06, 0.50, 0.30, 0.04, 0.04, 0.02)
        $b.AddTorus($apronPink, 0, 0.94, 0.05, 0.19, 0.025, 1.35)
    } else {
        $b.AddCylinder($tieRed, 0, 0.73, 0.28, 0.06, 0.03, 0.24)
        # Gold pocket watch chain
        $b.AddTorus($gold, 0.12, 0.64, 0.26, 0.11, 0.018, 0.15, 0, 0.2)
        $b.AddCylinder($gold, 0.24, 0.58, 0.25, 0.06, 0.06, 0.03, 1.57)
    }

    # Arms (+ mint rubber dishwashing gloves in apron mode!)
    $armMat = if ($apronMode) { $sharkBlue } else { $suitNavy }
    $handMat = if ($apronMode) { $gloveMint } else { $sharkBlue }
    $b.AddCylinder($armMat, -0.39, 0.72, 0.04, 0.08, 0.09, 0.38, 0.15, 0, 0.25)
    $b.AddCylinder($armMat, 0.39, 0.72, 0.04, 0.08, 0.09, 0.38, 0.15, 0, -0.25)
    $b.AddEllipsoid($handMat, -0.45, 0.54, 0.08, 0.09, 0.09, 0.10)
    $b.AddEllipsoid($handMat, 0.45, 0.54, 0.08, 0.09, 0.09, 0.10)

    # Big cute chibi Shark Head facing +Z
    $b.AddEllipsoid($sharkBlue, 0, 1.24, 0.02, 0.36, 0.31, 0.38)
    $b.AddEllipsoid($belly, 0, 1.14, 0.16, 0.28, 0.16, 0.26)
    # Shark dorsal fin on top & tail fin behind
    $b.AddCylinder($sharkBlue, 0, 1.58, -0.04, 0.14, 0.01, 0.28, -0.35)
    $b.AddCylinder($sharkBlue, 0, 0.58, -0.38, 0.12, 0.02, 0.34, -1.15)
    # Eyes & fierce eyebrows + shiny teeth
    $b.AddEllipsoid($dark, -0.15, 1.28, 0.34, 0.055, 0.065, 0.04)
    $b.AddEllipsoid($dark, 0.15, 1.28, 0.34, 0.055, 0.065, 0.04)
    $b.AddEllipsoid($shirt, -0.14, 1.30, 0.37, 0.02, 0.02, 0.02)
    $b.AddEllipsoid($shirt, 0.16, 1.30, 0.37, 0.02, 0.02, 0.02)
    $b.AddBox($dark, -0.15, 1.37, 0.35, 0.14, 0.032, 0.04, 0, 0, -0.25)
    $b.AddBox($dark, 0.15, 1.37, 0.35, 0.14, 0.032, 0.04, 0, 0, 0.25)
    for ($ti = -2; $ti -le 2; $ti++) {
        $b.AddCylinder($shirt, $ti * 0.055, 1.13, 0.36, 0.005, 0.024, 0.055)
    }

    $b.SaveGlb((Join-Path $outDir $fileName))
}

function Build-BelugaBella {
    $b = New-Object GlbSagaBuilder
    $pearlWhite = $b.AddMat('#F8FAFC', 0.24, 0.08)
    $roseDress = $b.AddMat('#F472B6', 0.32, 0.14, '#EC4899', 0.12)
    $gold = $b.AddMat('#FFD166', 0.18, 0.82, '#FFB703', 0.25)
    $lensPink = $b.AddMat('#FF4D8D', 0.12, 0.45, '#FF8FAB', 0.25)
    $aquaPearl = $b.AddMat('#72EFDD', 0.16, 0.35, '#00F5D4', 0.35)

    # Flowing gown body
    $b.AddCylinder($roseDress, 0, 0.42, 0, 0.44, 0.26, 0.84)
    $b.AddTorus($gold, 0, 0.68, 0, 0.27, 0.03, 1.57)
    # Arms & pearl fan
    $b.AddEllipsoid($pearlWhite, -0.34, 0.74, 0.08, 0.10, 0.18, 0.10, 0, 0, 0.35)
    $b.AddEllipsoid($pearlWhite, 0.34, 0.74, 0.08, 0.10, 0.18, 0.10, 0, 0, -0.35)
    $b.AddCylinder($aquaPearl, 0.42, 0.86, 0.24, 0.03, 0.20, 0.24, 0.2, 0, -0.25)
    # Round beluga head
    $b.AddEllipsoid($pearlWhite, 0, 1.18, 0.04, 0.36, 0.34, 0.36)
    $b.AddEllipsoid($pearlWhite, 0, 1.24, 0.24, 0.24, 0.20, 0.20)
    # Rose-gold sunglasses
    $b.AddEllipsoid($lensPink, -0.14, 1.20, 0.36, 0.11, 0.08, 0.04)
    $b.AddEllipsoid($lensPink, 0.14, 1.20, 0.36, 0.11, 0.08, 0.04)
    $b.AddBox($gold, 0, 1.22, 0.37, 0.12, 0.025, 0.03)
    # Pearl Tiara
    $b.AddTorus($gold, 0, 1.48, 0.04, 0.20, 0.028, 1.57)
    $b.AddEllipsoid($aquaPearl, 0, 1.58, 0.18, 0.065, 0.065, 0.065)
    $b.AddEllipsoid($aquaPearl, -0.14, 1.53, 0.14, 0.045, 0.045, 0.045)
    $b.AddEllipsoid($aquaPearl, 0.14, 1.53, 0.14, 0.045, 0.045, 0.045)
    $b.SaveGlb((Join-Path $outDir "npc_beluga_queen_bella.glb"))
}

function Build-DonOcto {
    $b = New-Object GlbSagaBuilder
    $octoPurple = $b.AddMat('#6D28D9', 0.38, 0.08)
    $tuxBlack = $b.AddMat('#1E1B4B', 0.42, 0.12)
    $gold = $b.AddMat('#FFD166', 0.18, 0.82, '#FFB703', 0.24)
    $white = $b.AddMat('#FFFDF8', 0.40, 0.04)
    $crimson = $b.AddMat('#E63946', 0.34, 0.10)

    # 8 radial tentacles base
    for ($i = 0; $i -lt 8; $i++) {
        $ang = $i * [Math]::PI * 2.0 / 8.0
        $tx = [Math]::Cos($ang) * 0.28
        $tz = [Math]::Sin($ang) * 0.28
        $b.AddEllipsoid($octoPurple, $tx, 0.14, $tz, 0.11, 0.14, 0.22, 0, -$ang, 0)
    }
    # Tuxedo torso
    $b.AddCylinder($tuxBlack, 0, 0.56, 0, 0.34, 0.26, 0.62)
    $b.AddBox($white, 0, 0.64, 0.24, 0.16, 0.28, 0.08)
    $b.AddEllipsoid($crimson, 0, 0.74, 0.29, 0.09, 0.045, 0.03)
    # Octopus dome head
    $b.AddEllipsoid($octoPurple, 0, 1.12, 0, 0.34, 0.32, 0.34)
    # Eyes + Golden Monocle
    $b.AddEllipsoid($tuxBlack, -0.14, 1.12, 0.31, 0.05, 0.055, 0.03)
    $b.AddEllipsoid($tuxBlack, 0.14, 1.12, 0.31, 0.05, 0.055, 0.03)
    $b.AddTorus($gold, 0.14, 1.12, 0.34, 0.085, 0.016)
    # Silk Top Hat
    $b.AddCylinder($tuxBlack, 0, 1.40, 0, 0.34, 0.34, 0.05)
    $b.AddCylinder($tuxBlack, 0, 1.58, 0, 0.21, 0.23, 0.34)
    $b.AddCylinder($crimson, 0, 1.45, 0, 0.22, 0.22, 0.07)
    $b.SaveGlb((Join-Path $outDir "npc_octopus_don_octo.glb"))
}

function Build-CountLeBlanc {
    $b = New-Object GlbSagaBuilder
    $ruby = $b.AddMat('#D90429', 0.26, 0.18)
    $coat = $b.AddMat('#2B2D42', 0.42, 0.12)
    $cravat = $b.AddMat('#FFFDF8', 0.42, 0.04)
    $gold = $b.AddMat('#FFD166', 0.18, 0.85, '#FFB703', 0.28)
    $dark = $b.AddMat('#111827', 0.20, 0.15)

    # Aristocratic coat & legs
    $b.AddCylinder($coat, 0, 0.48, 0, 0.32, 0.24, 0.78)
    $b.AddEllipsoid($cravat, 0, 0.78, 0.23, 0.13, 0.14, 0.08)
    # Lobster claws
    $b.AddEllipsoid($ruby, -0.40, 0.70, 0.14, 0.13, 0.18, 0.14, 0.2, 0, 0.3)
    $b.AddEllipsoid($ruby, 0.40, 0.70, 0.14, 0.13, 0.18, 0.14, 0.2, 0, -0.3)
    # Golden Fork Cane!
    $b.AddCylinder($gold, 0.50, 0.62, 0.26, 0.025, 0.025, 1.18)
    $b.AddBox($gold, 0.50, 1.24, 0.26, 0.16, 0.04, 0.04)
    $b.AddCylinder($gold, 0.44, 1.32, 0.26, 0.016, 0.012, 0.16)
    $b.AddCylinder($gold, 0.50, 1.34, 0.26, 0.016, 0.012, 0.18)
    $b.AddCylinder($gold, 0.56, 1.32, 0.26, 0.016, 0.012, 0.16)
    # Lobster head & antennae + chef crown
    $b.AddEllipsoid($ruby, 0, 1.14, 0.02, 0.30, 0.28, 0.34)
    $b.AddEllipsoid($dark, -0.12, 1.20, 0.31, 0.05, 0.05, 0.04)
    $b.AddEllipsoid($dark, 0.12, 1.20, 0.31, 0.05, 0.05, 0.04)
    $b.AddCylinder($ruby, -0.16, 1.44, 0.16, 0.018, 0.008, 0.42, 0.45, 0, 0.25)
    $b.AddCylinder($ruby, 0.16, 1.44, 0.16, 0.018, 0.008, 0.42, 0.45, 0, -0.25)
    $b.AddCylinder($cravat, 0, 1.48, -0.02, 0.20, 0.24, 0.26)
    $b.SaveGlb((Join-Path $outDir "npc_lobster_count_leblanc.glb"))
}

function Build-SharkRepoSub {
    $b = New-Object GlbSagaBuilder
    $hull = $b.AddMat('#1E293B', 0.26, 0.45)
    $accent = $b.AddMat('#E63946', 0.22, 0.25, '#FF4D6D', 0.65)
    $glass = $b.AddMat('#72EFDD', 0.10, 0.20, '#00F5D4', 0.40, 0.65)
    $gold = $b.AddMat('#FFD166', 0.22, 0.80)
    $teeth = $b.AddMat('#FFFFFF', 0.32, 0.05)

    # Sleek shark submarine hull oriented along +Z
    $b.AddEllipsoid($hull, 0, 0.85, 0, 0.95, 0.78, 1.95)
    # Conning tower + red siren beacon
    $b.AddCylinder($hull, 0, 1.62, -0.15, 0.42, 0.34, 0.56)
    $b.AddCylinder($accent, 0, 2.02, -0.15, 0.16, 0.14, 0.24)
    # Shark dorsal & side fins + rear propeller
    $b.AddCylinder($hull, 0, 1.68, -0.85, 0.22, 0.02, 0.58, -0.45)
    $b.AddBox($hull, -1.08, 0.72, 0.05, 0.65, 0.10, 0.48, 0, 0.25, -0.18)
    $b.AddBox($hull, 1.08, 0.72, 0.05, 0.65, 0.10, 0.48, 0, -0.25, 0.18)
    $b.AddTorus($gold, 0, 0.85, -2.02, 0.36, 0.06)
    # Glowing visor + fierce painted shark teeth on nose
    $b.AddEllipsoid($glass, 0, 1.02, 1.52, 0.56, 0.34, 0.42)
    for ($ti = -3; $ti -le 3; $ti++) {
        $b.AddCylinder($teeth, $ti * 0.16, 0.56, 1.72, 0.01, 0.06, 0.16)
    }
    $b.SaveGlb((Join-Path $outDir "prop_shark_repo_sub.glb"))
}

function Build-ChainedLegacyVault {
    $b = New-Object GlbSagaBuilder
    $steel = $b.AddMat('#334155', 0.34, 0.72)
    $gold = $b.AddMat('#FFD166', 0.20, 0.85, '#FFB703', 0.38)
    $aquaGlow = $b.AddMat('#00F5D4', 0.14, 0.20, '#00F5D4', 0.95)
    $chain = $b.AddMat('#64748B', 0.42, 0.78)

    # Heavy vault body
    $b.AddBox($steel, 0, 0.92, 0, 1.65, 1.75, 1.45)
    $b.AddBox($gold, 0, 0.92, 0, 1.72, 0.14, 1.52)
    $b.AddBox($gold, 0, 1.72, 0, 1.72, 0.14, 1.52)
    # Glowing core seam
    $b.AddBox($aquaGlow, 0, 0.92, 0.73, 1.15, 1.15, 0.05)
    # Vault wheel dial
    $b.AddTorus($gold, 0, 0.92, 0.82, 0.42, 0.06)
    $b.AddBox($gold, 0, 0.92, 0.82, 0.78, 0.07, 0.06)
    $b.AddBox($gold, 0, 0.92, 0.82, 0.07, 0.78, 0.06)
    # 5 heavy chains & golden padlocks
    for ($ci = 0; $ci -lt 5; $ci++) {
        $cy = 0.28 + $ci * 0.32
        $b.AddTorus($chain, 0, $cy, 0, 1.10, 0.055, 1.57)
        $b.AddBox($gold, ($ci - 2) * 0.28, $cy, 0.86, 0.16, 0.18, 0.10)
    }
    $b.SaveGlb((Join-Path $outDir "prop_chained_legacy_vault.glb"))
}

function Build-AtlantisMonolith {
    $b = New-Object GlbSagaBuilder
    $marble = $b.AddMat('#CBD5E1', 0.36, 0.16)
    $gold = $b.AddMat('#FFD166', 0.20, 0.85, '#FFB703', 0.35)
    $runeCyan = $b.AddMat('#00F5D4', 0.12, 0.20, '#00F5D4', 1.15)
    $portalGlass = $b.AddMat('#38BDF8', 0.08, 0.15, '#72EFDD', 0.75, 0.55)

    # Stepped ancient marble pedestal
    $b.AddBox($marble, 0, 0.18, 0, 3.4, 0.36, 1.8)
    $b.AddBox($gold, 0, 0.38, 0, 3.1, 0.08, 1.55)
    # Twin carved monolith pillars
    $b.AddBox($marble, -1.15, 1.95, 0, 0.62, 3.1, 0.68)
    $b.AddBox($marble, 1.15, 1.95, 0, 0.62, 3.1, 0.68)
    # Glowing cyan runes on pillars
    for ($ry = 0; $ry -lt 4; $ry++) {
        $b.AddBox($runeCyan, -1.15, 0.85 + $ry * 0.68, 0.36, 0.28, 0.24, 0.05)
        $b.AddBox($runeCyan, 1.15, 0.85 + $ry * 0.68, 0.36, 0.28, 0.24, 0.05)
    }
    # Crown arch & radiant Atlantis crystal seal
    $b.AddTorus($gold, 0, 3.45, 0, 1.22, 0.18)
    $b.AddEllipsoid($portalGlass, 0, 2.05, 0, 0.88, 1.45, 0.12)
    $b.AddEllipsoid($runeCyan, 0, 3.45, 0, 0.28, 0.42, 0.28)
    $b.SaveGlb((Join-Path $outDir "prop_atlantis_seal_monolith.glb"))
}

Build-SharkKang $false "npc_shark_tycoon_kang.glb"
Build-SharkKang $true  "npc_shark_apron_kang.glb"
Build-BelugaBella
Build-DonOcto
Build-CountLeBlanc
Build-SharkRepoSub
Build-ChainedLegacyVault
Build-AtlantisMonolith

Write-Host "Built 8 story_saga binary glTF 2.0 (.glb) assets in $outDir"
Get-ChildItem $outDir | Select-Object Name, Length
