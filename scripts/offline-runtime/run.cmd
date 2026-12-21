@echo off
rem HEAVEN-GeoIntel offline launcher for Windows.
rem
rem Runs the app entirely from this folder using the Node runtime bundled under
rem runtime\. Nothing is installed and nothing is downloaded: the machine needs
rem no internet and no system Node. All of the real logic lives in start.cjs, so
rem this file only locates the bundled node.exe and hands the script to it.
rem
rem   run.cmd            start on port 3000 (or the next free port)
rem   run.cmd 8080       start on port 8080
rem   set PORT=8080 ^& run.cmd        same, via environment
rem   set HOSTNAME=127.0.0.1 ^& run.cmd   bind to loopback only (no LAN access)

setlocal
set "DIR=%~dp0"
set "NODE=%DIR%runtime\node.exe"

if not exist "%NODE%" (
  echo [x] Bundled Node runtime not found at runtime\node.exe.
  echo     This bundle is for a different OS/CPU, or it did not extract fully.
  exit /b 1
)

"%NODE%" "%DIR%start.cjs" %*
endlocal
