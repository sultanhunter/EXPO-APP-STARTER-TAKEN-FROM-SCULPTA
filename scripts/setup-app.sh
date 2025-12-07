#!/bin/bash

# App Setup Script
# This script configures the app name, bundle identifier, and environment variables

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}       App Configuration Script        ${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Get the script directory and project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Function to prompt for input with a default value
prompt_with_default() {
    local prompt="$1"
    local default="$2"
    local var_name="$3"
    
    if [ -n "$default" ]; then
        read -p "$prompt [$default]: " value
        value="${value:-$default}"
    else
        read -p "$prompt: " value
    fi
    
    eval "$var_name='$value'"
}

# Function to validate bundle identifier format
validate_bundle_id() {
    if [[ ! "$1" =~ ^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9]*)+$ ]]; then
        echo -e "${RED}Invalid bundle identifier format. Should be like: com.company.appname${NC}"
        return 1
    fi
    return 0
}

echo -e "${YELLOW}Step 1: App Identity${NC}"
echo "-----------------------------------"

# App Name
prompt_with_default "Enter app name (display name)" "" "APP_NAME"
if [ -z "$APP_NAME" ]; then
    echo -e "${RED}App name is required${NC}"
    exit 1
fi

# App Slug (lowercase, no spaces)
DEFAULT_SLUG=$(echo "$APP_NAME" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd '[:alnum:]-')
prompt_with_default "Enter app slug (lowercase, no spaces)" "$DEFAULT_SLUG" "APP_SLUG"

# Bundle Identifier
prompt_with_default "Enter bundle identifier (e.g., app.myapp or com.company.myapp)" "" "BUNDLE_ID"
while ! validate_bundle_id "$BUNDLE_ID"; do
    prompt_with_default "Enter bundle identifier" "" "BUNDLE_ID"
done

echo ""
echo -e "${YELLOW}Step 2: Environment Variables${NC}"
echo "-----------------------------------"

# Supabase Configuration
prompt_with_default "Enter Supabase URL" "" "SUPABASE_URL"
prompt_with_default "Enter Supabase Anon Key" "" "SUPABASE_ANON_KEY"

# API Configuration
prompt_with_default "Enter API URL (backend server)" "" "API_URL"

# Expo/EAS Configuration
prompt_with_default "Enter EAS Project ID" "" "PROJECT_ID"

# Analytics
prompt_with_default "Enter PostHog API Key (leave empty to skip)" "" "POSTHOG_API"

# Google Sign-In
prompt_with_default "Enter Google Web Client ID (leave empty to skip)" "" "GOOGLE_WEB_CLIENT_ID"
prompt_with_default "Enter Google iOS Client ID (leave empty to skip)" "" "GOOGLE_IOS_CLIENT_ID"

echo ""
echo -e "${YELLOW}Updating configuration files...${NC}"
echo "-----------------------------------"

# Update app.json
echo -e "${BLUE}Updating app.json...${NC}"

# Create a temporary file for the updated app.json
node -e "
const fs = require('fs');
const appJsonPath = '$PROJECT_ROOT/app.json';
const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));

// Update basic info
appJson.expo.name = '$APP_NAME';
appJson.expo.slug = '$APP_SLUG';
appJson.expo.scheme = '$APP_SLUG';

// Update iOS config
appJson.expo.ios.bundleIdentifier = '$BUNDLE_ID';

// Update Android config
appJson.expo.android.package = '$BUNDLE_ID';

// Update EAS project ID
if ('$PROJECT_ID') {
    appJson.expo.extra.eas.projectId = '$PROJECT_ID';
}

// Update owner to match slug
appJson.expo.owner = '$APP_SLUG';

// Update Google Sign-In iOS URL scheme if provided
if ('$GOOGLE_IOS_CLIENT_ID') {
    const googlePlugin = appJson.expo.plugins.find(p => 
        Array.isArray(p) && p[0] === '@react-native-google-signin/google-signin'
    );
    if (googlePlugin) {
        googlePlugin[1].iosUrlScheme = '$GOOGLE_IOS_CLIENT_ID'.split('.').reverse().join('.');
    }
}

// Update Sentry organization name
const sentryPlugin = appJson.expo.plugins.find(p => 
    Array.isArray(p) && p[0] === '@sentry/react-native/expo'
);
if (sentryPlugin) {
    sentryPlugin[1].organization = '$APP_SLUG';
}

fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2) + '\n');
console.log('  ✓ app.json updated');
"

# Update package.json
echo -e "${BLUE}Updating package.json...${NC}"
node -e "
const fs = require('fs');
const pkgPath = '$PROJECT_ROOT/package.json';
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.name = '$APP_SLUG';
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
console.log('  ✓ package.json updated');
"

# Update eas.json
echo -e "${BLUE}Updating eas.json...${NC}"
node -e "
const fs = require('fs');
const easPath = '$PROJECT_ROOT/eas.json';
const eas = JSON.parse(fs.readFileSync(easPath, 'utf8'));

const envVars = {
    'EXPO_PUBLIC_PROJECT_ID': '$PROJECT_ID',
    'EXPO_PUBLIC_API_URL': '$API_URL',
    'EXPO_PUBLIC_POSTHOG_API': '$POSTHOG_API',
    'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID': '$GOOGLE_WEB_CLIENT_ID',
    'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID': '$GOOGLE_IOS_CLIENT_ID'
};

// Update all build profiles
['development', 'preview', 'production'].forEach(profile => {
    if (eas.build[profile]) {
        eas.build[profile].env = eas.build[profile].env || {};
        Object.entries(envVars).forEach(([key, value]) => {
            if (value) {
                eas.build[profile].env[key] = value;
            }
        });
    }
});

fs.writeFileSync(easPath, JSON.stringify(eas, null, 2) + '\n');
console.log('  ✓ eas.json updated');
"

# Update supabase/config.toml
echo -e "${BLUE}Updating supabase/config.toml...${NC}"
SUPABASE_CONFIG="$PROJECT_ROOT/supabase/config.toml"
if [ -f "$SUPABASE_CONFIG" ]; then
    # Convert app name to PascalCase for project_id
    PROJECT_NAME=$(echo "$APP_NAME" | sed 's/[^a-zA-Z0-9]//g')App
    sed -i '' "s/^project_id = .*/project_id = \"$PROJECT_NAME\"/" "$SUPABASE_CONFIG"
    echo "  ✓ supabase/config.toml updated"
else
    echo -e "${YELLOW}  ⚠ supabase/config.toml not found, skipping${NC}"
fi

# Create/Update .env file
echo -e "${BLUE}Creating .env file...${NC}"
ENV_FILE="$PROJECT_ROOT/.env"

cat > "$ENV_FILE" << EOF
# App Configuration
# Generated by setup-app.sh on $(date)

# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=$SUPABASE_URL
EXPO_PUBLIC_SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY

# Backend API
EXPO_PUBLIC_API_URL=$API_URL

# EAS/Expo Configuration
EXPO_PUBLIC_PROJECT_ID=$PROJECT_ID

# Analytics (PostHog)
EXPO_PUBLIC_POSTHOG_API=$POSTHOG_API

# Google Sign-In
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=$GOOGLE_WEB_CLIENT_ID
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=$GOOGLE_IOS_CLIENT_ID
EOF

echo "  ✓ .env file created"

# Add .env to .gitignore if not already there
GITIGNORE="$PROJECT_ROOT/.gitignore"
if [ -f "$GITIGNORE" ]; then
    if ! grep -q "^\.env$" "$GITIGNORE"; then
        echo ".env" >> "$GITIGNORE"
        echo "  ✓ Added .env to .gitignore"
    fi
else
    echo ".env" > "$GITIGNORE"
    echo "  ✓ Created .gitignore with .env"
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}    Configuration Complete! ✓          ${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "App Name:          ${BLUE}$APP_NAME${NC}"
echo -e "Slug:              ${BLUE}$APP_SLUG${NC}"
echo -e "Bundle ID:         ${BLUE}$BUNDLE_ID${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Review the updated files"
echo "2. Run 'npx expo prebuild --clean' to regenerate native projects"
echo "3. Run 'eas build:configure' if using EAS Build"
echo "4. Set up Apple Sign-In (see instructions below)"
echo ""

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}     Apple Sign-In Setup Guide         ${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "${YELLOW}STEP 1: Apple Developer Portal - Create App ID${NC}"
echo "-------------------------------------------"
echo "1. Go to: https://developer.apple.com/account"
echo "2. Navigate to: Certificates, Identifiers & Profiles → Identifiers"
echo "3. Click '+' to create new identifier → Select 'App IDs' → 'App'"
echo "4. Enter:"
echo -e "   - Description: ${BLUE}$APP_NAME${NC}"
echo -e "   - Bundle ID (Explicit): ${BLUE}$BUNDLE_ID${NC}"
echo "5. Under Capabilities, enable: ✓ Sign in with Apple"
echo "6. Click Continue → Register"
echo ""

echo -e "${YELLOW}STEP 2: Apple Developer Portal - Create Service ID${NC}"
echo "-------------------------------------------"
echo "1. Identifiers → '+' → Select 'Services IDs'"
echo "2. Enter:"
echo -e "   - Description: ${BLUE}$APP_NAME Web Auth${NC}"
echo -e "   - Identifier: ${BLUE}$BUNDLE_ID.auth${NC}"
echo "3. Enable 'Sign in with Apple' → Click 'Configure'"
echo "4. Set:"
echo -e "   - Primary App ID: Select your app (${BLUE}$BUNDLE_ID${NC})"
echo "   - Domains: YOUR_SUPABASE_PROJECT.supabase.co"
echo "   - Return URLs: https://YOUR_SUPABASE_PROJECT.supabase.co/auth/v1/callback"
echo "5. Save and Continue → Register"
echo ""

echo -e "${YELLOW}STEP 3: Apple Developer Portal - Create Key${NC}"
echo "-------------------------------------------"
echo "1. Go to: Keys → '+'"
echo -e "2. Key Name: ${BLUE}$APP_NAME Supabase Key${NC}"
echo "3. Enable: ✓ Sign in with Apple → Configure → Select Primary App ID"
echo "4. Click Continue → Register"
echo -e "${RED}5. DOWNLOAD THE .p8 KEY FILE (you can only download once!)${NC}"
echo "6. Note the Key ID shown"
echo ""

echo -e "${YELLOW}STEP 4: Supabase Dashboard Configuration${NC}"
echo "-------------------------------------------"
echo "1. Go to your Supabase project → Authentication → Providers"
echo "2. Enable 'Apple'"
echo "3. Enter:"
echo -e "   - Service ID (Client ID): ${BLUE}$BUNDLE_ID.auth${NC}"
echo "   - Secret Key: Contents of the .p8 file"
echo "   - Key ID: From Apple Developer Portal (Step 3)"
echo "   - Team ID: Your Apple Team ID (found in Membership)"
echo "4. Save"
echo ""

echo -e "${GREEN}Summary Checklist:${NC}"
echo "┌─────────────────────────────────────────────────────────────┐"
echo "│ [ ] Create App ID with 'Sign in with Apple' capability      │"
echo "│ [ ] Create Service ID with callback URL configured          │"
echo "│ [ ] Create Key and download .p8 file                        │"
echo "│ [ ] Configure Apple provider in Supabase Dashboard          │"
echo "└─────────────────────────────────────────────────────────────┘"
echo ""
