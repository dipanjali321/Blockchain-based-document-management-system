# Test the new add student and verifier functionality
$API_BASE_URL = "http://localhost:5000/api"
$adminWallet = "0x1234567890123456789012345678901234567890"

$headers = @{
    'Content-Type' = 'application/json'
    'x-wallet-address' = $adminWallet
}

Write-Host "Testing Add Student and Add Verifier functionality..." -ForegroundColor Green

# Test 1: Add a student
Write-Host "`nTest 1: Adding a student..." -ForegroundColor Yellow
try {
    $studentData = @{
        walletAddress = '0xStudent12345678901234567890123456789012345678'
        name = 'Test Student'
        email = 'student@test.com'
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "$API_BASE_URL/admin/add-student" -Method POST -Body $studentData -Headers $headers
    Write-Host "Student added successfully!" -ForegroundColor Green
    Write-Host "Student details:" $response.student
} catch {
    Write-Host "Error adding student:" $_.Exception.Message -ForegroundColor Red
}

# Test 2: Add a verifier
Write-Host "`nTest 2: Adding a verifier..." -ForegroundColor Yellow
try {
    $verifierData = @{
        walletAddress = '0xVerifier12345678901234567890123456789012345678'
        name = 'Test Verifier'
        email = 'verifier@test.com'
        organization = 'Test Organization'
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "$API_BASE_URL/admin/add-verifier" -Method POST -Body $verifierData -Headers $headers
    Write-Host "Verifier added successfully!" -ForegroundColor Green
    Write-Host "Verifier details:" $response.verifier
} catch {
    Write-Host "Error adding verifier:" $_.Exception.Message -ForegroundColor Red
}

# Test 3: Check system stats
Write-Host "`nTest 3: Checking system stats..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$API_BASE_URL/admin/stats" -Method GET -Headers $headers
    Write-Host "System stats retrieved successfully!" -ForegroundColor Green
    Write-Host "Total users:" $response.stats.totalUsers
    Write-Host "Students:" $response.stats.students
    Write-Host "Verifiers:" $response.stats.verifiers
    Write-Host "Pending verifiers:" $response.stats.pendingVerifiers
} catch {
    Write-Host "Error getting stats:" $_.Exception.Message -ForegroundColor Red
}

Write-Host "`nTesting completed!" -ForegroundColor Green
