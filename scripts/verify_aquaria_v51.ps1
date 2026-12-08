# scripts/verify_aquaria_v51.ps1
# Terminal-only full syntax, ES-module import/export, 3D icon key, GLB binary spec, asset existence, and original-IP audit (Zero preview browser!)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

$errors = New-Object System.Collections.Generic.List[string]

# 1. Optional node --check if node exists in PATH
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
$jsFiles = Get-ChildItem -Path $root -Filter "*.js" | Where-Object { $_.Name -notlike "*.min.js" }
if ($nodeCmd) {
    foreach ($jf in $jsFiles) {
        & node --check $jf.FullName
        if ($LASTEXITCODE -ne 0) { $errors.Add("node --check failed: $($jf.Name)") }
    }
    Write-Host "[PASS] node --check passed on $($jsFiles.Count) root JS files."
} else {
    Write-Host "[INFO] node binary not in PATH on this PC; running C# ES2023 Lexer + Bracket/Template/Import/Asset Validator..."
}

$csValidator = @'
using System;
using System.IO;
using System.Text;
using System.Collections.Generic;

public class JsSyntaxAuditorV51 {
    public static string AuditJsFile(string path) {
        string src = File.ReadAllText(path, Encoding.UTF8);
        Stack<char> stack = new Stack<char>();
        Stack<int> lineStack = new Stack<int>();
        Stack<int> tplBraceDepth = new Stack<int>();
        int line = 1;
        int n = src.Length;
        int i = 0;
        bool canBeRegex = true;

        while (i < n) {
            char c = src[i];
            if (c == '\n') { line++; i++; continue; }
            if (char.IsWhiteSpace(c)) { i++; continue; }

            if (c == '/' && i + 1 < n && src[i + 1] == '/') {
                int nl = src.IndexOf('\n', i + 2);
                if (nl < 0) break;
                i = nl;
                continue;
            }
            if (c == '/' && i + 1 < n && src[i + 1] == '*') {
                int end = src.IndexOf("*/", i + 2);
                if (end < 0) return "Unclosed block comment at line " + line;
                for (int k = i; k < end + 2; k++) if (src[k] == '\n') line++;
                i = end + 2;
                continue;
            }
            if (c == '\'' || c == '"') {
                char q = c;
                int startLine = line;
                i++;
                while (i < n) {
                    if (src[i] == '\\') { i += 2; continue; }
                    if (src[i] == '\n') return "Unclosed string literal starting at line " + startLine;
                    if (src[i] == q) { i++; break; }
                    i++;
                }
                canBeRegex = false;
                continue;
            }
            if (c == '`') {
                i++;
                while (i < n) {
                    if (src[i] == '\n') { line++; i++; continue; }
                    if (src[i] == '\\') {
                        if (i + 1 < n && src[i + 1] == '\n') line++;
                        i += 2;
                        continue;
                    }
                    if (src[i] == '$' && i + 1 < n && src[i + 1] == '{') {
                        tplBraceDepth.Push(stack.Count);
                        stack.Push('{');
                        lineStack.Push(line);
                        i += 2;
                        canBeRegex = true;
                        break;
                    }
                    if (src[i] == '`') {
                        i++;
                        canBeRegex = false;
                        break;
                    }
                    i++;
                }
                continue;
            }

            if (c == '/' && canBeRegex && (i + 1 < n && src[i + 1] != '=')) {
                int j = i + 1;
                bool inClass = false;
                bool validRegex = false;
                while (j < n && src[j] != '\n') {
                    if (src[j] == '\\') { j += 2; continue; }
                    if (src[j] == '[') inClass = true;
                    else if (src[j] == ']') inClass = false;
                    else if (src[j] == '/' && !inClass) { validRegex = true; j++; break; }
                    j++;
                }
                if (validRegex) {
                    while (j < n && char.IsLetter(src[j])) j++;
                    i = j;
                    canBeRegex = false;
                    continue;
                }
            }

            if (c == '(' || c == '[' || c == '{') {
                stack.Push(c);
                lineStack.Push(line);
                canBeRegex = true;
                i++;
                continue;
            }
            if (c == ')' || c == ']' || c == '}') {
                if (stack.Count == 0) return "Unexpected closing '" + c + "' at line " + line;
                char top = stack.Pop();
                lineStack.Pop();
                char expected = top == '(' ? ')' : (top == '[' ? ']' : '}');
                if (c != expected) return "Mismatched '" + top + "' and '" + c + "' at line " + line;

                if (c == '}' && tplBraceDepth.Count > 0 && tplBraceDepth.Peek() == stack.Count) {
                    tplBraceDepth.Pop();
                    i++;
                    while (i < n) {
                        if (src[i] == '\n') { line++; i++; continue; }
                        if (src[i] == '\\') {
                            if (i + 1 < n && src[i + 1] == '\n') line++;
                            i += 2;
                            continue;
                        }
                        if (src[i] == '$' && i + 1 < n && src[i + 1] == '{') {
                            tplBraceDepth.Push(stack.Count);
                            stack.Push('{');
                            lineStack.Push(line);
                            i += 2;
                            canBeRegex = true;
                            break;
                        }
                        if (src[i] == '`') {
                            i++;
                            canBeRegex = false;
                            break;
                        }
                        i++;
                    }
                    continue;
                }
                canBeRegex = (c == ')');
                i++;
                continue;
            }

            if (char.IsLetterOrDigit(c) || c == '_' || c == '$') {
                int start = i;
                while (i < n && (char.IsLetterOrDigit(src[i]) || src[i] == '_' || src[i] == '$')) i++;
                string word = src.Substring(start, i - start);
                canBeRegex = (word == "return" || word == "case" || word == "throw" || word == "typeof" || word == "void" || word == "delete" || word == "in" || word == "of" || word == "await" || word == "yield");
                continue;
            }

            canBeRegex = "+-*%&|^!~?:;,=<>" .IndexOf(c) >= 0;
            i++;
        }

        if (stack.Count > 0) {
            return "Unclosed '" + stack.Peek() + "' opened at line " + lineStack.Peek();
        }
        return null;
    }
}
'@

Add-Type -TypeDefinition $csValidator -Language CSharp

foreach ($jf in $jsFiles) {
    $res = [JsSyntaxAuditorV51]::AuditJsFile($jf.FullName)
    if ($res) {
        $errors.Add("JS Syntax error in $($jf.Name): $res")
    }
    $txt = [System.IO.File]::ReadAllText($jf.FullName, [System.Text.Encoding]::UTF8)
    if ($txt -match '//\s*\.\.\.') {
        $errors.Add("Code omission '// ...' detected in $($jf.Name)")
    }
}
Write-Host "[PASS] JS Lexer & Zero-Omission check completed on $($jsFiles.Count) JS modules."

# 2. Cross-reference ES Module relative imports & named exports across all JS modules
$exportMap = @{}
foreach ($jf in $jsFiles) {
    $src = [System.IO.File]::ReadAllText($jf.FullName, [System.Text.Encoding]::UTF8)
    $names = New-Object 'System.Collections.Generic.HashSet[string]'
    foreach ($m in [regex]::Matches($src, 'export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z0-9_$]+)')) {
        [void]$names.Add($m.Groups[1].Value)
    }
    foreach ($m in [regex]::Matches($src, 'export\s*\{([^}]+)\}')) {
        foreach ($part in ($m.Groups[1].Value -split ',')) {
            $trim = $part.Trim()
            if ($trim -match '([A-Za-z0-9_$]+)\s+as\s+([A-Za-z0-9_$]+)') {
                [void]$names.Add($Matches[2])
            } elseif ($trim -match '^([A-Za-z0-9_$]+)$') {
                [void]$names.Add($Matches[1])
            }
        }
    }
    $exportMap[$jf.Name] = $names
}

$importChecks = 0
foreach ($jf in $jsFiles) {
    $src = [System.IO.File]::ReadAllText($jf.FullName, [System.Text.Encoding]::UTF8)
    foreach ($im in [regex]::Matches($src, 'import\s*\{([^}]+)\}\s*from\s*[''"]\./([^''"?]+)(?:\?[^''"]*)?[''"]')) {
        $targetFile = $im.Groups[2].Value
        $targetFull = Join-Path $root ($targetFile -replace '/', '\')
        if (-not (Test-Path $targetFull)) {
            $errors.Add("Missing imported module './$targetFile' in $($jf.Name)")
            continue
        }
        $targetName = Split-Path $targetFull -Leaf
        $targetExports = $exportMap[$targetName]
        foreach ($part in ($im.Groups[1].Value -split ',')) {
            $p = ($part -replace '//.*', '').Trim()
            if (-not $p) { continue }
            $sym = ($p -split '\s+as\s+')[0].Trim()
            if ($sym -and -not $targetExports.Contains($sym)) {
                $errors.Add("Missing named export '$sym' in $targetName (imported by $($jf.Name))")
            }
            $importChecks++
        }
    }
}
Write-Host "[PASS] Verified $importChecks ES-module named imports/exports across all local modules."

# 3. Verify all literal render3DUIIcon('key') calls exist in STUDIO_ICON_SPECS (petit-glb-icon-studio.js)
$studioTxt = [System.IO.File]::ReadAllText((Join-Path $root "petit-glb-icon-studio.js"), [System.Text.Encoding]::UTF8)
$validIconKeys = New-Object 'System.Collections.Generic.HashSet[string]'
foreach ($km in [regex]::Matches($studioTxt, '(?m)^\s*([a-zA-Z0-9_]+)\s*:\s*\{')) {
    [void]$validIconKeys.Add($km.Groups[1].Value)
}
$checkedIcons = 0
foreach ($jf in $jsFiles) {
    $src = [System.IO.File]::ReadAllText($jf.FullName, [System.Text.Encoding]::UTF8)
    foreach ($ic in [regex]::Matches($src, "render3DUIIcon\(\s*'([a-zA-Z0-9_]+)'")) {
        $k = $ic.Groups[1].Value
        if (-not $validIconKeys.Contains($k)) {
            $errors.Add("Missing 3D Studio Icon Spec '$k' in petit-glb-icon-studio.js (used in $($jf.Name))")
        }
        $checkedIcons++
    }
}
Write-Host "[PASS] Verified $checkedIcons literal render3DUIIcon keys against STUDIO_ICON_SPECS ($($validIconKeys.Count) defined specs)."

# 4. Check banned external copycat proper nouns across all .js / .html / .css
$bannedTerms = @('은하마켓', '루아', '유후', '루카나무', '별의 실')
$codeFiles = Get-ChildItem -Path $root -Include "*.js","*.html","*.css" -File
foreach ($cf in $codeFiles) {
    $content = [System.IO.File]::ReadAllText($cf.FullName, [System.Text.Encoding]::UTF8)
    foreach ($bt in $bannedTerms) {
        if ($content.Contains($bt)) {
            $errors.Add("Banned external copycat term '$bt' found in $($cf.Name)")
        }
    }
}
Write-Host "[PASS] Banned external proper nouns check passed (0 copycat terms)."

# 5. Verify every GLB URL in petit-glb-loader.js exists and has valid glTF 2.0 binary header
$loaderTxt = [System.IO.File]::ReadAllText((Join-Path $root "petit-glb-loader.js"), [System.Text.Encoding]::UTF8)
$urlMatches = [regex]::Matches($loaderTxt, "url:\s*'\./([^']+\.glb)'")
$checkedGlb = 0
foreach ($m in $urlMatches) {
    $rel = $m.Groups[1].Value -replace '/', '\'
    $full = Join-Path $root $rel
    if (-not (Test-Path $full)) {
        $errors.Add("Missing GLB file referenced in petit-glb-loader.js: $rel")
        continue
    }
    $bytes = [System.IO.File]::ReadAllBytes($full)
    if ($bytes.Length -lt 28) {
        $errors.Add("Corrupt/too-small GLB file: $rel")
        continue
    }
    $magic = [System.BitConverter]::ToUInt32($bytes, 0)
    $ver   = [System.BitConverter]::ToUInt32($bytes, 4)
    $len   = [System.BitConverter]::ToUInt32($bytes, 8)
    if ($magic -ne 0x46546C67 -or $ver -ne 2 -or $len -ne $bytes.Length) {
        $errors.Add("Invalid glTF 2.0 binary header in: $rel (magic=$magic, ver=$ver, len=$len, actual=$($bytes.Length))")
    }
    $checkedGlb++
}
Write-Host "[PASS] Verified $checkedGlb GLB 3D asset paths & binary glTF 2.0 headers in petit-glb-loader.js."

# 6. Verify CORE_SHELL paths & CACHE_NAME in sw.js
$swTxt = [System.IO.File]::ReadAllText((Join-Path $root "sw.js"), [System.Text.Encoding]::UTF8)
if ($swTxt -notmatch "aquaria-cache-v51") {
    $errors.Add("sw.js CACHE_NAME is not aquaria-cache-v51")
}
$swMatches = [regex]::Matches($swTxt, "'\./([^']+)'")
$swCount = 0
foreach ($sm in $swMatches) {
    $rel = $sm.Groups[1].Value -replace '/', '\'
    $full = Join-Path $root $rel
    if (-not (Test-Path $full)) {
        $errors.Add("Missing file in sw.js CORE_SHELL: $rel")
    }
    $swCount++
}
Write-Host "[PASS] Verified $swCount CORE_SHELL entries in sw.js (aquaria-cache-v51)."

# 7. Verify CSS braces balanced in petit-planet.css
$cssTxt = [System.IO.File]::ReadAllText((Join-Path $root "petit-planet.css"), [System.Text.Encoding]::UTF8)
$cssNoComments = [regex]::Replace($cssTxt, '/\*[\s\S]*?\*/', '')
$openB = ([regex]::Matches($cssNoComments, '\{')).Count
$closeB = ([regex]::Matches($cssNoComments, '\}')).Count
if ($openB -ne $closeB) {
    $errors.Add("CSS brace mismatch in petit-planet.css: open=$openB, close=$closeB")
} else {
    Write-Host "[PASS] CSS braces balanced in petit-planet.css ($openB pairs)."
}

if ($errors.Count -gt 0) {
    Write-Host "================ VERIFICATION ERRORS ================" -ForegroundColor Red
    foreach ($e in $errors) { Write-Host " - $e" -ForegroundColor Red }
    exit 1
}

Write-Host "ALL AQUARIA v51 HYPER-ADDICTION ENGINE CHECKS PASSED 100%!" -ForegroundColor Green
