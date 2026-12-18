!macro customInstall
  WriteRegStr SHCTX "Software\Classes\mypad-cloud" "" "URL:MyPad Cloud"
  WriteRegStr SHCTX "Software\Classes\mypad-cloud" "URL Protocol" ""
  WriteRegStr SHCTX "Software\Classes\mypad-cloud\shell\open\command" "" '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" -- "%1"'
!macroend
!macro customUnInstall
  ReadRegStr $0 SHCTX "Software\Classes\mypad-cloud\shell\open\command" ""
  ${If} $0 == '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" -- "%1"'
    DeleteRegKey SHCTX "Software\Classes\mypad-cloud"
  ${EndIf}
!macroend
