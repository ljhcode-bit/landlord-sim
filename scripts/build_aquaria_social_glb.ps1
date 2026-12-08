# scripts/build_aquaria_social_glb.ps1
# Generates 14 high-detail multi-material PBR + Translucent Glass Binary glTF 2.0 (.glb) models in assets/models/social/

$ErrorActionPreference = 'Stop'
$outDir = Join-Path (Split-Path $PSScriptRoot -Parent) "assets\models\social"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$csSource = @"
using System;
using System.IO;
using System.Text;
using System.Collections.Generic;
using System.Globalization;

public class GlbSocialBuilder {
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

    public int AddMat(string hex, float rough = 0.26f, float metal = 0.08f, string emiHex = null, float emiStr = 0f, float alpha = 1f) {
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

    private static float SgnPow(float val, float exp) {
        return Math.Sign(val) * (float)Math.Pow(Math.Abs(val), exp);
    }

    public void AddEllipsoid(int mat, float cx, float cy, float cz, float rx, float ry, float rz, float rotX = 0, float rotY = 0, float rotZ = 0, int segU = 26, int segV = 18) {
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

    public void AddDome(int mat, float cx, float cy, float cz, float rx, float ry, float rz, float phiMax = (float)(Math.PI * 0.52), int segU = 32, int segV = 16) {
        PrimPart p = prims[mat];
        uint baseV = (uint)(p.Pos.Count / 3);
        for (int v = 0; v <= segV; v++) {
            float phi = phiMax * v / segV;
            float sp = (float)Math.Sin(phi), cp = (float)Math.Cos(phi);
            for (int u = 0; u <= segU; u++) {
                float th = (float)(2.0 * Math.PI * u / segU);
                float st = (float)Math.Sin(th), ct = (float)Math.Cos(th);
                float ux = sp * ct, uy = cp, uz = sp * st;
                float px = ux * rx, py = uy * ry, pz = uz * rz;
                float nx = ux / Math.Max(0.01f, rx), ny = uy / Math.Max(0.01f, ry), nz = uz / Math.Max(0.01f, rz);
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

    public void AddRoundedBox(int mat, float cx, float cy, float cz, float sx, float sy, float sz, float radius = 0.08f, float rotX = 0, float rotY = 0, float rotZ = 0, int segU = 24, int segV = 16) {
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

    public void AddCylinder(int mat, float cx, float cy, float cz, float rTop, float rBot, float h, float rotX = 0, float rotY = 0, float rotZ = 0, int seg = 26) {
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

    public void AddTorus(int mat, float cx, float cy, float cz, float R, float r, float arc = (float)(Math.PI * 2.0), float rotX = 0, float rotY = 0, float rotZ = 0, int segU = 28, int segV = 14) {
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

            int normOffset = (int)binStream.Position;
            for (int i = 0; i < p.Norm.Count; i++) bw.Write(p.Norm[i]);
            int normLen = (int)binStream.Position - normOffset;
            int normBv = bvIdx++;
            bufferViewsJson.Add("{\"buffer\":0,\"byteOffset\":" + normOffset + ",\"byteLength\":" + normLen + ",\"target\":34962}");
            int normAcc = accIdx++;
            accessorsJson.Add("{\"bufferView\":" + normBv + ",\"componentType\":5126,\"count\":" + vCount + ",\"type\":\"VEC3\"}");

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
            string alphaPart = m.IsBlend ? ",\"alphaMode\":\"BLEND\",\"doubleSided\":true" : "";
            matsJson.Add("{\"name\":\"" + m.Name + "\",\"pbrMetallicRoughness\":{\"baseColorFactor\":[" + F(m.R) + "," + F(m.G) + "," + F(m.B) + "," + F(m.A) + "],\"metallicFactor\":" + F(m.Metal) + ",\"roughnessFactor\":" + F(m.Rough) + "},\"emissiveFactor\":[" + F(m.Er) + "," + F(m.Eg) + "," + F(m.Eb) + "]" + alphaPart + "}");
        }

        string json = "{\"asset\":{\"version\":\"2.0\",\"generator\":\"AquariaSocial3DStudio\"},\"scene\":0,\"scenes\":[{\"nodes\":[0]}],\"nodes\":[{\"mesh\":0,\"name\":\"AquariaSocialRoot\"}],\"meshes\":[{\"name\":\"AquariaSocialMesh\",\"primitives\":[" + string.Join(",", primsJson) + "]}],\"materials\":[" + string.Join(",", matsJson) + "],\"bufferViews\":[" + string.Join(",", bufferViewsJson) + "],\"accessors\":[" + string.Join(",", accessorsJson) + "],\"buffers\":[{\"byteLength\":" + binBytes.Length + "}]}";

        List<byte> jsonBytesList = new List<byte>(Encoding.UTF8.GetBytes(json));
        while (jsonBytesList.Count % 4 != 0) jsonBytesList.Add(0x20);
        byte[] jsonBytes = jsonBytesList.ToArray();

        int totalLen = 12 + 8 + jsonBytes.Length + 8 + binBytes.Length;
        using (FileStream fs = new FileStream(filePath, FileMode.Create, FileAccess.Write))
        using (BinaryWriter fw = new BinaryWriter(fs)) {
            fw.Write((uint)0x46546C67);
            fw.Write((uint)2);
            fw.Write((uint)totalLen);
            fw.Write((uint)jsonBytes.Length);
            fw.Write((uint)0x4E4F534A);
            fw.Write(jsonBytes);
            fw.Write((uint)binBytes.Length);
            fw.Write((uint)0x004E4942);
            fw.Write(binBytes);
        }
    }
}
"@

Add-Type -TypeDefinition $csSource -Language CSharp

# 1. aqua_grand_aquarium_dome.glb (아쿠아 생태 수족관 & 심해 유물 전시돔 외관)
$b = New-Object GlbSocialBuilder
$mMarble = $b.AddMat('#FFF8EE', 0.28, 0.06)
$mGold   = $b.AddMat('#FFD166', 0.20, 0.56, '#FFE066', 0.20)
$mAqua   = $b.AddMat('#48CAE4', 0.16, 0.12, '#72EFDD', 0.28)
$mCoral  = $b.AddMat('#FF8FA3', 0.24, 0.08, '#FFB3C6', 0.16)
$mGlass  = $b.AddMat('#90F1EF', 0.08, 0.05, '#48CAE4', 0.22, 0.55)
$b.AddCylinder($mMarble, 0, 0.22, 0, 2.35, 2.55, 0.44, 0, 0, 0, 36)
$b.AddTorus($mGold, 0, 0.45, 0, 2.30, 0.10, 6.28318, 1.5708, 0, 0, 36, 14)
$b.AddCylinder($mMarble, 0, 1.25, 0, 1.95, 2.08, 1.65, 0, 0, 0, 32)
$b.AddDome($mGlass, 0, 2.05, 0, 1.96, 1.68, 1.96, 1.58, 36, 18)
for ($i = 0; $i -lt 4; $i++) {
    $ry = $i * 0.7854
    $b.AddTorus($mGold, 0, 2.05, 0, 1.97, 0.07, 3.14159, 0, $ry, 0, 28, 12)
}
# 정면 아치 출입구 & 왕관 산호 조개 장식
$b.AddRoundedBox($mMarble, 0, 1.05, 1.92, 1.35, 1.65, 0.65, 0.16)
$b.AddTorus($mGold, 0, 1.45, 2.22, 0.58, 0.10, 3.14159)
$b.AddCylinder($mAqua, 0, 1.02, 2.20, 0.48, 0.48, 1.20, 0, 0, 0, 20)
$b.AddEllipsoid($mCoral, 0, 2.28, 2.05, 0.46, 0.34, 0.20)
$b.AddEllipsoid($mGold, 0, 3.82, 0, 0.30, 0.30, 0.30)
$b.AddStar3D($mGold, 0, 4.18, 0, 0.34, 0.15, 0.12)
$b.SaveGlb((Join-Path $outDir "aqua_grand_aquarium_dome.glb"))

# 2. prop_jellyfish_umbrella.glb (발광 해파리 투명 우산 3D 손 소품)
$b = New-Object GlbSocialBuilder
$mHandle = $b.AddMat('#FFD166', 0.20, 0.52, '#FFE066', 0.16)
$mShaft  = $b.AddMat('#FFFDF9', 0.20, 0.25)
$mDome   = $b.AddMat('#80FFDB', 0.10, 0.08, '#56CFE1', 0.42, 0.66)
$mPink   = $b.AddMat('#FF9EBB', 0.16, 0.08, '#FFB3C6', 0.38, 0.78)
$mPearl  = $b.AddMat('#FFFFFF', 0.12, 0.15, '#90F1EF', 0.45)
$b.AddCylinder($mShaft, 0, 0.45, 0, 0.028, 0.028, 0.96, 0, 0, 0, 18)
$b.AddTorus($mHandle, 0.09, -0.04, 0, 0.09, 0.032, 3.14159, 0, 0, 3.14159, 20, 12)
$b.AddDome($mDome, 0, 0.62, 0, 0.58, 0.42, 0.58, 1.62, 32, 16)
$b.AddDome($mPink, 0, 0.68, 0, 0.40, 0.34, 0.40, 1.45, 24, 12)
$b.AddEllipsoid($mPearl, 0, 1.07, 0, 0.07, 0.09, 0.07)
for ($i = 0; $i -lt 8; $i++) {
    $a = $i * 0.785398
    $px = [Math]::Cos($a) * 0.55
    $pz = [Math]::Sin($a) * 0.55
    $b.AddEllipsoid($mPink, $px, 0.59, $pz, 0.08, 0.06, 0.08)
    $b.AddCylinder($mPearl, $px * 0.92, 0.46, $pz * 0.92, 0.016, 0.010, 0.22, 0, 0, 0, 10)
    $b.AddEllipsoid($mPearl, $px * 0.92, 0.33, $pz * 0.92, 0.036, 0.045, 0.036)
}
$b.SaveGlb((Join-Path $outDir "prop_jellyfish_umbrella.glb"))

# 3. stage_coral_pipe_organ.glb (중앙 무대 거대 무지개 산호 파이프 오르간)
$b = New-Object GlbSocialBuilder
$mBase  = $b.AddMat('#FFF5E4', 0.30, 0.08)
$mGold  = $b.AddMat('#FFD166', 0.18, 0.56, '#FFE066', 0.24)
$mPipe1 = $b.AddMat('#FF8FA3', 0.20, 0.22, '#FF758F', 0.30)
$mPipe2 = $b.AddMat('#FFD166', 0.18, 0.36, '#FFE066', 0.30)
$mPipe3 = $b.AddMat('#64DFDF', 0.18, 0.22, '#72EFDD', 0.34)
$mPipe4 = $b.AddMat('#48CAE4', 0.18, 0.25, '#00B4D8', 0.34)
$b.AddCylinder($mBase, 0, 0.32, 0, 2.35, 2.60, 0.64, 0, 0, 0, 36)
$b.AddTorus($mGold, 0, 0.64, 0, 2.32, 0.09, 6.28318, 1.5708, 0, 0, 36, 12)
$b.AddRoundedBox($mBase, 0, 1.15, -0.45, 2.90, 1.10, 0.95, 0.16)
$b.AddRoundedBox($mGold, 0, 1.12, 0.12, 1.85, 0.36, 0.42, 0.08)
$pipeMats = @($mPipe1, $mPipe2, $mPipe3, $mPipe4, $mPipe3, $mPipe2, $mPipe1)
$pipeHeights = @(1.85, 2.35, 2.85, 3.35, 2.85, 2.35, 1.85)
for ($i = 0; $i -lt 7; $i++) {
    $px = -1.26 + $i * 0.42
    $ph = $pipeHeights[$i]
    $pm = $pipeMats[$i]
    $b.AddCylinder($pm, $px, 1.65 + $ph * 0.5, -0.52, 0.16, 0.19, $ph, 0, 0, 0, 20)
    $b.AddTorus($mGold, $px, 1.65 + $ph, -0.52, 0.17, 0.045, 6.28318, 1.5708, 0, 0, 20, 10)
}
$b.AddStar3D($mGold, 0, 5.28, -0.48, 0.36, 0.16, 0.14)
$b.SaveGlb((Join-Path $outDir "stage_coral_pipe_organ.glb"))

# 4. table_captain_puffer_bomb.glb (야외 난파선 선장 원탁 보드게임 테이블)
$b = New-Object GlbSocialBuilder
$mWood  = $b.AddMat('#8D5B3C', 0.38, 0.06)
$mLight = $b.AddMat('#C68B59', 0.32, 0.06)
$mGold  = $b.AddMat('#FFD166', 0.20, 0.55, '#FFE066', 0.18)
$mBowl  = $b.AddMat('#90F1EF', 0.10, 0.08, '#48CAE4', 0.28, 0.58)
$b.AddCylinder($mWood, 0, 0.42, 0, 0.36, 0.52, 0.84, 0, 0, 0, 24)
$b.AddCylinder($mLight, 0, 0.88, 0, 1.48, 1.42, 0.16, 0, 0, 0, 36)
$b.AddTorus($mGold, 0, 0.90, 0, 1.46, 0.065, 6.28318, 1.5708, 0, 0, 36, 12)
for ($i = 0; $i -lt 8; $i++) {
    $a = $i * 0.785398
    $b.AddRoundedBox($mGold, [Math]::Cos($a) * 1.52, 0.90, [Math]::Sin($a) * 1.52, 0.10, 0.10, 0.24, 0.03, 0, -$a, 0)
}
$b.AddCylinder($mGold, 0, 0.98, 0, 0.46, 0.52, 0.08, 0, 0, 0, 28)
$b.AddDome($mBowl, 0, 1.02, 0, 0.44, 0.32, 0.44, 1.45, 28, 14)
$b.SaveGlb((Join-Path $outDir "table_captain_puffer_bomb.glb"))

# 5. prop_golden_puffer_bomb.glb (통통한 황금 가시 복어 풍선 마스코트)
$b = New-Object GlbSocialBuilder
$mBody  = $b.AddMat('#FFC43D', 0.22, 0.18, '#FFE066', 0.24)
$mBelly = $b.AddMat('#FFF8E7', 0.26, 0.05)
$mSpike = $b.AddMat('#FF8C42', 0.22, 0.15, '#FFB703', 0.20)
$mEyeW  = $b.AddMat('#FFFFFF', 0.14, 0.05)
$mPupil = $b.AddMat('#1D2D44', 0.12, 0.10)
$mBlush = $b.AddMat('#FF6B8B', 0.24, 0.05, '#FF8FA3', 0.25)
$mFin   = $b.AddMat('#56CFE1', 0.18, 0.10, '#72EFDD', 0.28)
$b.AddEllipsoid($mBody, 0, 0, 0, 0.46, 0.44, 0.46, 0, 0, 0, 30, 22)
$b.AddEllipsoid($mBelly, 0, -0.10, 0.10, 0.37, 0.32, 0.37)
$b.AddEllipsoid($mEyeW, -0.17, 0.11, 0.38, 0.11, 0.12, 0.07)
$b.AddEllipsoid($mEyeW,  0.17, 0.11, 0.38, 0.11, 0.12, 0.07)
$b.AddEllipsoid($mPupil, -0.17, 0.11, 0.43, 0.055, 0.065, 0.04)
$b.AddEllipsoid($mPupil,  0.17, 0.11, 0.43, 0.055, 0.065, 0.04)
$b.AddEllipsoid($mBlush, -0.27, -0.02, 0.34, 0.08, 0.055, 0.04)
$b.AddEllipsoid($mBlush,  0.27, -0.02, 0.34, 0.08, 0.055, 0.04)
$b.AddTorus($mSpike, 0, -0.03, 0.43, 0.055, 0.024)
$b.AddEllipsoid($mFin, -0.48, 0.02, -0.02, 0.14, 0.09, 0.04, 0, 0.3, 0.25)
$b.AddEllipsoid($mFin,  0.48, 0.02, -0.02, 0.14, 0.09, 0.04, 0, -0.3, -0.25)
$b.AddEllipsoid($mFin, 0, 0.04, -0.50, 0.06, 0.18, 0.14)
for ($lat = -1; $lat -le 1; $lat++) {
    for ($k = 0; $k -lt 8; $k++) {
        $ang = $k * 0.785398 + ($lat * 0.25)
        if ([Math]::Cos($ang) -gt -0.55 -and $lat -eq 0 -and [Math]::Sin($ang) -gt 0.35) { continue }
        $rad = if ($lat -eq 0) { 0.46 } else { 0.36 }
        $sx = [Math]::Sin($ang) * $rad
        $sz = [Math]::Cos($ang) * $rad
        $sy = $lat * 0.26
        $b.AddEllipsoid($mSpike, $sx, $sy, $sz, 0.055, 0.055, 0.055)
    }
}
$b.SaveGlb((Join-Path $outDir "prop_golden_puffer_bomb.glb"))

# 6. prop_fashion_mannequin.glb (기념품 부티크 3D 의상 시착 마네킹 스탠드)
$b = New-Object GlbSocialBuilder
$mShell = $b.AddMat('#FFE5EC', 0.24, 0.08)
$mGold  = $b.AddMat('#FFD166', 0.18, 0.56, '#FFE066', 0.18)
$mForm  = $b.AddMat('#FFFDF8', 0.28, 0.04)
$mAqua  = $b.AddMat('#56CFE1', 0.22, 0.10, '#72EFDD', 0.20)
$b.AddCylinder($mShell, 0, 0.08, 0, 0.44, 0.50, 0.16, 0, 0, 0, 28)
$b.AddTorus($mGold, 0, 0.16, 0, 0.43, 0.035, 6.28318, 1.5708, 0, 0, 28, 10)
$b.AddCylinder($mGold, 0, 0.48, 0, 0.045, 0.055, 0.66, 0, 0, 0, 16)
$b.AddRoundedBox($mForm, 0, 0.96, 0, 0.48, 0.56, 0.32, 0.14)
$b.AddEllipsoid($mAqua, 0, 0.98, 0, 0.27, 0.22, 0.19)
$b.AddEllipsoid($mForm, 0, 1.38, 0, 0.21, 0.22, 0.21)
$b.AddTorus($mGold, 0, 1.21, 0, 0.12, 0.03, 6.28318, 1.5708, 0, 0, 20, 10)
$b.SaveGlb((Join-Path $outDir "prop_fashion_mannequin.glb"))

# 7. drink_matcha_pearl_latte.glb (진주 거품 해초 말차 라떼)
$b = New-Object GlbSocialBuilder
$mGlass  = $b.AddMat('#E0FBFC', 0.10, 0.08, '#90F1EF', 0.15, 0.62)
$mMatcha = $b.AddMat('#52B788', 0.24, 0.04, '#80ED99', 0.14)
$mFoam   = $b.AddMat('#FFFDF9', 0.22, 0.04)
$mPearl  = $b.AddMat('#FFE5EC', 0.14, 0.18, '#FFFFFF', 0.25)
$mPlate  = $b.AddMat('#FFD166', 0.20, 0.45)
$b.AddCylinder($mPlate, 0, 0.03, 0, 0.34, 0.30, 0.05, 0, 0, 0, 24)
$b.AddCylinder($mMatcha, 0, 0.26, 0, 0.21, 0.16, 0.38, 0, 0, 0, 24)
$b.AddCylinder($mGlass, 0, 0.28, 0, 0.23, 0.18, 0.44, 0, 0, 0, 24)
$b.AddEllipsoid($mFoam, 0, 0.48, 0, 0.22, 0.11, 0.22)
$b.AddEllipsoid($mPearl, -0.07, 0.56, 0.05, 0.055, 0.055, 0.055)
$b.AddEllipsoid($mPearl,  0.07, 0.55, -0.03, 0.050, 0.050, 0.050)
$b.AddEllipsoid($mMatcha, 0.10, 0.58, 0.07, 0.09, 0.03, 0.05, 0, 0.3, 0.4)
$b.SaveGlb((Join-Path $outDir "drink_matcha_pearl_latte.glb"))

# 8. drink_coral_hibiscus_ade.glb (산호 히비스커스 보석 에이드)
$b = New-Object GlbSocialBuilder
$mGlass = $b.AddMat('#FFE5EC', 0.08, 0.08, '#FF8FA3', 0.18, 0.60)
$mAde   = $b.AddMat('#FF5C77', 0.16, 0.06, '#FF758F', 0.24)
$mStar  = $b.AddMat('#FFD166', 0.18, 0.22, '#FFE066', 0.25)
$mStraw = $b.AddMat('#64DFDF', 0.20, 0.08)
$b.AddCylinder($mGlass, 0, 0.04, 0, 0.18, 0.20, 0.06, 0, 0, 0, 24)
$b.AddCylinder($mGlass, 0, 0.16, 0, 0.045, 0.055, 0.20, 0, 0, 0, 16)
$b.AddCylinder($mAde, 0, 0.42, 0, 0.22, 0.14, 0.36, 0, 0, 0, 24)
$b.AddCylinder($mGlass, 0, 0.43, 0, 0.24, 0.16, 0.40, 0, 0, 0, 24)
$b.AddCylinder($mStraw, -0.07, 0.58, 0, 0.022, 0.022, 0.36, 0, 0, 0.22, 12)
$b.AddStar3D($mStar, 0.20, 0.62, 0.04, 0.13, 0.06, 0.04)
$b.SaveGlb((Join-Path $outDir "drink_coral_hibiscus_ade.glb"))

# 9. drink_yuzu_clam_teapot.glb (따끈한 유자 조개 티팟)
$b = New-Object GlbSocialBuilder
$mTray = $b.AddMat('#C68B59', 0.34, 0.05)
$mPot  = $b.AddMat('#FFF1A8', 0.20, 0.08, '#FFD166', 0.14)
$mGold = $b.AddMat('#FFB703', 0.18, 0.46, '#FFE066', 0.20)
$mCup  = $b.AddMat('#FFFDF7', 0.22, 0.05)
$b.AddCylinder($mTray, 0, 0.03, 0, 0.42, 0.40, 0.06, 0, 0, 0, 28)
$b.AddEllipsoid($mPot, -0.06, 0.24, 0, 0.24, 0.20, 0.22)
$b.AddEllipsoid($mGold, -0.06, 0.45, 0, 0.06, 0.06, 0.06)
$b.AddTorus($mGold, -0.28, 0.25, 0, 0.10, 0.028, 3.14159, 0, 0, 1.5708)
$b.AddCylinder($mGold, 0.16, 0.28, 0, 0.028, 0.05, 0.20, 0, 0, -0.75, 14)
$b.AddCylinder($mCup, 0.22, 0.13, 0.16, 0.10, 0.075, 0.14, 0, 0, 0, 18)
$b.SaveGlb((Join-Path $outDir "drink_yuzu_clam_teapot.glb"))

# 10. drink_mango_cream_parfait.glb (황금 망고 크림 파르페)
$b = New-Object GlbSocialBuilder
$mGlass = $b.AddMat('#FFFDF8', 0.10, 0.08, '#FFE89E', 0.12, 0.62)
$mMango = $b.AddMat('#FFB703', 0.20, 0.06, '#FFD166', 0.22)
$mCream = $b.AddMat('#FFFDF9', 0.22, 0.04)
$mBerry = $b.AddMat('#FF5C77', 0.18, 0.08, '#FF8FA3', 0.22)
$mWafer = $b.AddMat('#D9A066', 0.32, 0.04)
$b.AddCylinder($mGlass, 0, 0.04, 0, 0.18, 0.20, 0.06, 0, 0, 0, 22)
$b.AddCylinder($mMango, 0, 0.28, 0, 0.22, 0.10, 0.36, 0, 0, 0, 24)
$b.AddCylinder($mGlass, 0, 0.29, 0, 0.24, 0.12, 0.40, 0, 0, 0, 24)
$b.AddEllipsoid($mCream, 0, 0.50, 0, 0.21, 0.13, 0.21)
$b.AddRoundedBox($mMango, -0.09, 0.57, 0.07, 0.09, 0.09, 0.09, 0.02)
$b.AddRoundedBox($mMango,  0.09, 0.56, 0.06, 0.09, 0.09, 0.09, 0.02)
$b.AddCylinder($mWafer, 0.10, 0.66, -0.06, 0.028, 0.028, 0.26, 0.2, 0, -0.35, 14)
$b.AddEllipsoid($mBerry, 0, 0.64, 0, 0.065, 0.065, 0.065)
$b.SaveGlb((Join-Path $outDir "drink_mango_cream_parfait.glb"))

# 11. toy_pearl_conch_ocarina.glb (3D 진주 소라 오카리나)
$b = New-Object GlbSocialBuilder
$mShell = $b.AddMat('#FFE5EC', 0.18, 0.12, '#FFB3C6', 0.16)
$mAqua  = $b.AddMat('#72EFDD', 0.18, 0.14, '#48CAE4', 0.24)
$mGold  = $b.AddMat('#FFD166', 0.18, 0.52, '#FFE066', 0.20)
$b.AddEllipsoid($mShell, 0, 0, 0, 0.34, 0.24, 0.22, 0, 0, 0.18)
$b.AddEllipsoid($mAqua, 0.24, 0.06, 0, 0.18, 0.14, 0.14)
$b.AddEllipsoid($mShell, 0.38, 0.10, 0, 0.10, 0.08, 0.08)
$b.AddCylinder($mGold, -0.24, 0.14, 0.05, 0.055, 0.065, 0.16, 0.2, 0, 0.55, 16)
for ($i = 0; $i -lt 4; $i++) {
    $b.AddTorus($mGold, -0.10 + $i * 0.10, 0.08, 0.20, 0.032, 0.012)
}
$b.SaveGlb((Join-Path $outDir "toy_pearl_conch_ocarina.glb"))

# 12. toy_bubble_clam_tambourine.glb (3D 물방울 조개 탬버린)
$b = New-Object GlbSocialBuilder
$mRim   = $b.AddMat('#FF8FA3', 0.20, 0.10, '#FFB3C6', 0.18)
$mDrum  = $b.AddMat('#E0FBFC', 0.16, 0.12, '#90F1EF', 0.26, 0.85)
$mGold  = $b.AddMat('#FFD166', 0.16, 0.58, '#FFE066', 0.26)
$b.AddTorus($mRim, 0, 0, 0, 0.34, 0.065, 5.1, 0, 0, 0.58, 28, 14)
$b.AddCylinder($mDrum, 0, 0, 0, 0.31, 0.31, 0.05, 1.5708, 0, 0, 28)
$b.AddStar3D($mGold, 0, 0, 0.04, 0.15, 0.065, 0.05)
for ($i = 0; $i -lt 5; $i++) {
    $a = 0.85 + $i * 1.12
    $b.AddCylinder($mGold, [Math]::Cos($a) * 0.37, [Math]::Sin($a) * 0.37, 0, 0.065, 0.065, 0.03, 1.5708, 0, 0, 14)
}
$b.SaveGlb((Join-Path $outDir "toy_bubble_clam_tambourine.glb"))

# 13. toy_baby_otter_plush.glb (3D 아기 해달 봉제인형)
$b = New-Object GlbSocialBuilder
$mFur   = $b.AddMat('#C68B59', 0.42, 0.03)
$mCream = $b.AddMat('#FFF3E2', 0.38, 0.03)
$mEye   = $b.AddMat('#1D2D44', 0.14, 0.08)
$mBlush = $b.AddMat('#FF8FA3', 0.26, 0.05, '#FFB3C6', 0.22)
$mShell = $b.AddMat('#FF6B8B', 0.22, 0.10, '#FF9EBB', 0.18)
$b.AddEllipsoid($mFur, 0, -0.14, 0, 0.26, 0.30, 0.22)
$b.AddEllipsoid($mCream, 0, -0.13, 0.08, 0.19, 0.22, 0.16)
$b.AddEllipsoid($mFur, 0, 0.24, 0.02, 0.25, 0.22, 0.22)
$b.AddEllipsoid($mCream, 0, 0.20, 0.12, 0.17, 0.13, 0.13)
$b.AddEllipsoid($mFur, -0.21, 0.38, 0, 0.07, 0.07, 0.05)
$b.AddEllipsoid($mFur,  0.21, 0.38, 0, 0.07, 0.07, 0.05)
$b.AddEllipsoid($mEye, -0.09, 0.26, 0.22, 0.032, 0.036, 0.02)
$b.AddEllipsoid($mEye,  0.09, 0.26, 0.22, 0.032, 0.036, 0.02)
$b.AddEllipsoid($mEye,  0.00, 0.21, 0.24, 0.042, 0.030, 0.025)
$b.AddEllipsoid($mBlush, -0.15, 0.21, 0.20, 0.045, 0.030, 0.02)
$b.AddEllipsoid($mBlush,  0.15, 0.21, 0.20, 0.045, 0.030, 0.02)
$b.AddEllipsoid($mFur, -0.18, -0.08, 0.16, 0.08, 0.07, 0.09)
$b.AddEllipsoid($mFur,  0.18, -0.08, 0.16, 0.08, 0.07, 0.09)
$b.AddEllipsoid($mShell, 0, -0.09, 0.23, 0.11, 0.10, 0.05)
$b.AddEllipsoid($mFur, -0.13, -0.40, 0.08, 0.09, 0.07, 0.11)
$b.AddEllipsoid($mFur,  0.13, -0.40, 0.08, 0.09, 0.07, 0.11)
$b.SaveGlb((Join-Path $outDir "toy_baby_otter_plush.glb"))

# 14. carriage_golden_seahorse_chest.glb (황금 해마 마차 & 진주 보물함)
$b = New-Object GlbSocialBuilder
$mGold  = $b.AddMat('#FFD166', 0.18, 0.58, '#FFE066', 0.26)
$mCoral = $b.AddMat('#FF758F', 0.22, 0.14, '#FF9EBB', 0.18)
$mAqua  = $b.AddMat('#56CFE1', 0.18, 0.16, '#72EFDD', 0.28)
$mPearl = $b.AddMat('#FFFDF9', 0.16, 0.14, '#E0FBFC', 0.24)
# 앞쪽 황금 해마 조각상
$b.AddEllipsoid($mGold, 0, 0.62, 0.78, 0.18, 0.30, 0.22, 0.2, 0, 0)
$b.AddEllipsoid($mGold, 0, 0.96, 0.86, 0.15, 0.16, 0.20)
$b.AddCylinder($mGold, 0, 0.94, 1.06, 0.04, 0.07, 0.22, 1.5708, 0, 0, 14)
$b.AddTorus($mGold, 0, 0.28, 0.68, 0.14, 0.05, 4.5, 0, 1.5708, 0)
$b.AddStar3D($mAqua, 0, 1.14, 0.84, 0.12, 0.05, 0.04, 0, 1.5708, 0)
# 뒤쪽 산호 마차 & 보물상자
$b.AddRoundedBox($mCoral, 0, 0.34, -0.18, 0.92, 0.20, 1.02, 0.08)
$b.AddRoundedBox($mPearl, 0, 0.62, -0.20, 0.72, 0.42, 0.62, 0.10)
$b.AddCylinder($mGold, 0, 0.84, -0.20, 0.31, 0.31, 0.74, 0, 0, 1.5708, 22)
$b.AddRoundedBox($mAqua, 0, 0.74, 0.13, 0.18, 0.20, 0.08, 0.03)
for ($sx = -1; $sx -le 1; $sx += 2) {
    foreach ($sz in @(-0.52, 0.16)) {
        $b.AddTorus($mGold, $sx * 0.50, 0.24, $sz, 0.22, 0.045, 6.28318, 0, 1.5708, 0, 22, 10)
    }
}
$b.AddCylinder($mGold, -0.24, 0.48, 0.35, 0.025, 0.025, 0.72, 1.35, 0, 0, 12)
$b.AddCylinder($mGold,  0.24, 0.48, 0.35, 0.025, 0.025, 0.72, 1.35, 0, 0, 12)
$b.SaveGlb((Join-Path $outDir "carriage_golden_seahorse_chest.glb"))

Write-Host "Successfully built 14 Aquaria Social 3D .glb models in $outDir"
