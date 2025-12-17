# Deploy to AWS using SAM CLI
# Prerequisites: AWS SAM CLI installed and configured

Write-Host "🚀 Deploying StyleAI to AWS..." -ForegroundColor Cyan

# Navigate to infrastructure directory
Push-Location infrastructure

# Build the SAM application
Write-Host "`n📦 Building SAM application..." -ForegroundColor Yellow
sam build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    Pop-Location
    exit 1
}

# Deploy to AWS
Write-Host "`n☁️ Deploying to AWS..." -ForegroundColor Yellow
sam deploy --guided

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Deployment failed!" -ForegroundColor Red
    Pop-Location
    exit 1
}

Write-Host "`n✅ Deployment complete!" -ForegroundColor Green
Write-Host "Check the CloudFormation outputs for your API endpoints."

Pop-Location
