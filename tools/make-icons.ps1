# Generuje ikonę OGARNIJSIE: ciemnozielony kafel i lodowy płatek śniegu.
# Uruchom z folderu projektu:
#   powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1
param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$buildDir = Join-Path $Root 'build'
$assetsDir = Join-Path $Root 'src\assets'
$icoDir = Join-Path $buildDir 'ico'
New-Item -ItemType Directory -Force -Path $buildDir, $assetsDir, $icoDir | Out-Null

$bgColor = [System.Drawing.ColorTranslator]::FromHtml('#123B2F')
$borderColor = [System.Drawing.ColorTranslator]::FromHtml('#0B2A21')
$snowColor = [System.Drawing.ColorTranslator]::FromHtml('#EAF6FF')
$goldColor = [System.Drawing.ColorTranslator]::FromHtml('#D9A441')
$redColor = [System.Drawing.ColorTranslator]::FromHtml('#C8404A')

function New-RoundedPath([single]$size, [single]$radius) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $radius * 2
  $path.AddArc(0, 0, $d, $d, 180, 90)
  $path.AddArc($size - $d, 0, $d, $d, 270, 90)
  $path.AddArc($size - $d, $size - $d, $d, $d, 0, 90)
  $path.AddArc(0, $size - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-Snowflake([System.Drawing.Graphics]$g, [single]$cx, [single]$cy, [single]$arm, [single]$stroke, [bool]$branches) {
  $pen = New-Object System.Drawing.Pen($snowColor, $stroke)
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

  for ($i = 0; $i -lt 6; $i++) {
    $angle = (-90 + $i * 60) * [Math]::PI / 180
    $x = $cx + [Math]::Cos($angle) * $arm
    $y = $cy + [Math]::Sin($angle) * $arm
    $g.DrawLine($pen, $cx, $cy, $x, $y)

    if ($branches) {
      foreach ($t in @(0.56, 0.80)) {
        $bx = $cx + [Math]::Cos($angle) * $arm * $t
        $by = $cy + [Math]::Sin($angle) * $arm * $t
        $branchLength = $arm * 0.21
        foreach ($delta in @(-36, 36)) {
          $branchAngle = $angle + ($delta * [Math]::PI / 180)
          $ex = $bx + [Math]::Cos($branchAngle) * $branchLength
          $ey = $by + [Math]::Sin($branchAngle) * $branchLength
          $g.DrawLine($pen, $bx, $by, $ex, $ey)
        }
      }
    }
  }

  $pen.Dispose()
}

function New-IconBitmap([int]$size, [bool]$maskable, [bool]$branches) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

  $bgBrush = New-Object System.Drawing.SolidBrush($bgColor)
  if ($maskable) {
    $g.FillRectangle($bgBrush, 0, 0, $size, $size)
    $arm = $size * 0.30
  } else {
    $g.Clear([System.Drawing.Color]::Transparent)
    $radius = [single]($size * 0.22)
    $path = New-RoundedPath $size $radius
    $g.FillPath($bgBrush, $path)

    $borderPen = New-Object System.Drawing.Pen($borderColor, [single][Math]::Max(1, $size * 0.007))
    $g.DrawPath($borderPen, $path)
    $borderPen.Dispose()
    $path.Dispose()
    $arm = $size * 0.33
  }
  $bgBrush.Dispose()

  $stroke = [single][Math]::Max(1.0, $size * 0.034)
  Draw-Snowflake $g ($size / 2) ($size / 2) $arm $stroke $branches

  $center = $size / 2
  $goldRadius = [single]($arm * 0.14)
  $goldBrush = New-Object System.Drawing.SolidBrush($goldColor)
  $g.FillEllipse($goldBrush, $center - $goldRadius, $center - $goldRadius, $goldRadius * 2, $goldRadius * 2)
  $goldBrush.Dispose()

  $redRadius = [single]($arm * 0.06)
  $redBrush = New-Object System.Drawing.SolidBrush($redColor)
  $g.FillEllipse($redBrush, $center - $redRadius, $center - $redRadius, $redRadius * 2, $redRadius * 2)
  $redBrush.Dispose()

  $g.Dispose()
  return $bmp
}

function Save-Icon([int]$size, [string]$path, [bool]$maskable, [bool]$branches) {
  $bmp = New-IconBitmap $size $maskable $branches
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Output "  $path"
}

Write-Output 'Generuję ikony OGARNIJSIE...'

Save-Icon 512 (Join-Path $buildDir 'icon.png') $false $true
Save-Icon 512 (Join-Path $assetsDir 'icon-512.png') $false $true
Save-Icon 192 (Join-Path $assetsDir 'icon-192.png') $false $true
Save-Icon 180 (Join-Path $assetsDir 'apple-touch-icon-180.png') $false $true
Save-Icon 512 (Join-Path $assetsDir 'logo.png') $false $true
Save-Icon 512 (Join-Path $assetsDir 'icon-maskable-512.png') $true $true

foreach ($size in @(16, 24, 32, 48, 64, 128, 256)) {
  $branches = $size -ge 64
  Save-Icon $size (Join-Path $icoDir "icon-$size.png") $false $branches
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  throw 'Nie znaleziono Node.js. Uruchom npm install i ponów.'
}
& node (Join-Path $Root 'tools\make-ico.js') $icoDir (Join-Path $buildDir 'icon.ico')
if ($LASTEXITCODE -ne 0) { throw 'Nie udało się złożyć pliku ICO.' }

Write-Output 'Gotowe: build\icon.png, build\icon.ico i ikony PWA.'
