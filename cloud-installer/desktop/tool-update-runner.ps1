# ReadyFile 用於交接程序，ResultFile 記錄安裝進度。兩者分開，避免把工具成功啟動誤判成已安裝新版。
# 由獨立程序等待原工具正常結束。僅覆蓋安裝，不刪除教師資料或終止其他程序。
param([int]$ParentId,[string]$Installer,[string]$ExpectedHash,[long]$ExpectedSize,[string]$Executable,[string]$Version,[ValidateSet('currentuser','allusers')][string]$Scope,[string]$ResultFile,[string]$ReadyFile,[string]$Profile='')
$ErrorActionPreference='Stop'
$result=@{ok=$false;version=$Version;stage='starting';code='UPDATE_START_FAILED';at=[DateTime]::UtcNow.ToString('o')}
function Save-Result { [IO.File]::WriteAllText($ResultFile,(ConvertTo-Json -InputObject $result -Compress),[Text.UTF8Encoding]::new($false)) }
try {
  Save-Result
  [IO.File]::WriteAllText($ReadyFile,(@{ready=$true;pid=$PID}|ConvertTo-Json -Compress),[Text.UTF8Encoding]::new($false))
  $result.stage='waiting-for-exit'; Save-Result
  for($attempt=0;Get-Process -Id $ParentId -ErrorAction SilentlyContinue;$attempt++) { if($attempt -ge 120){throw 'APP_STILL_RUNNING'}; Start-Sleep -Milliseconds 500 }
  $result.stage='verifying-installer'; Save-Result
  $stream=[IO.File]::OpenRead($Installer);$hasher=[Security.Cryptography.SHA256]::Create()
  try{$actual=[BitConverter]::ToString($hasher.ComputeHash($stream)).Replace('-','').ToLowerInvariant()}finally{$stream.Dispose();$hasher.Dispose()}
  if(([IO.FileInfo]$Installer).Length -ne $ExpectedSize -or $actual -ne $ExpectedHash){throw 'HASH_MISMATCH'}
  $result.stage='installing'; Save-Result
  $installDirectory=[IO.Path]::GetDirectoryName($Executable)
  $setup=Start-Process -FilePath $Installer -ArgumentList ('/S /'+$Scope+' /D='+$installDirectory) -WindowStyle Hidden -Wait -PassThru
  if($setup.ExitCode -ne 0){throw 'INSTALLER_FAILED'}
  $actualVersion=[Diagnostics.FileVersionInfo]::GetVersionInfo($Executable).ProductVersion
  if($actualVersion -ne $Version -and $actualVersion -ne ($Version+'.0')){throw 'VERSION_UNCHANGED'}
  $result.ok=$true;$result.code='OK';$result.stage='installed';Save-Result
}catch{
  $result.code=if($_.Exception.Message -in @('APP_STILL_RUNNING','HASH_MISMATCH','INSTALLER_FAILED','VERSION_UNCHANGED')){$_.Exception.Message}else{'UPDATE_START_FAILED'}
  $result.stage='failed';Save-Result
}
# 工具視窗是使用者需要看到的互動介面。測試資料夾明確傳回，避免誤開正式帳號。
if(Test-Path -LiteralPath $Executable){
  if($Profile){Start-Process -FilePath $Executable -ArgumentList ('--mypad-profile="'+$Profile+'" --after-tool-update') -WindowStyle Normal}
  else{Start-Process -FilePath $Executable -ArgumentList '--after-tool-update' -WindowStyle Normal}
}
