#!/bin/bash

# Script untuk test API endpoint
# Usage: ./test-api.sh [URL]

API_URL="${1:-http://localhost:3000/api/sensor-data}"

echo "Testing API endpoint: $API_URL"
echo ""

# Test 1: Normal status
echo "Test 1: NORMAL status"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "current": 0.005,
    "status": "NORMAL",
    "timestamp": 12345678
  }'
echo -e "\n\n"

# Test 2: Warning status
echo "Test 2: WARNING status"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "current": 0.025,
    "status": "WARNING",
    "timestamp": 12345679
  }'
echo -e "\n\n"

# Test 3: Danger status
echo "Test 3: DANGER status"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "current": 0.050,
    "status": "DANGER",
    "timestamp": 12345680
  }'
echo -e "\n\n"

# Test 4: Invalid data (should fail)
echo "Test 4: Invalid data (should return 400)"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "current": "invalid",
    "status": "UNKNOWN"
  }'
echo -e "\n\n"

# Test 5: GET method (should return 405)
echo "Test 5: GET method (should return 405)"
curl -X GET "$API_URL"
echo -e "\n"

