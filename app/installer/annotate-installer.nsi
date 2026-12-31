; Annotate by Vibesmith LLC: Windows installer
; Copyright (C) 2026 Vibesmith LLC. GPL-3.0-or-later.
;
; Installs for the current user (no admin prompt) into %LOCALAPPDATA%\Programs\Annotate,
; adds Start menu and Desktop shortcuts, and registers an uninstaller in Settings > Apps.
; Screenshots and settings live separately in %APPDATA%\annotate and are never touched.
;
; Build:  makensis annotate-installer.nsi   (needs .\payload, annotate.ico, COPYING.txt, uninstall-files.nsh)

Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"

!ifndef VERSION
  !define VERSION "0.11.3"
!endif
!define APPNAME   "Annotate"
!define PUBLISHER "Vibesmith LLC"
!define EXE       "Annotate.exe"
!define UNINST    "Uninstall Annotate.exe"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Annotate"

Name "${APPNAME}"
Caption "${APPNAME} ${VERSION} Setup"
OutFile "Annotate-Setup-v${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\Annotate"
InstallDirRegKey HKCU "Software\Annotate" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "Annotate by Vibesmith LLC"
ShowInstDetails nevershow
ShowUninstDetails nevershow

VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APPNAME}"
VIAddVersionKey "CompanyName" "${PUBLISHER}"
VIAddVersionKey "LegalCopyright" "Copyright (C) 2026 Vibesmith LLC. GPL-3.0-or-later."
VIAddVersionKey "FileDescription" "Annotate Setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"

!define MUI_ICON "annotate.ico"
!define MUI_UNICON "annotate.ico"
!define MUI_ABORTWARNING
!define MUI_COMPONENTSPAGE_NODESC

!define MUI_WELCOMEPAGE_TITLE "Install Annotate ${VERSION}"
!define MUI_WELCOMEPAGE_TEXT "Annotate is a free screenshot and markup tool by Vibesmith LLC.$\r$\n$\r$\nThis installs it for you on this PC and adds it to your Start menu. No administrator access is needed.$\r$\n$\r$\nIf Annotate is already installed, this updates it. Your screenshots and settings are kept.$\r$\n$\r$\nClick Next to continue."
!insertmacro MUI_PAGE_WELCOME

!define MUI_LICENSEPAGE_TEXT_TOP "Annotate is free software under the GNU General Public License."
!define MUI_LICENSEPAGE_TEXT_BOTTOM "You don't need to accept anything to use Annotate. The license only matters if you share or change it."
!define MUI_LICENSEPAGE_BUTTON "&Next >"
!insertmacro MUI_PAGE_LICENSE "COPYING.txt"

!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "Annotate is installed"
!define MUI_FINISHPAGE_TEXT "Find Annotate in your Start menu$\r$\nor on your desktop.$\r$\n$\r$\nTip: press Print Screen to take a screenshot straight into Annotate."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Open Annotate now"
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

; ---------- close a running Annotate before files are replaced or removed ----------
!macro CLOSE_ANNOTATE un
Function ${un}CloseAnnotate
  nsExec::Exec 'cmd /c tasklist /FI "IMAGENAME eq ${EXE}" /NH | find /I "${EXE}"'
  Pop $0
  ${If} $0 == 0
    ${IfNot} ${Silent}
      MessageBox MB_OKCANCEL|MB_ICONINFORMATION "Annotate is open and needs to close to continue.$\r$\n$\r$\nYour screenshots and settings are kept." IDOK +2
      Abort
    ${EndIf}
    ; ask it to quit cleanly first, then make sure
    ${If} ${FileExists} "$INSTDIR\${EXE}"
      nsExec::Exec '"$INSTDIR\${EXE}" --quit'
      Pop $0
      Sleep 2500
    ${EndIf}
    nsExec::Exec 'taskkill /IM ${EXE} /F'
    Pop $0
    Sleep 800
  ${EndIf}
FunctionEnd
!macroend
!insertmacro CLOSE_ANNOTATE ""
!insertmacro CLOSE_ANNOTATE "un."

; ---------- install ----------
Section "Annotate (required)" SecApp
  SectionIn RO
  Call CloseAnnotate
  SetOutPath "$INSTDIR"
  ; clear out the previous version's program files (never the user's screenshots or settings)
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  File /r "payload\*.*"
  File "annotate.ico"
  WriteUninstaller "$INSTDIR\${UNINST}"

  WriteRegStr HKCU "Software\Annotate" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTKEY}" "Publisher" "${PUBLISHER}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "UninstallString" '"$INSTDIR\${UNINST}"'
  WriteRegStr HKCU "${UNINSTKEY}" "QuietUninstallString" '"$INSTDIR\${UNINST}" /S'
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${UNINSTKEY}" "EstimatedSize" "$0"
SectionEnd

Section "Start menu shortcut" SecStart
  CreateShortcut "$SMPROGRAMS\Annotate.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0 SW_SHOWNORMAL "" "Annotate: screenshot capture and markup"
SectionEnd

Section "Desktop shortcut" SecDesktop
  CreateShortcut "$DESKTOP\Annotate.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0 SW_SHOWNORMAL "" "Annotate: screenshot capture and markup"
SectionEnd

; ---------- uninstall ----------
Section "Uninstall"
  Call un.CloseAnnotate
  Delete "$DESKTOP\Annotate.lnk"
  Delete "$SMPROGRAMS\Annotate.lnk"
  ; "Start with Windows", if it was turned on in the tray menu
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "com.billykilbey.annotate"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Annotate"

  !include "uninstall-files.nsh"
  Delete "$INSTDIR\annotate.ico"
  Delete "$INSTDIR\${UNINST}"
  RMDir "$INSTDIR"

  DeleteRegKey HKCU "${UNINSTKEY}"
  DeleteRegKey HKCU "Software\Annotate"
  ; Screenshots and settings in %APPDATA%\annotate are left in place on purpose.
SectionEnd
