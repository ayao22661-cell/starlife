# Petit serveur local pour jouer sur cet ordinateur (accessible d'ici seulement).
param([int]$Port = 8765, [switch]$Ouvrir)
$racine = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.png'='image/png'; '.jpg'='image/jpeg'; '.webp'='image/webp'; '.svg'='image/svg+xml'; '.m4a'='audio/mp4'; '.glb'='model/gltf-binary' }
$s = New-Object Net.HttpListener
$s.Prefixes.Add("http://localhost:$Port/")
$s.Start()
Write-Output "Jeu ouvert sur http://localhost:$Port/ (ferme cette fenetre pour arreter)"
if ($Ouvrir) { Start-Process "http://localhost:$Port/" }
while ($s.IsListening) {
    $c = $s.GetContext()
    try {
        $chemin = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
        if (-not $chemin) { $chemin = 'index.html' }
        $f = [IO.Path]::GetFullPath((Join-Path $racine $chemin))
        if ($f.StartsWith($racine + '\') -and [IO.File]::Exists($f)) {
            $o = [IO.File]::ReadAllBytes($f)
            $t = $types[[IO.Path]::GetExtension($f).ToLower()]
            if ($t) { $c.Response.ContentType = $t }
            $c.Response.AddHeader('Cache-Control', 'no-cache')
            $c.Response.ContentLength64 = $o.Length
            $c.Response.OutputStream.Write($o, 0, $o.Length)
        } else { $c.Response.StatusCode = 404 }
    } catch { } finally { try { $c.Response.Close() } catch { } }
}
