$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'oyun')) + [IO.Path]::DirectorySeparatorChar
$server = New-Object Net.HttpListener
$url = 'http://127.0.0.1:3497/'
$server.Prefixes.Add($url)
$types = @{'.html'='text/html';'.css'='text/css';'.js'='text/javascript';'.mjs'='text/javascript';'.json'='application/json';'.webp'='image/webp';'.jpg'='image/jpeg';'.png'='image/png';'.woff2'='font/woff2';'.mp3'='audio/mpeg';'.ogg'='audio/ogg';'.svg'='image/svg+xml';'.wasm'='application/wasm'}
try {
    $server.Start()
    Start-Process $url
    while ($server.IsListening) {
        $ctx = $server.GetContext()
        $res = $ctx.Response
        try {
            $name = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
            if (!$name) { $name = 'index.html' }
            $file = [IO.Path]::GetFullPath((Join-Path $root $name))
            if (!$file.StartsWith($root,[StringComparison]::OrdinalIgnoreCase) -or ![IO.File]::Exists($file)) { $res.StatusCode = 404; continue }
            $type = $types[[IO.Path]::GetExtension($file)]
            if (!$type) { $type = 'application/octet-stream' }
            $res.ContentType = $type
            $bytes = [IO.File]::ReadAllBytes($file)
            $res.ContentLength64 = $bytes.Length
            $res.OutputStream.Write($bytes,0,$bytes.Length)
        } catch { Write-Warning $_ } finally { $res.Close() }
    }
} finally { $server.Close() }
