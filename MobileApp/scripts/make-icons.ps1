# Draws the app icon, adaptive-icon layers and splash graphic into assets/ (run: powershell -File scripts/make-icons.ps1)
Add-Type -AssemblyName System.Drawing
$out = Join-Path (Split-Path $PSScriptRoot -Parent) 'assets'
$S = 1024

function Pt($x, $y, $k, $ox) { New-Object System.Drawing.PointF(($ox + $x * $k), ($ox + ($y + 6) * $k)) }

# The symbol (open book + star) lives in a 100x100 box; $k scales it and $ox moves it.
function Draw-Symbol($g, $k, $ox, $book, $star, $spine) {
  $bb = New-Object System.Drawing.SolidBrush($book)
  $sb = New-Object System.Drawing.SolidBrush($star)
  $left  = @((Pt 48 74 $k $ox), (Pt 10 63 $k $ox), (Pt 10 33 $k $ox), (Pt 48 44 $k $ox))
  $right = @((Pt 52 74 $k $ox), (Pt 90 63 $k $ox), (Pt 90 33 $k $ox), (Pt 52 44 $k $ox))
  $g.FillPolygon($bb, $left)
  $g.FillPolygon($bb, $right)
  if ($spine) {
    $pen = New-Object System.Drawing.Pen($spine, [single](2.2 * $k))
    foreach ($y in 50, 57) {
      $g.DrawLine($pen, (Pt 17 ($y - 8) $k $ox), (Pt 42 ($y + 0) $k $ox))
      $g.DrawLine($pen, (Pt 83 ($y - 8) $k $ox), (Pt 58 ($y + 0) $k $ox))
    }
  }
  # five-point star above the book
  $cx = 50; $cy = 20; $outer = 15; $inner = 6.5
  $pts = @()
  for ($i = 0; $i -lt 10; $i++) {
    $ang = [math]::PI / 2 * -1 + $i * [math]::PI / 5
    $rad = if ($i % 2 -eq 0) { $outer } else { $inner }
    $pts += (Pt ($cx + $rad * [math]::Cos($ang)) ($cy + $rad * [math]::Sin($ang)) $k $ox)
  }
  $g.FillPolygon($sb, $pts)
}

function New-Canvas() {
  $bmp = New-Object System.Drawing.Bitmap($S, $S, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.Clear([System.Drawing.Color]::Transparent)
  return @($bmp, $g)
}

function Save($bmp, $g, $name) { $g.Dispose(); $bmp.Save((Join-Path $out $name), [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose() }

$top = [System.Drawing.Color]::FromArgb(255, 24, 181, 138)
$bottom = [System.Drawing.Color]::FromArgb(255, 11, 107, 80)
$white = [System.Drawing.Color]::White
$gold = [System.Drawing.Color]::FromArgb(255, 255, 201, 51)
$ink = [System.Drawing.Color]::FromArgb(255, 15, 128, 98)
$rect = New-Object System.Drawing.Rectangle(0, 0, $S, $S)

function Gradient($g) {
  $br = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $top, $bottom, 55)
  $g.FillRectangle($br, $rect)
}

# icon.png: gradient square with the symbol
$c = New-Canvas; Gradient $c[1]; Draw-Symbol $c[1] 8.6 82 $white $gold $ink; Save $c[0] $c[1] 'icon.png'
# adaptive layers: the symbol stays inside the central safe zone
$c = New-Canvas; Draw-Symbol $c[1] 6.4 192 $white $gold $ink; Save $c[0] $c[1] 'android-icon-foreground.png'
$c = New-Canvas; Gradient $c[1]; Save $c[0] $c[1] 'android-icon-background.png'
$c = New-Canvas; Draw-Symbol $c[1] 6.4 192 $white $white $null; Save $c[0] $c[1] 'android-icon-monochrome.png'
# splash graphic (white symbol on the purple splash background)
$c = New-Canvas; Draw-Symbol $c[1] 9.6 32 $white $gold $ink; Save $c[0] $c[1] 'splash-icon.png'
# favicon
$c = New-Canvas; Gradient $c[1]; Draw-Symbol $c[1] 8.6 82 $white $gold $ink; Save $c[0] $c[1] 'favicon.png'
