param(
    [string]$Url = "http://localhost:8080",
    [string]$Username = "",
    [string]$Password = "",
    [string]$Bundle = "$PSScriptRoot\news_bundle.zip"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $Bundle)) {
    Write-Host "[LOI] Khong tim thay file: $Bundle" -ForegroundColor Red
    exit 1
}

if ([string]::IsNullOrWhiteSpace($Username)) {
    $Username = Read-Host "Nhap tai khoan CMS (vd: admin)"
}
if ([string]::IsNullOrWhiteSpace($Password)) {
    $secPass = Read-Host "Nhap mat khau CMS" -AsSecureString
    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPass)
    $Password = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
}

$Url = $Url.TrimEnd("/")

# 1. Extract bundle
$tempDir = Join-Path $env:TEMP ("portal_news_import_" + [guid]::NewGuid().ToString("N"))
Expand-Archive -Path $Bundle -DestinationPath $tempDir -Force
Write-Host "[1/4] Da giai nen $Bundle" -ForegroundColor Cyan

$articlesPath = Join-Path $tempDir "articles.json"
$articles = Get-Content -Path $articlesPath -Raw -Encoding UTF8 | ConvertFrom-Json

# 2. Login to CMS
$loginBody = @{ username = $Username; password = $Password } | ConvertTo-Json
$loginResp = Invoke-RestMethod -Uri "$Url/api/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
$token = $loginResp.token
if ([string]::IsNullOrWhiteSpace($token)) {
    Write-Host "[LOI] Dang nhap that bai." -ForegroundColor Red
    exit 1
}
$authHeaders = @{ Authorization = "Bearer $token" }
Write-Host "[2/4] Dang nhap thanh cong!" -ForegroundColor Green

# 3. Load categories map (slug -> id, name)
$cats = Invoke-RestMethod -Uri "$Url/api/cms/categories" -Method Get -Headers $authHeaders
$catMap = @{}
foreach ($c in $cats) {
    $catMap[$c.slug] = $c
}
Write-Host "[3/4] Da tai $($cats.Count) chuyen muc tu server." -ForegroundColor Cyan

# Prepare HttpClient for multipart image upload
Add-Type -AssemblyName System.Net.Http
$httpClient = New-Object System.Net.Http.HttpClient
$httpClient.DefaultRequestHeaders.Authorization = New-Object System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", $token)

function Upload-LocalImage([string]$filePath) {
    if (-not (Test-Path $filePath)) { return "" }
    $multipart = New-Object System.Net.Http.MultipartFormDataContent
    $fileStream = [System.IO.File]::OpenRead($filePath)
    $fileContent = New-Object System.Net.Http.StreamContent($fileStream)
    $fileName = [System.IO.Path]::GetFileName($filePath)
    $multipart.Add($fileContent, "file", $fileName)
    $resp = $httpClient.PostAsync("$Url/api/cms/upload?category=articles", $multipart).Result
    $fileStream.Dispose()
    if (-not $resp.IsSuccessStatusCode) { return "" }
    $json = $resp.Content.ReadAsStringAsync().Result | ConvertFrom-Json
    return $json.url
}

# 4. Upload images & create articles
$okCount = 0
$skipCount = 0
foreach ($art in $articles) {
    $cat = $catMap[$art.category_slug]
    if ($null -eq $cat) {
        Write-Host "  [BO QUA] Chua co chuyen muc slug '$($art.category_slug)' tren server: $($art.title)" -ForegroundColor Yellow
        $skipCount++
        continue
    }

    $content = $art.content
    $thumbUrl = ""

    # Replace {{IMG:filename}} in thumbnail_placeholder
    if ($art.thumbnail_placeholder -match '\{\{IMG:([^}]+)\}\}') {
        $imgFile = Join-Path $tempDir ("images\" + $matches[1])
        $thumbUrl = Upload-LocalImage $imgFile
    }

    # Replace {{IMG:filename}} in content
    $matchesList = [regex]::Matches($content, '\{\{IMG:([^}]+)\}\}')
    $uploadedCache = @{}
    foreach ($m in $matchesList) {
        $fname = $m.Groups[1].Value
        if (-not $uploadedCache.ContainsKey($fname)) {
            $imgFile = Join-Path $tempDir ("images\" + $fname)
            $uploadedCache[$fname] = Upload-LocalImage $imgFile
        }
        $content = $content.Replace("{{IMG:$fname}}", $uploadedCache[$fname])
    }

    $payload = @{
        title         = $art.title
        sapo          = $art.sapo
        content       = $content
        thumbnail_url = $thumbUrl
        category_id   = [int]$cat.id
        category_name = $cat.name
        category_slug = $cat.slug
        status        = "published"
        published_at  = $art.published_at
    } | ConvertTo-Json -Depth 5

    try {
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
        $null = Invoke-RestMethod -Uri "$Url/api/cms/articles" -Method Post -Headers $authHeaders -ContentType "application/json; charset=utf-8" -Body $bytes
        $okCount++
        Write-Host "  [OK $okCount] [$($cat.slug)] $($art.title)" -ForegroundColor Green
    } catch {
        Write-Host "  [LOI] $($art.title): $_" -ForegroundColor Red
    }
}

$httpClient.Dispose()
Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "`n[HOAN TAT] Da dang $okCount bai viet (bo qua $skipCount bai)." -ForegroundColor Cyan
