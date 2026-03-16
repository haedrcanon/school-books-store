$ProjectRoot = "D:\SchoolBooksStore\school-books-store"
$PatchRoot = $PSScriptRoot

$Files = @(
    @{ Source = "prisma\schema.prisma"; Target = "prisma\schema.prisma" },
    @{ Source = "prisma\seed.ts"; Target = "prisma\seed.ts" },
    @{ Source = "src\lib\password.ts"; Target = "src\lib\password.ts" },
    @{ Source = "src\lib\auth.ts"; Target = "src\lib\auth.ts" },
    @{ Source = "src\app\login\actions.ts"; Target = "src\app\login\actions.ts" },
    @{ Source = "src\app\login\page.tsx"; Target = "src\app\login\page.tsx" },
    @{ Source = "src\app\(admin)\admin\admin.css"; Target = "src\app\(admin)\admin\admin.css" },
    @{ Source = "src\app\(admin)\admin\auth-actions.ts"; Target = "src\app\(admin)\admin\auth-actions.ts" },
    @{ Source = "src\app\(admin)\admin\layout.tsx"; Target = "src\app\(admin)\admin\layout.tsx" },
    @{ Source = "src\app\(admin)\admin\page.tsx"; Target = "src\app\(admin)\admin\page.tsx" },
    @{ Source = "src\app\(admin)\admin\users\actions.ts"; Target = "src\app\(admin)\admin\users\actions.ts" },
    @{ Source = "src\app\(admin)\admin\users\page.tsx"; Target = "src\app\(admin)\admin\users\page.tsx" },
    @{ Source = "src\app\(admin)\admin\account\page.tsx"; Target = "src\app\(admin)\admin\account\page.tsx" }
)

foreach ($file in $Files) {
    $sourcePath = Join-Path $PatchRoot $file.Source
    $targetPath = Join-Path $ProjectRoot $file.Target

    if (-not (Test-Path $sourcePath)) {
        Write-Host "Source file not found: $sourcePath" -ForegroundColor Red
        continue
    }

    $sourceFull = [System.IO.Path]::GetFullPath($sourcePath)
    $targetFull = [System.IO.Path]::GetFullPath($targetPath)

    if ($sourceFull -eq $targetFull) {
        Write-Host "Skipped same file: $targetPath" -ForegroundColor Yellow
        continue
    }

    $targetDir = Split-Path $targetPath -Parent
    if (-not (Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }

    Copy-Item -Force $sourcePath $targetPath
    Write-Host "Copied: $($file.Source)" -ForegroundColor Green
}

Write-Host "Patch applied successfully." -ForegroundColor Cyan
Write-Host "Next commands:" -ForegroundColor Cyan
Write-Host "npx prisma migrate dev --name add_admin_login_original_admin" -ForegroundColor Gray
Write-Host "npx prisma generate" -ForegroundColor Gray
Write-Host "npx prisma db seed" -ForegroundColor Gray
Write-Host "npm run dev" -ForegroundColor Gray