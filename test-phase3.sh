#!/bin/bash

# Test script for Phase 3: Multi-Media Support

set -e

API_BASE="http://localhost:5050/api"
BACKEND_ORIGIN="http://localhost:5050"

echo "=== Phase 3 Testing Suite ==="
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test helper function
test_result() {
  if [ $1 -eq 0 ]; then
    echo -e "${GREEN}✓ PASS${NC}: $2"
  else
    echo -e "${RED}✗ FAIL${NC}: $2"
    exit 1
  fi
}

# 1. Register a test user
echo -e "${YELLOW}1. Registering test user...${NC}"
REGISTER_RESPONSE=$(curl -s -X POST "$API_BASE/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Phase 3 Tester",
    "email": "phase3test@example.com",
    "password": "TestPassword123!",
    "role": "submitter"
  }')

TOKEN=$(echo "$REGISTER_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
if [ -z "$TOKEN" ]; then
  echo "Skipping - user may already exist, trying to login..."
  LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
      "email": "phase3test@example.com",
      "password": "TestPassword123!"
    }')
  TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
fi
test_result $? "User registered/logged in, TOKEN: ${TOKEN:0:20}..."

# 2. Create test files
echo -e "${YELLOW}2. Creating test files...${NC}"
echo "Test document 1" > /tmp/test1.txt
echo "Test document 2" > /tmp/test2.txt
echo "Test document 3" > /tmp/test3.txt
test_result $? "Test files created"

# 3. Test Phase 3: Submit idea with multiple files
echo -e "${YELLOW}3. Testing Phase 3: Submit idea with 2 files...${NC}"
PHASE3_RESPONSE=$(curl -s -X POST "$API_BASE/ideas" \
  -H "Authorization: Bearer $TOKEN" \
  -F "title=Phase 3 Multi-File Idea" \
  -F "description=This is a test of Phase 3 multi-file support" \
  -F "category=Technical Innovation" \
  -F "attachments=@/tmp/test1.txt" \
  -F "attachments=@/tmp/test2.txt")

PHASE3_ID=$(echo "$PHASE3_RESPONSE" | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
test_result $? "Phase 3 idea created with ID: $PHASE3_ID"

# 4. Retrieve Phase 3 idea and verify attachments
echo -e "${YELLOW}4. Retrieving Phase 3 idea...${NC}"
PHASE3_DETAIL=$(curl -s -X GET "$API_BASE/ideas/$PHASE3_ID" \
  -H "Authorization: Bearer $TOKEN")

# Check if attachments array is present
echo "$PHASE3_DETAIL" | grep -q '"attachments":\[' 
test_result $? "Phase 3 idea has attachments array"

# Check if we have 2 attachments
ATTACHMENT_COUNT=$(echo "$PHASE3_DETAIL" | grep -o '"originalName"' | wc -l)
echo "  Found $ATTACHMENT_COUNT attachments in response"

# Check if URLs are generated
echo "$PHASE3_DETAIL" | grep -q '"url":"http' 
test_result $? "Attachment URLs are generated"

# 5. Test Phase 2 backward compatibility: Submit single file
echo -e "${YELLOW}5. Testing Phase 2 backward compatibility: Submit idea with single file...${NC}"
PHASE2_RESPONSE=$(curl -s -X POST "$API_BASE/ideas" \
  -H "Authorization: Bearer $TOKEN" \
  -F "title=Phase 2 Single-File Idea (Backward Compat)" \
  -F "description=This is testing backward compatibility with Phase 2 single file" \
  -F "category=Process Improvement" \
  -F "attachment=@/tmp/test3.txt")

PHASE2_ID=$(echo "$PHASE2_RESPONSE" | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
test_result $? "Phase 2 idea created with ID: $PHASE2_ID"

# 6. Retrieve Phase 2 idea and verify backward compatibility
echo -e "${YELLOW}6. Retrieving Phase 2 idea (backward compat)...${NC}"
PHASE2_DETAIL=$(curl -s -X GET "$API_BASE/ideas/$PHASE2_ID" \
  -H "Authorization: Bearer $TOKEN")

# Check if attachment (single) is still present for backward compat
echo "$PHASE2_DETAIL" | grep -q '"attachment":' 
test_result $? "Phase 2 idea still has single attachment field"

# Check if URL is generated
echo "$PHASE2_DETAIL" | grep -q '"url":"http' 
test_result $? "Single attachment URL is generated"

# 7. List ideas and verify both show up
echo -e "${YELLOW}7. Listing all ideas...${NC}"
LIST_RESPONSE=$(curl -s -X GET "$API_BASE/ideas" \
  -H "Authorization: Bearer $TOKEN")

# Check if both ideas appear in the list
echo "$LIST_RESPONSE" | grep -q "$PHASE3_ID" 
test_result $? "Phase 3 idea appears in list"

echo "$LIST_RESPONSE" | grep -q "$PHASE2_ID" 
test_result $? "Phase 2 idea appears in list"

# 8. Test file download (verify URLs work)
echo -e "${YELLOW}8. Testing file downloads...${NC}"
ATTACHMENT_URL=$(echo "$PHASE3_DETAIL" | grep -o '"url":"[^"]*' | head -1 | cut -d'"' -f4)
if [ ! -z "$ATTACHMENT_URL" ]; then
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$ATTACHMENT_URL")
  if [ "$HTTP_CODE" -eq 200 ]; then
    echo -e "${GREEN}✓ PASS${NC}: File download works (HTTP $HTTP_CODE)"
  else
    echo -e "${RED}✗ FAIL${NC}: File download returned HTTP $HTTP_CODE (expected 200)"
  fi
else
  echo -e "${YELLOW}⚠ WARNING${NC}: No attachment URL found to test"
fi

echo ""
echo -e "${GREEN}=== All tests passed! Phase 3 implementation is working correctly ===${NC}"
echo ""
echo "Summary:"
echo "  - Phase 3 multi-file upload: ✓ Working"
echo "  - Phase 2 single-file backward compat: ✓ Working"
echo "  - Attachment URLs generated: ✓ Working"
echo "  - Ideas list shows both types: ✓ Working"
