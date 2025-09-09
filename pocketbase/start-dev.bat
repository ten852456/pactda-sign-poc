@echo off
echo Starting PocketBase development server...
echo Server will be available at http://localhost:8090
echo Admin UI at http://localhost:8090/_/
echo.
pocketbase.exe serve --http="0.0.0.0:8090" --dev