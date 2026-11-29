<#
  Gera as imagens de uma pista a partir da arte padrão (1600x1600) da Formula Raceboard:
    public/tracks/<slug>.png       traçado em branco com fundo transparente
    public/tracks/<slug>-logo.png  logo da pista (recorte do quadro superior direito)

  Uso (PowerShell, na raiz do projeto):
    .\scripts\track-images.ps1 -Source docs\embark-kart-eletric.png -Slug embark-kart-eletric
#>
param(
  [Parameter(Mandatory)] [string]$Source,
  [Parameter(Mandatory)] [string]$Slug
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class TrackImg {
  // mode "track": traçado escuro sobre fundo cinza -> branco com transparência; "logo": recorte aparando o cinza
  public static string Run(string src, int x, int y, int w, int h, string mode, string dst, int pad, int maxW) {
    using (var full = new Bitmap(src)) {
      double k = full.Width / 1600.0; // arte em outra resolução, mesmo layout
      var area = new Rectangle((int)(x * k), (int)(y * k), (int)(w * k), (int)(h * k));
      using (var crop = full.Clone(area, PixelFormat.Format32bppArgb)) {
        w = crop.Width; h = crop.Height;
        var data = crop.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        var buf = new byte[data.Stride * h];
        Marshal.Copy(data.Scan0, buf, 0, buf.Length);
        int minX = w, minY = h, maxX = -1, maxY = -1;
        for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) {
          int o = j * data.Stride + i * 4;
          bool keep;
          if (mode == "track") {
            int l = (buf[o + 2] * 299 + buf[o + 1] * 587 + buf[o] * 114) / 1000;
            int a = Math.Max(0, Math.Min(255, (135 - l) * 255 / 105));
            buf[o] = 247; buf[o + 1] = 245; buf[o + 2] = 245; buf[o + 3] = (byte)a;
            keep = a > 24;
          } else {
            // logo: apara a moldura cinza (~#9b9b9b) ao redor
            keep = Math.Abs(buf[o + 2] - 155) + Math.Abs(buf[o + 1] - 155) + Math.Abs(buf[o] - 155) > 45;
          }
          if (keep) { if (i < minX) minX = i; if (i > maxX) maxX = i; if (j < minY) minY = j; if (j > maxY) maxY = j; }
        }
        Marshal.Copy(buf, 0, data.Scan0, buf.Length);
        crop.UnlockBits(data);
        if (mode != "track") pad = 0;
        if (maxX < 0) { minX = 0; minY = 0; maxX = w - 1; maxY = h - 1; }
        var r = new Rectangle(Math.Max(0, minX - pad), Math.Max(0, minY - pad), 0, 0);
        r.Width = Math.Min(w, maxX + pad + 1) - r.X;
        r.Height = Math.Min(h, maxY + pad + 1) - r.Y;
        using (var trimmed = crop.Clone(r, PixelFormat.Format32bppArgb)) {
          int ow = Math.Min(maxW, trimmed.Width);
          int oh = (int)Math.Round(trimmed.Height * (double)ow / trimmed.Width);
          using (var outBmp = new Bitmap(ow, oh, PixelFormat.Format32bppArgb))
          using (var g = Graphics.FromImage(outBmp)) {
            g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
            g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality;
            g.DrawImage(trimmed, 0, 0, ow, oh);
            outBmp.Save(dst, ImageFormat.Png);
            return dst + " (" + ow + "x" + oh + ")";
          }
        }
      }
    }
  }
}
"@

$root = Split-Path $PSScriptRoot -Parent
$src = (Resolve-Path $Source).Path
$out = Join-Path $root 'public\tracks'
New-Item -ItemType Directory -Force $out | Out-Null

# quadro do traçado (dentro do painel cinza central, sem as bordas) e quadro do logo
[TrackImg]::Run($src, 60, 715, 1480, 555, 'track', (Join-Path $out "$Slug.png"), 10, 1400)
[TrackImg]::Run($src, 922, 214, 388, 212, 'logo', (Join-Path $out "$Slug-logo.png"), 0, 388)
