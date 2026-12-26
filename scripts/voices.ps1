$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$reader = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices = $reader.GetInstalledVoices().VoiceInfo.Name
New-Item -Path 'audio' -ItemType Directory -Force | Out-Null
$items = Get-Content -LiteralPath '.local/scripts.json' -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($item in $items) {
  $path = Join-Path (Get-Location) "audio/$($item.group).wav"
  $reader.SetOutputToWaveFile($path)
  $speaker = 0
  foreach ($phrase in ($item.audio -split ' / ')) {
    $reader.SelectVoice($voices[$speaker % $voices.Count])
    $reader.Speak($phrase)
    $speaker++
  }
  $reader.SetOutputToNull()
}
$reader.Dispose()
