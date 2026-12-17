# Tải bộ giọng đọc AI Tiếng Việt offline (Piper TTS + vi_VN-vais1000-medium) cho Windows Server 2019.
# Chạy script này trên máy có Internet, sau đó chép thư mục .\tts đặt cạnh file PortalSuDoan.exe trên server LAN.

param(
  [string]$TtsDir = (Join-Path $PSScriptRoot "..\tts")
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $TtsDir | Out-Null
$TtsDir = (Resolve-Path $TtsDir).Path

$PiperZipUrl = "https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_windows_amd64.zip"
$ModelBase   = "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/vi/vi_VN/vais1000/medium"

$PiperZip  = Join-Path $TtsDir "piper_windows_amd64.zip"
$ModelOnnx = Join-Path $TtsDir "vi_VN-vais1000-medium.onnx"
$ModelJson = Join-Path $TtsDir "vi_VN-vais1000-medium.onnx.json"

Write-Host "[1/3] Dang tai Piper TTS cho Windows x64..."
if (-not (Test-Path (Join-Path $TtsDir "piper\piper.exe"))) {
  Invoke-WebRequest -Uri $PiperZipUrl -OutFile $PiperZip
  Expand-Archive -Path $PiperZip -DestinationPath $TtsDir -Force
  Remove-Item $PiperZip -Force
} else {
  Write-Host "      Da co san piper.exe"
}

Write-Host "[2/3] Dang tai mo hinh giong Tieng Viet (vi_VN-vais1000-medium.onnx)..."
if (-not (Test-Path $ModelOnnx)) {
  Invoke-WebRequest -Uri "$ModelBase/vi_VN-vais1000-medium.onnx" -OutFile $ModelOnnx
} else {
  Write-Host "      Da co san vi_VN-vais1000-medium.onnx"
}

Write-Host "[3/3] Dang tai file cau hinh mo hinh..."
if (-not (Test-Path $ModelJson)) {
  Invoke-WebRequest -Uri "$ModelBase/vi_VN-vais1000-medium.onnx.json" -OutFile $ModelJson
} else {
  Write-Host "      Da co san vi_VN-vais1000-medium.onnx.json"
}

Write-Host ""
Write-Host "Hoan tat! Hay chep thu muc '$TtsDir' dat cung cap voi PortalSuDoan.exe tren Windows Server 2019."
