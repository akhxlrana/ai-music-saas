# Script to create a lightweight backup of the project

$ProjectFolder = "d:\Akhil\Project\ai-music-generation-saas-main\ai-music-generation-saas-main"
$BackupPath = "d:\Akhil\Project\ai-music-generation-saas-main\ai-music-generation-saas-backup.zip"

Write-Host "Creating backup of AI Music Generation project..."
Write-Host "Source: $ProjectFolder"
Write-Host "Destination: $BackupPath"

# Remove existing backup if it exists
if (Test-Path $BackupPath) {
    Remove-Item $BackupPath -Force
}

# Define exclusion patterns to make the backup lightweight
$Exclusions = @("*/node_modules/*", "*/venv/*", "*/.venv/*", "*/.next/*", "*/__pycache__/*", "*.git/*")

# Compress the folder, excluding heavy and generated directories
# Using .NET framework ZipFile for better exclusion handling
Add-Type -AssemblyName System.IO.Compression.FileSystem

$tempDir = Join-Path $env:TEMP "ai_music_backup_temp"
if (Test-Path $tempDir) { Remove-Item $tempDir -Recurse -Force }
New-Item -ItemType Directory -Path $tempDir | Out-Null

Write-Host "Copying files (excluding heavy directories)..."
robocopy $ProjectFolder $tempDir /MIR /XD node_modules venv .venv .next __pycache__ .git /XF *.zip /NFL /NDL /NJH /NJS

Write-Host "Zipping the files..."
[System.IO.Compression.ZipFile]::CreateFromDirectory($tempDir, $BackupPath)

Write-Host "Cleaning up temporary files..."
Remove-Item $tempDir -Recurse -Force

Write-Host "Backup created successfully at: $BackupPath"
