# scripts/build_ui_icons_glb.ps1
# Generates 15 spec-compliant Binary glTF 2.0 (.glb) 3D toy miniature UI models in assets/models/ui_icons/

$ErrorActionPreference = 'Stop'
$outDir = Join-Path (Split-Path $PSScriptRoot -Parent) "assets\models\ui_icons"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$csSource = @"
using System;
using System.IO;
using System.Text;
using System.Collections.Generic;
using System.Globalization;

public class GlbToyBuilder {
    public class MatDef {
        public string Name;
        public float R, G, B, A;
        public float Rough;
        public float Metal;
        public float Er, Eg, Eb;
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

    public int AddMat(string hex, float rough = 0.28f, float metal = 0.06f, string emiHex = null, float emiStr = 0f) {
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
            R = SrgbToLin(sr), G = SrgbToLin(sg), B = SrgbToLin(sb), A = 1f,
            Rough = rough, Metal = metal,
            Er = er, Eg = eg, Eb = eb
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

    public void AddEllipsoid(int mat, float cx, float cy, float cz, float rx, float ry, float rz, float rotX = 0, float rotY = 0, float rotZ = 0, int segU = 28, int segV = 20) {
        PrimPart p = prims[mat];
        uint baseV = (uint)(p.Pos.Count / 3);
        for (int v = 0; v <= segV; v++) {
            float phi = (float)(Math.PI * v / segV);
            float sp = (float)Math.Sin(phi), cp = (float)Math.Cos(phi);
            for (int u = 0; u <= segU; u++) {
                float th = (float)(2.0 * Math.PI * u / segU);
                float st = (float)Math.Sin(th), ct = (float)Math.Cos(th);
                float ux = sp * ct, uy = cp, uz = sp * st;
                float px = ux * rx, py = uy * ry, pz = uz * rz;
                float nx = ux / Math.Max(0.01f, rx), ny = uy / Math.Max(0.01f, ry), nz = uz / Math.Max(0.01f, rz);
                RotateXYZ(ref px, ref py, ref pz, rotX, rotY, rotZ);
                RotateXYZ(ref nx, ref ny, ref nz, rotX, rotY, rotZ);
                Normalize(ref nx, ref ny, ref nz);
                p.Pos.Add(cx + px); p.Pos.Add(cy + py); p.Pos.Add(cz + pz);
                p.Norm.Add(nx); p.Norm.Add(ny); p.Norm.Add(nz);
            }
        }
        int stride = segU + 1;
        for (int v = 0; v < segV; v++) {
            for (int u = 0; u < segU; u++) {
                uint a = baseV + (uint)(v * stride + u);
                uint b = a + 1;
                uint c = baseV + (uint)((v + 1) * stride + u);
                uint d = c + 1;
                p.Idx.Add(a); p.Idx.Add(b); p.Idx.Add(c);
                p.Idx.Add(b); p.Idx.Add(d); p.Idx.Add(c);
            }
        }
    }

    public void AddRoundedBox(int mat, float cx, float cy, float cz, float sx, float sy, float sz, float radius = 0.08f, float rotX = 0, float rotY = 0, float rotZ = 0, int segU = 28, int segV = 20) {
        // Superellipsoid rounded toy block! Smooth glossy edges everywhere!
        PrimPart p = prims[mat];
        uint baseV = (uint)(p.Pos.Count / 3);
        float hx = sx * 0.5f, hy = sy * 0.5f, hz = sz * 0.5f;
        float e = Math.Max(0.18f, Math.Min(0.65f, radius / Math.Max(0.05f, Math.Min(hx, Math.Min(hy, hz)))));
        for (int v = 0; v <= segV; v++) {
            float phi = (float)(Math.PI * v / segV - Math.PI * 0.5);
            float cp = (float)Math.Cos(phi), sp = (float)Math.Sin(phi);
            for (int u = 0; u <= segU; u++) {
                float th = (float)(2.0 * Math.PI * u / segU - Math.PI);
                float ct = (float)Math.Cos(th), st = (float)Math.Sin(th);
                float ux = SgnPow(cp, e) * SgnPow(ct, e);
                float uy = SgnPow(sp, e);
                float uz = SgnPow(cp, e) * SgnPow(st, e);
                float px = ux * hx, py = uy * hy, pz = uz * hz;
                float nx = SgnPow(cp, 2f - e) * SgnPow(ct, 2f - e) / Math.Max(0.02f, hx);
                float ny = SgnPow(sp, 2f - e) / Math.Max(0.02f, hy);
                float nz = SgnPow(cp, 2f - e) * SgnPow(st, 2f - e) / Math.Max(0.02f, hz);
                RotateXYZ(ref px, ref py, ref pz, rotX, rotY, rotZ);
                RotateXYZ(ref nx, ref ny, ref nz, rotX, rotY, rotZ);
                Normalize(ref nx, ref ny, ref nz);
                p.Pos.Add(cx + px); p.Pos.Add(cy + py); p.Pos.Add(cz + pz);
                p.Norm.Add(nx); p.Norm.Add(ny); p.Norm.Add(nz);
            }
        }
        int stride = segU + 1;
        for (int v = 0; v < segV; v++) {
            for (int u = 0; u < segU; u++) {
                uint a = baseV + (uint)(v * stride + u);
                uint b = a + 1;
                uint c = baseV + (uint)((v + 1) * stride + u);
                uint d = c + 1;
                p.Idx.Add(a); p.Idx.Add(c); p.Idx.Add(b);
                p.Idx.Add(b); p.Idx.Add(c); p.Idx.Add(d);
            }
        }
    }

    private static float SgnPow(float val, float exp) {
        return Math.Sign(val) * (float)Math.Pow(Math.Abs(val), exp);
    }

    public void AddCylinder(int mat, float cx, float cy, float cz, float rTop, float rBot, float h, float rotX = 0, float rotY = 0, float rotZ = 0, int seg = 28) {
        PrimPart p = prims[mat];
        float hh = h * 0.5f;
        uint baseV = (uint)(p.Pos.Count / 3);
        float slopeY = (rBot - rTop) / Math.Max(0.01f, h);
        for (int i = 0; i <= seg; i++) {
            float a = (float)(2.0 * Math.PI * i / seg);
            float ca = (float)Math.Cos(a), sa = (float)Math.Sin(a);
            for (int t = 0; t < 2; t++) {
                float r = t == 0 ? rTop : rBot;
                float py = t == 0 ? hh : -hh;
                float px = ca * r, pz = sa * r;
                float nx = ca, ny = slopeY, nz = sa;
                RotateXYZ(ref px, ref py, ref pz, rotX, rotY, rotZ);
                RotateXYZ(ref nx, ref ny, ref nz, rotX, rotY, rotZ);
                Normalize(ref nx, ref ny, ref nz);
                p.Pos.Add(cx + px); p.Pos.Add(cy + py); p.Pos.Add(cz + pz);
                p.Norm.Add(nx); p.Norm.Add(ny); p.Norm.Add(nz);
            }
        }
        for (int i = 0; i < seg; i++) {
            uint a = baseV + (uint)(i * 2);
            uint b = a + 1;
            uint c = a + 2;
            uint d = a + 3;
            p.Idx.Add(a); p.Idx.Add(b); p.Idx.Add(c);
            p.Idx.Add(b); p.Idx.Add(d); p.Idx.Add(c);
        }
        // Top & Bottom caps
        for (int cap = 0; cap < 2; cap++) {
            float r = cap == 0 ? rTop : rBot;
            if (r <= 0.001f) continue;
            float py0 = cap == 0 ? hh : -hh;
            float cnx = 0, cny = cap == 0 ? 1f : -1f, cnz = 0;
            RotateXYZ(ref cnx, ref cny, ref cnz, rotX, rotY, rotZ);
            uint cIdx = (uint)(p.Pos.Count / 3);
            float cpx = 0, cpy = py0, cpz = 0;
            RotateXYZ(ref cpx, ref cpy, ref cpz, rotX, rotY, rotZ);
            p.Pos.Add(cx + cpx); p.Pos.Add(cy + cpy); p.Pos.Add(cz + cpz);
            p.Norm.Add(cnx); p.Norm.Add(cny); p.Norm.Add(cnz);
            for (int i = 0; i <= seg; i++) {
                float a = (float)(2.0 * Math.PI * i / seg);
                float px = (float)Math.Cos(a) * r, py = py0, pz = (float)Math.Sin(a) * r;
                RotateXYZ(ref px, ref py, ref pz, rotX, rotY, rotZ);
                p.Pos.Add(cx + px); p.Pos.Add(cy + py); p.Pos.Add(cz + pz);
                p.Norm.Add(cnx); p.Norm.Add(cny); p.Norm.Add(cnz);
            }
            for (int i = 0; i < seg; i++) {
                uint v1 = cIdx + 1 + (uint)i;
                uint v2 = v1 + 1;
                if (cap == 0) { p.Idx.Add(cIdx); p.Idx.Add(v2); p.Idx.Add(v1); }
                else { p.Idx.Add(cIdx); p.Idx.Add(v1); p.Idx.Add(v2); }
            }
        }
    }

    public void AddTorus(int mat, float cx, float cy, float cz, float R, float r, float arc = (float)(Math.PI * 2.0), float rotX = 0, float rotY = 0, float rotZ = 0, int segU = 28, int segV = 16) {
        PrimPart p = prims[mat];
        uint baseV = (uint)(p.Pos.Count / 3);
        for (int u = 0; u <= segU; u++) {
            float a = arc * u / segU;
            float ca = (float)Math.Cos(a), sa = (float)Math.Sin(a);
            for (int v = 0; v <= segV; v++) {
                float b = (float)(2.0 * Math.PI * v / segV);
                float cb = (float)Math.Cos(b), sb = (float)Math.Sin(b);
                float px = (R + r * cb) * ca;
                float py = (R + r * cb) * sa;
                float pz = r * sb;
                float nx = cb * ca, ny = cb * sa, nz = sb;
                RotateXYZ(ref px, ref py, ref pz, rotX, rotY, rotZ);
                RotateXYZ(ref nx, ref ny, ref nz, rotX, rotY, rotZ);
                Normalize(ref nx, ref ny, ref nz);
                p.Pos.Add(cx + px); p.Pos.Add(cy + py); p.Pos.Add(cz + pz);
                p.Norm.Add(nx); p.Norm.Add(ny); p.Norm.Add(nz);
            }
        }
        int stride = segV + 1;
        for (int u = 0; u < segU; u++) {
            for (int v = 0; v < segV; v++) {
                uint i0 = baseV + (uint)(u * stride + v);
                uint i1 = i0 + 1;
                uint i2 = baseV + (uint)((u + 1) * stride + v);
                uint i3 = i2 + 1;
                p.Idx.Add(i0); p.Idx.Add(i2); p.Idx.Add(i1);
                p.Idx.Add(i1); p.Idx.Add(i2); p.Idx.Add(i3);
            }
        }
    }

    public void AddStar3D(int mat, float cx, float cy, float cz, float outerR, float innerR, float thick, float rotX = 0, float rotY = 0, float rotZ = 0, int points = 5) {
        PrimPart p = prims[mat];
        int n = points * 2;
        uint fCenter = (uint)(p.Pos.Count / 3);
        float fx = 0, fy = 0, fz = thick * 0.5f;
        RotateXYZ(ref fx, ref fy, ref fz, rotX, rotY, rotZ);
        float fnx = 0, fny = 0, fnz = 1f;
        RotateXYZ(ref fnx, ref fny, ref fnz, rotX, rotY, rotZ);
        p.Pos.Add(cx + fx); p.Pos.Add(cy + fy); p.Pos.Add(cz + fz);
        p.Norm.Add(fnx); p.Norm.Add(fny); p.Norm.Add(fnz);

        uint bCenter = fCenter + 1;
        float bx = 0, by = 0, bz = -thick * 0.5f;
        RotateXYZ(ref bx, ref by, ref bz, rotX, rotY, rotZ);
        p.Pos.Add(cx + bx); p.Pos.Add(cy + by); p.Pos.Add(cz + bz);
        p.Norm.Add(-fnx); p.Norm.Add(-fny); p.Norm.Add(-fnz);

        uint ringStart = bCenter + 1;
        for (int i = 0; i < n; i++) {
            float a = (float)(Math.PI * 0.5 + i * Math.PI / points);
            float r = (i % 2 == 0) ? outerR : innerR;
            float rx = (float)Math.Cos(a) * r, ry = (float)Math.Sin(a) * r, rz = 0f;
            float rnx = (float)Math.Cos(a), rny = (float)Math.Sin(a), rnz = 0.25f;
            RotateXYZ(ref rx, ref ry, ref rz, rotX, rotY, rotZ);
            RotateXYZ(ref rnx, ref rny, ref rnz, rotX, rotY, rotZ);
            Normalize(ref rnx, ref rny, ref rnz);
            p.Pos.Add(cx + rx); p.Pos.Add(cy + ry); p.Pos.Add(cz + rz);
            p.Norm.Add(rnx); p.Norm.Add(rny); p.Norm.Add(rnz);
        }
        for (int i = 0; i < n; i++) {
            uint c0 = ringStart + (uint)i;
            uint c1 = ringStart + (uint)((i + 1) % n);
            p.Idx.Add(fCenter); p.Idx.Add(c0); p.Idx.Add(c1);
            p.Idx.Add(bCenter); p.Idx.Add(c1); p.Idx.Add(c0);
        }
    }

    private static string F(float v) {
        return v.ToString("0.#####", CultureInfo.InvariantCulture);
    }

    public void SaveGlb(string filePath) {
        MemoryStream binStream = new MemoryStream();
        BinaryWriter bw = new BinaryWriter(binStream);

        List<string> bufferViewsJson = new List<string>();
        List<string> accessorsJson = new List<string>();
        List<string> primsJson = new List<string>();

        int bvIdx = 0;
        int accIdx = 0;

        foreach (var kv in prims) {
            PrimPart p = kv.Value;
            if (p.Idx.Count == 0) continue;

            // 1) POSITION
            int posOffset = (int)binStream.Position;
            float minX = float.MaxValue, minY = float.MaxValue, minZ = float.MaxValue;
            float maxX = float.MinValue, maxY = float.MinValue, maxZ = float.MinValue;
            int vCount = p.Pos.Count / 3;
            for (int i = 0; i < vCount; i++) {
                float x = p.Pos[i * 3], y = p.Pos[i * 3 + 1], z = p.Pos[i * 3 + 2];
                if (x < minX) minX = x; if (x > maxX) maxX = x;
                if (y < minY) minY = y; if (y > maxY) maxY = y;
                if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
                bw.Write(x); bw.Write(y); bw.Write(z);
            }
            int posLen = (int)binStream.Position - posOffset;
            int posBv = bvIdx++;
            bufferViewsJson.Add("{\"buffer\":0,\"byteOffset\":" + posOffset + ",\"byteLength\":" + posLen + ",\"target\":34962}");
            int posAcc = accIdx++;
            accessorsJson.Add("{\"bufferView\":" + posBv + ",\"componentType\":5126,\"count\":" + vCount + ",\"type\":\"VEC3\",\"min\":[" + F(minX) + "," + F(minY) + "," + F(minZ) + "],\"max\":[" + F(maxX) + "," + F(maxY) + "," + F(maxZ) + "]}");

            // 2) NORMAL
            int normOffset = (int)binStream.Position;
            for (int i = 0; i < p.Norm.Count; i++) bw.Write(p.Norm[i]);
            int normLen = (int)binStream.Position - normOffset;
            int normBv = bvIdx++;
            bufferViewsJson.Add("{\"buffer\":0,\"byteOffset\":" + normOffset + ",\"byteLength\":" + normLen + ",\"target\":34962}");
            int normAcc = accIdx++;
            accessorsJson.Add("{\"bufferView\":" + normBv + ",\"componentType\":5126,\"count\":" + vCount + ",\"type\":\"VEC3\"}");

            // 3) INDICES (uint32)
            int idxOffset = (int)binStream.Position;
            for (int i = 0; i < p.Idx.Count; i++) bw.Write(p.Idx[i]);
            int idxLen = (int)binStream.Position - idxOffset;
            int idxBv = bvIdx++;
            bufferViewsJson.Add("{\"buffer\":0,\"byteOffset\":" + idxOffset + ",\"byteLength\":" + idxLen + ",\"target\":34963}");
            int idxAcc = accIdx++;
            accessorsJson.Add("{\"bufferView\":" + idxBv + ",\"componentType\":5125,\"count\":" + p.Idx.Count + ",\"type\":\"SCALAR\"}");

            primsJson.Add("{\"attributes\":{\"POSITION\":" + posAcc + ",\"NORMAL\":" + normAcc + "},\"indices\":" + idxAcc + ",\"material\":" + p.MatIdx + "}");
        }

        while (binStream.Position % 4 != 0) bw.Write((byte)0);
        byte[] binBytes = binStream.ToArray();

        List<string> matsJson = new List<string>();
        foreach (var m in mats) {
            matsJson.Add("{\"name\":\"" + m.Name + "\",\"pbrMetallicRoughness\":{\"baseColorFactor\":[" + F(m.R) + "," + F(m.G) + "," + F(m.B) + ",1],\"metallicFactor\":" + F(m.Metal) + ",\"roughnessFactor\":" + F(m.Rough) + "},\"emissiveFactor\":[" + F(m.Er) + "," + F(m.Eg) + "," + F(m.Eb) + "]}");
        }

        string json = "{\"asset\":{\"version\":\"2.0\",\"generator\":\"Aquaria3DIconStudio\"},\"scene\":0,\"scenes\":[{\"nodes\":[0]}],\"nodes\":[{\"mesh\":0,\"name\":\"ToyIconRoot\"}],\"meshes\":[{\"name\":\"ToyIconMesh\",\"primitives\":[" + string.Join(",", primsJson) + "]}],\"materials\":[" + string.Join(",", matsJson) + "],\"bufferViews\":[" + string.Join(",", bufferViewsJson) + "],\"accessors\":[" + string.Join(",", accessorsJson) + "],\"buffers\":[{\"byteLength\":" + binBytes.Length + "}]}";

        List<byte> jsonBytesList = new List<byte>(Encoding.UTF8.GetBytes(json));
        while (jsonBytesList.Count % 4 != 0) jsonBytesList.Add(0x20);
        byte[] jsonBytes = jsonBytesList.ToArray();

        int totalLen = 12 + 8 + jsonBytes.Length + 8 + binBytes.Length;
        using (FileStream fs = new FileStream(filePath, FileMode.Create, FileAccess.Write))
        using (BinaryWriter fw = new BinaryWriter(fs)) {
            fw.Write((uint)0x46546C67); // 'glTF'
            fw.Write((uint)2);
            fw.Write((uint)totalLen);

            fw.Write((uint)jsonBytes.Length);
            fw.Write((uint)0x4E4F534A); // 'JSON'
            fw.Write(jsonBytes);

            fw.Write((uint)binBytes.Length);
            fw.Write((uint)0x004E4942); // 'BIN\0'
            fw.Write(binBytes);
        }
    }
}
"@

Add-Type -TypeDefinition $csSource -Language CSharp

# 1. ui_shell_smartphone.glb (진주 조개 케이스 + 별 스트랩 아쿠아 스마트폰)
$b = New-Object GlbToyBuilder
$mCase = $b.AddMat('#56CFE1', 0.22, 0.08, '#48CAE4', 0.08)
$mRim  = $b.AddMat('#FFFDF8', 0.25, 0.05)
$mScr  = $b.AddMat('#E0FBFC', 0.14, 0.12, '#90F1EF', 0.28)
$mPink = $b.AddMat('#FF8FA3', 0.24, 0.06, '#FFB3C6', 0.12)
$mGold = $b.AddMat('#FFD166', 0.20, 0.45, '#FFE066', 0.22)
$mMint = $b.AddMat('#64DFDF', 0.22, 0.10)
$b.AddRoundedBox($mCase, 0, 0.05, 0, 0.72, 1.04, 0.22, 0.10)
$b.AddRoundedBox($mRim,  0, 0.05, 0.04, 0.62, 0.92, 0.17, 0.08)
$b.AddRoundedBox($mScr,  0, 0.07, 0.08, 0.52, 0.76, 0.12, 0.06)
# 귀여운 앱 타일 4개 + 하단 홈 버튼
$b.AddRoundedBox($mPink, -0.12, 0.22, 0.14, 0.16, 0.16, 0.06, 0.04)
$b.AddRoundedBox($mGold,  0.12, 0.22, 0.14, 0.16, 0.16, 0.06, 0.04)
$b.AddRoundedBox($mMint, -0.12, -0.02, 0.14, 0.16, 0.16, 0.06, 0.04)
$b.AddRoundedBox($mPink,  0.12, -0.02, 0.14, 0.16, 0.16, 0.06, 0.04)
$b.AddEllipsoid($mGold, 0, -0.34, 0.13, 0.06, 0.06, 0.04)
# 상단 조개 귀 장식 & 별 스트랩 키링
$b.AddEllipsoid($mPink, 0, 0.56, -0.02, 0.24, 0.14, 0.10)
$b.AddTorus($mGold, 0.36, 0.44, 0, 0.10, 0.03)
$b.AddStar3D($mGold, 0.46, 0.24, 0.04, 0.16, 0.07, 0.09, 0, 0, 0.25)
$b.SaveGlb((Join-Path $outDir "ui_shell_smartphone.glb"))

# 2. ui_quest_clipboard.glb (원목 클립보드 + 황금 별 스탬프 종이 + 산호 핀)
$b = New-Object GlbToyBuilder
$mWood  = $b.AddMat('#B07D4F', 0.36, 0.05)
$mPaper = $b.AddMat('#FFFDF6', 0.32, 0.02)
$mGold  = $b.AddMat('#FFD166', 0.22, 0.48, '#FFE066', 0.18)
$mPin   = $b.AddMat('#FF6B7A', 0.20, 0.10, '#FF8FA3', 0.18)
$mLine  = $b.AddMat('#56CFE1', 0.28, 0.08)
$b.AddRoundedBox($mWood,  0, 0, 0, 0.80, 1.04, 0.16, 0.08)
$b.AddRoundedBox($mPaper, 0, -0.04, 0.07, 0.64, 0.82, 0.08, 0.04)
$b.AddRoundedBox($mGold,  0, 0.44, 0.09, 0.34, 0.14, 0.12, 0.05)
$b.AddTorus($mGold, 0, 0.54, 0.06, 0.09, 0.03)
$b.AddRoundedBox($mLine, -0.04, 0.16, 0.12, 0.42, 0.07, 0.04, 0.02)
$b.AddRoundedBox($mLine, -0.06, 0.00, 0.12, 0.38, 0.07, 0.04, 0.02)
$b.AddStar3D($mGold, -0.12, -0.22, 0.14, 0.16, 0.07, 0.08)
# 귀여운 코랄 레드 입체 고정 핀
$b.AddCylinder($mPin, 0.24, 0.24, 0.18, 0.11, 0.08, 0.12, 1.35, 0.2, 0)
$b.AddEllipsoid($mPin, 0.26, 0.27, 0.25, 0.13, 0.13, 0.08)
$b.SaveGlb((Join-Path $outDir "ui_quest_clipboard.glb"))

# 3. ui_pearl_coin_emblem.glb (반짝이는 황금 조개 코인)
$b = New-Object GlbToyBuilder
$mGold  = $b.AddMat('#FFC43D', 0.18, 0.52, '#FFE066', 0.22)
$mRim   = $b.AddMat('#FFE89E', 0.20, 0.45, '#FFF3B0', 0.15)
$mPearl = $b.AddMat('#FFFDF9', 0.14, 0.15, '#90F1EF', 0.25)
$b.AddCylinder($mGold, 0, 0, 0, 0.52, 0.52, 0.20, 1.5708, 0, 0, 36)
$b.AddTorus($mRim, 0, 0, 0.08, 0.44, 0.065, 6.28318, 0, 0, 0, 36, 16)
$b.AddTorus($mRim, 0, 0, -0.08, 0.44, 0.065, 6.28318, 0, 0, 0, 36, 16)
$b.AddStar3D($mPearl, 0, 0, 0.12, 0.28, 0.12, 0.10, 0, 0, 0, 5)
$b.AddEllipsoid($mGold, 0, 0, 0.16, 0.08, 0.08, 0.05)
$b.SaveGlb((Join-Path $outDir "ui_pearl_coin_emblem.glb"))

# 4. ui_stamina_berry_bolt.glb (통통한 에너지 루비 열매 & 황금 번개 엠블럼)
$b = New-Object GlbToyBuilder
$mBerry = $b.AddMat('#FF5C77', 0.20, 0.08, '#FF8FA3', 0.18)
$mSeed  = $b.AddMat('#FFF3B0', 0.25, 0.15)
$mLeaf  = $b.AddMat('#48C774', 0.26, 0.06, '#80ED99', 0.12)
$mBolt  = $b.AddMat('#FFD166', 0.16, 0.48, '#FFE066', 0.35)
$b.AddEllipsoid($mBerry, -0.05, -0.05, 0, 0.42, 0.45, 0.38)
$b.AddEllipsoid($mBerry,  0.06, -0.08, 0, 0.36, 0.42, 0.35)
$b.AddEllipsoid($mLeaf, -0.16, 0.40, 0.02, 0.22, 0.08, 0.12, 0, 0, 0.38)
$b.AddEllipsoid($mLeaf,  0.14, 0.40, 0.02, 0.22, 0.08, 0.12, 0, 0, -0.38)
$b.AddEllipsoid($mLeaf,  0.00, 0.44, -0.04, 0.12, 0.14, 0.10)
$b.AddEllipsoid($mSeed, -0.18, 0.04, 0.34, 0.04, 0.06, 0.03)
$b.AddEllipsoid($mSeed,  0.02, -0.14, 0.35, 0.04, 0.06, 0.03)
$b.AddStar3D($mBolt, 0.24, -0.12, 0.28, 0.24, 0.10, 0.11, 0, 0, -0.25, 4)
$b.SaveGlb((Join-Path $outDir "ui_stamina_berry_bolt.glb"))

# 5. ui_wooden_toolbox.glb (빨간 코랄 지붕 & 황금 버클 3D 다용도 공구함)
$b = New-Object GlbToyBuilder
$mWood  = $b.AddMat('#C68B59', 0.34, 0.05)
$mCoral = $b.AddMat('#FF6B7A', 0.22, 0.08, '#FF8FA3', 0.12)
$mGold  = $b.AddMat('#FFD166', 0.18, 0.50, '#FFE066', 0.18)
$mCream = $b.AddMat('#FFF8EE', 0.28, 0.04)
$b.AddRoundedBox($mWood,  0, -0.14, 0, 0.94, 0.52, 0.62, 0.09)
$b.AddRoundedBox($mCoral, 0,  0.20, 0, 0.98, 0.30, 0.66, 0.10)
$b.AddTorus($mWood, 0, 0.36, 0, 0.22, 0.065, 3.14159)
$b.AddRoundedBox($mGold, -0.24, 0.04, 0.32, 0.13, 0.20, 0.08, 0.03)
$b.AddRoundedBox($mGold,  0.24, 0.04, 0.32, 0.13, 0.20, 0.08, 0.03)
$b.AddStar3D($mCream, 0, -0.14, 0.33, 0.13, 0.06, 0.06)
$b.SaveGlb((Join-Path $outDir "ui_wooden_toolbox.glb"))

# 6. ui_chibi_glove_hand.glb (크림-민트 귀염뽀짝 3D 채집 장갑 손 — 노란 이모지 0%!)
$b = New-Object GlbToyBuilder
$mCream = $b.AddMat('#FFF6EA', 0.26, 0.03, '#FFFFFF', 0.06)
$mMint  = $b.AddMat('#64DFDF', 0.24, 0.08, '#80FFDB', 0.14)
$mPink  = $b.AddMat('#FF8FA3', 0.24, 0.05, '#FFB3C6', 0.16)
$mGold  = $b.AddMat('#FFD166', 0.20, 0.45, '#FFE066', 0.18)
# 통통한 손바닥 + 4개 동글 손가락 + 엄지 + 분홍 발바닥 하트 패드 + 민트 소매 커프스
$b.AddEllipsoid($mCream, 0.02, -0.02, 0, 0.36, 0.34, 0.20)
$b.AddEllipsoid($mCream, -0.22, 0.30, 0, 0.10, 0.22, 0.11, 0, 0, 0.16)
$b.AddEllipsoid($mCream, -0.07, 0.38, 0, 0.105, 0.25, 0.11, 0, 0, 0.04)
$b.AddEllipsoid($mCream,  0.09, 0.37, 0, 0.105, 0.24, 0.11, 0, 0, -0.05)
$b.AddEllipsoid($mCream,  0.24, 0.27, 0, 0.095, 0.20, 0.105, 0, 0, -0.18)
$b.AddEllipsoid($mCream, -0.34, -0.02, 0.04, 0.12, 0.22, 0.12, 0, 0, 0.62)
# 분홍 하트 손바닥 젤리 패드
$b.AddEllipsoid($mPink, -0.04, 0.01, 0.17, 0.11, 0.12, 0.06, 0, 0, 0.3)
$b.AddEllipsoid($mPink,  0.06, 0.01, 0.17, 0.11, 0.12, 0.06, 0, 0, -0.3)
# 민트색 도톰한 손목 커프스 + 황금 별 단추
$b.AddRoundedBox($mMint, 0.02, -0.38, 0, 0.56, 0.24, 0.34, 0.09)
$b.AddStar3D($mGold, 0.20, -0.38, 0.18, 0.09, 0.04, 0.05)
$b.SaveGlb((Join-Path $outDir "ui_chibi_glove_hand.glb"))

# 7. ui_shell_watering_can.glb (분홍 소라껍데기 몸통 + 황금 물줄기 주둥이 물뿌리개)
$b = New-Object GlbToyBuilder
$mPink = $b.AddMat('#FF9EBB', 0.22, 0.08, '#FFB3C6', 0.12)
$mAqua = $b.AddMat('#56CFE1', 0.22, 0.10, '#72EFDD', 0.16)
$mGold = $b.AddMat('#FFD166', 0.18, 0.48, '#FFE066', 0.20)
$mRim  = $b.AddMat('#FFF5F8', 0.25, 0.05)
$b.AddEllipsoid($mPink, 0.05, -0.06, 0, 0.38, 0.36, 0.32)
$b.AddEllipsoid($mRim,  0.08, -0.06, 0.24, 0.22, 0.20, 0.12)
$b.AddTorus($mAqua, 0.34, 0.04, 0, 0.24, 0.065, 4.2, 0, 0, -1.1)
$b.AddCylinder($mAqua, -0.32, 0.12, 0, 0.06, 0.09, 0.46, 0, 0, 0.85)
$b.AddCylinder($mGold, -0.50, 0.28, 0, 0.15, 0.08, 0.12, 0, 0, 0.85)
$b.AddTorus($mGold, 0.05, 0.26, 0, 0.18, 0.045, 6.28318, 1.5708, 0, 0)
$b.SaveGlb((Join-Path $outDir "ui_shell_watering_can.glb"))

# 8. ui_seed_pouch.glb (초록 새싹 자수 & 노끈 황마 씨앗 주머니)
$b = New-Object GlbToyBuilder
$mBag  = $b.AddMat('#E8C07D', 0.42, 0.04)
$mCord = $b.AddMat('#FF7B8B', 0.28, 0.06)
$mLeaf = $b.AddMat('#40C057', 0.24, 0.06, '#80ED99', 0.18)
$mTop  = $b.AddMat('#F3D5A5', 0.38, 0.04)
$b.AddEllipsoid($mBag, 0, -0.10, 0, 0.40, 0.40, 0.34)
$b.AddTorus($mCord, 0, 0.22, 0, 0.20, 0.055, 6.28318, 1.5708, 0, 0)
$b.AddCylinder($mTop, 0, 0.36, 0, 0.26, 0.16, 0.22)
$b.AddEllipsoid($mLeaf, -0.10, -0.06, 0.32, 0.15, 0.09, 0.05, 0, 0, 0.45)
$b.AddEllipsoid($mLeaf,  0.10, -0.04, 0.32, 0.15, 0.09, 0.05, 0, 0, -0.45)
$b.SaveGlb((Join-Path $outDir "ui_seed_pouch.glb"))

# 9. ui_coral_shovel_axe.glb (산호 보석 장식 미니 원목 삽)
$b = New-Object GlbToyBuilder
$mWood  = $b.AddMat('#B07D4F', 0.35, 0.05)
$mBlade = $b.AddMat('#48CAE4', 0.18, 0.28, '#72EFDD', 0.18)
$mGem   = $b.AddMat('#FF6B8B', 0.16, 0.18, '#FF9EBB', 0.28)
$mGold  = $b.AddMat('#FFD166', 0.20, 0.48)
$b.AddCylinder($mWood, 0.14, 0.14, 0, 0.075, 0.085, 0.62, 0, 0, -0.78)
$b.AddTorus($mWood, 0.36, 0.36, 0, 0.11, 0.048, 6.28318)
$b.AddRoundedBox($mBlade, -0.20, -0.20, 0, 0.38, 0.44, 0.12, 0.08, 0, 0, -0.78)
$b.AddTorus($mGold, -0.02, -0.02, 0, 0.10, 0.04, 6.28318, 1.1, 0.6, 0)
$b.AddEllipsoid($mGem, -0.02, -0.02, 0.09, 0.10, 0.10, 0.07)
$b.SaveGlb((Join-Path $outDir "ui_coral_shovel_axe.glb"))

# 10. ui_polaroid_camera_album.glb (무지개 스트라이프 3D 토이 사진기 & 추억 사진첩)
$b = New-Object GlbToyBuilder
$mBody  = $b.AddMat('#FFF8EE', 0.24, 0.04)
$mTop   = $b.AddMat('#56CFE1', 0.22, 0.08, '#72EFDD', 0.12)
$mLensR = $b.AddMat('#FFD166', 0.20, 0.45)
$mGlass = $b.AddMat('#1D3557', 0.10, 0.35, '#48CAE4', 0.22)
$mPink  = $b.AddMat('#FF6B8B', 0.22, 0.08)
$mPhoto = $b.AddMat('#FFFFFF', 0.26, 0.02)
$b.AddRoundedBox($mBody, 0, -0.04, 0, 0.92, 0.66, 0.42, 0.10)
$b.AddRoundedBox($mTop,  0,  0.22, 0, 0.93, 0.24, 0.43, 0.08)
$b.AddRoundedBox($mPink, 0, -0.04, 0.20, 0.90, 0.10, 0.05, 0.02)
$b.AddCylinder($mLensR, 0, -0.04, 0.24, 0.25, 0.27, 0.16, 1.5708, 0, 0)
$b.AddCylinder($mGlass, 0, -0.04, 0.30, 0.18, 0.18, 0.08, 1.5708, 0, 0)
$b.AddEllipsoid($mBody, 0.06, 0.02, 0.35, 0.05, 0.05, 0.02)
$b.AddCylinder($mPink, -0.30, 0.36, 0, 0.08, 0.08, 0.10)
$b.AddRoundedBox($mPhoto, 0.06, -0.44, 0.14, 0.46, 0.26, 0.04, 0.02, 0.35, 0, 0.08)
$b.SaveGlb((Join-Path $outDir "ui_polaroid_camera_album.glb"))

# 11. ui_adventurer_backpack.glb (가죽 버클 & 조개 키링 3D 탐험가 배낭)
$b = New-Object GlbToyBuilder
$mPack   = $b.AddMat('#FF8C69', 0.30, 0.05)
$mFlap   = $b.AddMat('#FFE5B4', 0.32, 0.04)
$mStrap  = $b.AddMat('#9C6644', 0.38, 0.06)
$mGold   = $b.AddMat('#FFD166', 0.18, 0.48, '#FFE066', 0.15)
$mShell  = $b.AddMat('#72EFDD', 0.20, 0.12, '#90F1EF', 0.22)
$b.AddRoundedBox($mPack, 0, -0.06, 0, 0.78, 0.84, 0.50, 0.14)
$b.AddRoundedBox($mFlap, 0,  0.22, 0.04, 0.76, 0.36, 0.52, 0.12)
$b.AddEllipsoid($mPack, -0.42, -0.14, 0, 0.12, 0.22, 0.18)
$b.AddEllipsoid($mPack,  0.42, -0.14, 0, 0.12, 0.22, 0.18)
$b.AddRoundedBox($mStrap, -0.18, 0.10, 0.26, 0.10, 0.38, 0.06, 0.02)
$b.AddRoundedBox($mStrap,  0.18, 0.10, 0.26, 0.10, 0.38, 0.06, 0.02)
$b.AddRoundedBox($mGold,  -0.18, 0.02, 0.29, 0.13, 0.11, 0.06, 0.02)
$b.AddRoundedBox($mGold,   0.18, 0.02, 0.29, 0.13, 0.11, 0.06, 0.02)
$b.AddTorus($mStrap, 0, 0.44, -0.04, 0.15, 0.045, 3.14159)
$b.AddEllipsoid($mShell, 0.36, 0.02, 0.28, 0.11, 0.11, 0.06)
$b.SaveGlb((Join-Path $outDir "ui_adventurer_backpack.glb"))

# 12. ui_otter_treasure_chest.glb (해달 귀 장식 & 진주 보석 상점 보물상자)
$b = New-Object GlbToyBuilder
$mWood  = $b.AddMat('#B57B4C', 0.34, 0.05)
$mCream = $b.AddMat('#FFF3DF', 0.30, 0.04)
$mGold  = $b.AddMat('#FFD166', 0.18, 0.52, '#FFE066', 0.20)
$mPearl = $b.AddMat('#90F1EF', 0.14, 0.18, '#72EFDD', 0.35)
$mNose  = $b.AddMat('#4A3222', 0.25, 0.08)
$b.AddRoundedBox($mWood, 0, -0.16, 0, 0.90, 0.48, 0.62, 0.09)
$b.AddRoundedBox($mWood, 0,  0.18, -0.02, 0.92, 0.36, 0.64, 0.14)
# 귀여운 해달 귀 2개 + 크림 볼 + 코 + 황금 자물쇠 + 진주 보석
$b.AddEllipsoid($mWood, -0.36, 0.38, 0.04, 0.13, 0.13, 0.08)
$b.AddEllipsoid($mWood,  0.36, 0.38, 0.04, 0.13, 0.13, 0.08)
$b.AddEllipsoid($mCream, 0, 0.18, 0.29, 0.24, 0.15, 0.06)
$b.AddEllipsoid($mNose,  0, 0.21, 0.34, 0.07, 0.05, 0.04)
$b.AddRoundedBox($mGold, -0.30, 0.0, 0.0, 0.10, 0.72, 0.66, 0.03)
$b.AddRoundedBox($mGold,  0.30, 0.0, 0.0, 0.10, 0.72, 0.66, 0.03)
$b.AddRoundedBox($mGold,  0.0, -0.02, 0.32, 0.18, 0.20, 0.08, 0.04)
$b.AddEllipsoid($mPearl,  0.0, -0.02, 0.36, 0.07, 0.07, 0.05)
$b.SaveGlb((Join-Path $outDir "ui_otter_treasure_chest.glb"))

# 13. ui_illustrated_encyclopedia.glb (황금 나뭇잎 책갈피 & 산호 표지 3D 백과사전)
$b = New-Object GlbToyBuilder
$mCover = $b.AddMat('#2EC4B6', 0.26, 0.08, '#48CAE4', 0.10)
$mSpine = $b.AddMat('#FF7B8B', 0.26, 0.06)
$mPages = $b.AddMat('#FFFDF6', 0.35, 0.02)
$mGold  = $b.AddMat('#FFD166', 0.18, 0.48, '#FFE066', 0.22)
$b.AddRoundedBox($mCover, 0.02, 0, 0, 0.80, 0.98, 0.28, 0.06)
$b.AddRoundedBox($mPages, 0.06, 0, 0, 0.72, 0.90, 0.22, 0.03)
$b.AddRoundedBox($mSpine, -0.34, 0, 0, 0.14, 0.99, 0.30, 0.05)
$b.AddStar3D($mGold, 0.06, 0.06, 0.16, 0.22, 0.10, 0.07)
$b.AddRoundedBox($mGold, 0.16, -0.52, 0.08, 0.10, 0.22, 0.04, 0.02, 0, 0, 0.18)
$b.SaveGlb((Join-Path $outDir "ui_illustrated_encyclopedia.glb"))

# 14. ui_decorator_house_brush.glb (미니 소라 지붕 집 & 아쿠아 페인트 붓 엠블럼)
$b = New-Object GlbToyBuilder
$mWall  = $b.AddMat('#FFF8EE', 0.30, 0.03)
$mRoof  = $b.AddMat('#FF8FA3', 0.24, 0.06, '#FFB3C6', 0.12)
$mDoor  = $b.AddMat('#FFD166', 0.24, 0.25)
$mWood  = $b.AddMat('#B07D4F', 0.34, 0.05)
$mPaint = $b.AddMat('#48CAE4', 0.16, 0.14, '#72EFDD', 0.28)
$b.AddRoundedBox($mWall, -0.10, -0.14, 0, 0.62, 0.52, 0.52, 0.08)
$b.AddCylinder($mRoof, -0.10, 0.26, 0, 0.04, 0.48, 0.42, 0, 0.78, 0, 4)
$b.AddRoundedBox($mDoor, -0.10, -0.22, 0.26, 0.18, 0.28, 0.06, 0.04)
# 우측 비스듬한 귀여운 페인트 붓
$b.AddCylinder($mWood,  0.32, -0.06, 0.16, 0.055, 0.07, 0.58, 0, 0, -0.45)
$b.AddEllipsoid($mPaint, 0.45, 0.22, 0.18, 0.13, 0.19, 0.11, 0, 0, -0.45)
$b.SaveGlb((Join-Path $outDir "ui_decorator_house_brush.glb"))

# 15. ui_compass_gear_menu.glb (황금 나침반 & 진주 톱니바퀴 3D 메뉴 심볼)
$b = New-Object GlbToyBuilder
$mPearl = $b.AddMat('#FFFDF8', 0.24, 0.08)
$mGold  = $b.AddMat('#FFC43D', 0.18, 0.52, '#FFE066', 0.18)
$mDial  = $b.AddMat('#72EFDD', 0.14, 0.18, '#48CAE4', 0.32)
$mRed   = $b.AddMat('#FF5C77', 0.20, 0.12, '#FF8FA3', 0.18)
$b.AddTorus($mPearl, 0, 0, 0, 0.42, 0.09, 6.28318, 0, 0, 0, 32, 16)
for ($t = 0; $t -lt 8; $t++) {
    $ang = $t * [Math]::PI / 4.0
    $tx = [Math]::Cos($ang) * 0.50
    $ty = [Math]::Sin($ang) * 0.50
    $b.AddRoundedBox($mPearl, $tx, $ty, 0, 0.15, 0.15, 0.16, 0.04, 0, 0, $ang)
}
$b.AddCylinder($mGold, 0, 0, 0.02, 0.34, 0.34, 0.16, 1.5708, 0, 0, 32)
$b.AddCylinder($mDial, 0, 0, 0.07, 0.27, 0.27, 0.10, 1.5708, 0, 0, 32)
$b.AddStar3D($mRed, 0, 0, 0.14, 0.22, 0.08, 0.08, 0, 0, 0.35, 4)
$b.AddEllipsoid($mGold, 0, 0, 0.18, 0.06, 0.06, 0.04)
$b.SaveGlb((Join-Path $outDir "ui_compass_gear_menu.glb"))

Write-Host "Successfully generated 15 3D Toy UI Icon .glb files:"
Get-ChildItem $outDir -Filter "*.glb" | Select-Object Name, Length | Format-Table -AutoSize
