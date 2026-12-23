# Vuelve a grabar el video de la pestana "Tour 3D" de la portada a partir de lo que hay en tour-modular/. Deja en assets/estudio:
#   s-tour.mp4 (17,5 s, sin sonido, en bucle), s-tour-poster.webp (la imagen fija) y m-tour.webp (la miniatura).
# Uso, desde la raiz del repositorio:  powershell -ExecutionPolicy Bypass -File _herramientas\tour-portada\grabar.ps1
# Necesita Windows con Edge y tarjeta grafica; no instala nada. Tarda de uno a cuatro minutos, segun lo ocupado que este el equipo. Que se graba esta en grabar.js.
param([int]$puerto=8390,[int]$pt=9490,[int]$tope=300)
$raiz=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..')).TrimEnd('\');$u="http://localhost:$puerto";$perfil="biplot-tour-portada-$pt"
# servidor local: muestra el repositorio y solo acepta guardar los tres archivos de esta herramienta
$tipos=@{'.html'='text/html; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.svg'='image/svg+xml';'.webp'='image/webp';'.jpg'='image/jpeg'}
$l=New-Object Net.HttpListener;$l.Prefixes.Add("$u/");$l.Start()
$sb={param($l,$raiz,$tipos,$u)while($l.IsListening){try{$c=$l.GetContext()}catch{break};try{$p=[Uri]::UnescapeDataString($c.Request.Url.LocalPath).TrimStart('/');if($p.EndsWith('/')){$p+='index.html'};$f=[IO.Path]::GetFullPath((Join-Path $raiz $p));$c.Response.Headers['Cache-Control']='no-store'
if(-not $f.StartsWith($raiz+'\')){$c.Response.StatusCode=403}elseif($c.Request.HttpMethod -eq 'POST'){if($c.Request.Headers['Origin'] -ne $u -or $p -notmatch '^assets/estudio/(s-tour\.mp4|s-tour-poster\.webp|m-tour\.webp)$'){$c.Response.StatusCode=403}else{$s=[IO.File]::Create($f);$c.Request.InputStream.CopyTo($s);$s.Close()}}
elseif([IO.File]::Exists($f)){$b=[IO.File]::ReadAllBytes($f);$t=$tipos[[IO.Path]::GetExtension($f)];if($t){$c.Response.ContentType=$t};$c.Response.ContentLength64=$b.Length;$c.Response.OutputStream.Write($b,0,$b.Length)}else{$c.Response.StatusCode=404};$c.Response.Close()}catch{try{$c.Response.Abort()}catch{}}}}
$rs=1..6|%{$x=[PowerShell]::Create();[void]$x.AddScript($sb).AddArgument($l).AddArgument($raiz).AddArgument($tipos).AddArgument($u);[void]$x.BeginInvoke();$x}
$ws=$null;$script:id=0;$bf=New-Object byte[] 1048576;$no=[Threading.CancellationToken]::None
function Pide-Cdp($m,$a){$script:id++;$b=[Text.Encoding]::UTF8.GetBytes((@{id=$script:id;method=$m;params=$a}|ConvertTo-Json -Depth 5 -Compress));$ws.SendAsync((New-Object ArraySegment[byte] (,$b)),'Text',$true,$no).Wait()
 while($true){$ms=New-Object IO.MemoryStream;do{$r=$ws.ReceiveAsync((New-Object ArraySegment[byte] (,$bf)),$no).Result;$ms.Write($bf,0,$r.Count)}while(!$r.EndOfMessage);$s=[Text.Encoding]::UTF8.GetString($ms.ToArray());if($s -match "^\{`"id`":$($script:id)[,}]"){return $s}}}
function Lee-Js($e){((Pide-Cdp 'Runtime.evaluate' @{expression=$e;returnByValue=$true})|ConvertFrom-Json).result.result.value}
try{
 $edge=@("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe","$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")|?{Test-Path $_}|select -First 1
 [void](Start-Process $edge -PassThru -ArgumentList "--headless=new --remote-debugging-port=$pt --user-data-dir=`"$env:TEMP\$perfil`" --no-first-run --disable-gpu-watchdog --disable-background-timer-throttling --disable-renderer-backgrounding --window-size=1400,900 about:blank")
 $t=$null;for($i=0;$i -lt 80 -and -not $t;$i++){Start-Sleep -m 250;try{$t=(Invoke-RestMethod "http://127.0.0.1:$pt/json" -TimeoutSec 2)|?{$_.type -eq 'page' -and $_.url -like 'about:blank*'}|select -First 1}catch{}};if(-not $t){throw 'Edge no abrio'}
 $ws=New-Object Net.WebSockets.ClientWebSocket;$ws.ConnectAsync([Uri]$t.webSocketDebuggerUrl,$no).Wait()
 [void](Pide-Cdp 'Page.navigate' @{url="$u/tour-modular/?$(Get-Random)#plano"});for($i=0;$i -lt 240;$i++){Start-Sleep -m 500;if(Lee-Js '!!self.tour'){break}}
 # con prioridad baja: el resto del equipo sigue usable mientras graba
 Get-CimInstance Win32_Process -Filter "Name='msedge.exe'"|?{$_.CommandLine -match $perfil}|%{try{(Get-Process -Id $_.ProcessId -ErrorAction Stop).PriorityClass='BelowNormal'}catch{}}
 [void](Lee-Js "self.SAL='';import('/_herramientas/tour-portada/grabar.js').then(m=>m.graba()).then(r=>self.SAL=r,e=>self.SAL='ERROR '+(e&&e.stack||e));0")
 $sw=[Diagnostics.Stopwatch]::StartNew();$r='';while(-not $r -and $sw.Elapsed.TotalSeconds -lt $tope){Start-Sleep -m 1500;$r=Lee-Js 'self.SAL'};if($r){$r}else{"no termino: quedo en el cuadro $(Lee-Js 'self.AVANCE')"}
}finally{if($ws){try{[void](Pide-Cdp 'Browser.close' @{})}catch{}};$l.Stop()}
