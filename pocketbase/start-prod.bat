@echo off
echo Starting PocketBase production server...
echo Server will be available at http://localhost:8090
echo.
pocketbase.exe serve --http="0.0.0.0:8090"