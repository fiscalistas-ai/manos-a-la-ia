@echo off
setlocal
title Conciliador Fiscal y Bancario - Manos a la IA E03 (version de respaldo)
set "APP=%~dp0Aplicacion\index.html"
if not exist "%APP%" (
  echo No se encontro "%APP%".
  echo Verifique que la carpeta Aplicacion este junto a este archivo y que el ZIP este COMPLETAMENTE extraido.
  pause
  exit /b 1
)
echo ============================================================
echo  Conciliador Fiscal y Bancario - Manos a la IA E03
echo  VERSION DE RESPALDO PREPARADA ANTES DE LA SESION
echo  Funciona 100%% local, sin Internet. Abriendo en su navegador...
echo ============================================================
start "" "%APP%"
timeout /t 3 >nul
exit /b 0
