# SkulptaApp

A comprehensive React Native fitness application built with Expo Router, TypeScript, and Supabase backend integration.

Use JDK 17

## Features

- **Session Management**: Secure authentication with Supabase
- **Pre Onboarding**: Welcome screen with gradient design
- **Authentication**: Complete auth flow with email validation
- **Onboarding Flow**: Multi-step introduction with questions and customization
- **Main App**: Dashboard with 4 tabs (Home, Explore, Profile, Settings)
- **Offline Support**: Network state management with graceful offline handling
- **Theme Support**: Automatic light/dark theme detection
- **Haptic Feedback**: Enhanced user interaction with haptic responses

## App Structure

```
src/
├── app/
│   ├── _layout.tsx                    # Root layout with session provider
│   ├── +not-found.tsx                 # 404 error screen
│   ├── (logged_out)/                  # Authentication flow
│   │   ├── _layout.tsx                # Auth layout
│   │   ├── index.tsx                  # Pre-onboarding welcome screen
│   │   ├── auth_view.tsx              # Sign in/Sign up screen
│   │   ├── onboarding_view.tsx        # Main onboarding flow
│   │   ├── onboarding_questions_view.tsx # User preference questions
│   │   └── customizing_plan_view.tsx  # Plan customization
│   └── (app)/                         # Main authenticated app
│       └── (tabs)/                    # Tab navigation
│           ├── _layout.tsx            # Tab layout configuration
│           ├── home.tsx               # Home dashboard
│           ├── explore.tsx            # Explore/discover content
│           ├── profile.tsx            # User profile
│           └── settings.tsx           # App settings
├── components/                        # Reusable UI components
│   ├── ui/                           # Core UI primitives
│   │   ├── IconSymbol.tsx            # Symbol icon component
│   │   └── TabBarBackground.tsx      # Custom tab bar styling
│   ├── HapticTab.tsx                 # Tab with haptic feedback
│   ├── SafeAreaWrapper.tsx           # Safe area component
│   ├── ThemedText.tsx                # Themed text component
│   └── ThemedView.tsx                # Themed view component
├── context/
│   └── SessionProvider.tsx           # Authentication & session management
├── hooks/                            # Custom React hooks
│   ├── useColorScheme.ts             # Theme detection hook
│   └── useThemeColor.ts              # Theme color utilities
├── utils/
│   ├── supabase.ts                   # Supabase client configuration
│   └── networkUtils.ts               # Network utilities
└── constants/
    └── Colors.ts                     # Color theme definitions
```

## Tech Stack

### Core Framework

- **React Native** (0.81.4) with Expo (54.0.8)
- **Expo Router** (6.0.6) for file-based navigation
- **TypeScript** (5.9.2) for type safety

### Backend & Authentication

- **Supabase** (2.57.4) for backend services
- **AsyncStorage** for local session persistence
- **NetInfo** for network state management

### UI & Styling

- **NativeWind** (4.2.0) + **TailwindCSS** (3.4.17) for styling
- **Expo Linear Gradient** for gradient designs
- **Lucide React Native** (0.544.0) for icons
- **Custom fonts**: Inter & Lora via Expo Google Fonts

### User Experience

- **Expo Haptics** for tactile feedback
- **React Native Reanimated** (4.1.0) for smooth animations
- **React Native Gesture Handler** (2.28.0) for gesture support
- **Expo Blur** for backdrop effects

### Development Tools

- **ESLint** with Expo config for code quality
- **Metro** bundler for fast refresh
- **Expo Dev Client** for development builds

## Getting Started

### Prerequisites

- Node.js (16.x or later)
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (macOS) or Android Studio (for Android development)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/sultanhunter/SkulptaApp.git
   cd SkulptaApp
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Set up environment variables:

   - Configure Supabase credentials in `src/utils/supabase.ts`
   - Ensure your Supabase project has the necessary tables and authentication enabled

4. Start the development server:

   ```bash
   npm start
   ```

5. Run on your preferred platform:
   ```bash
   npm run ios        # iOS Simulator
   npm run android    # Android Emulator
   npm run web        # Web browser
   ```

### Development Commands

```bash
npm start          # Start Expo development server
npm run lint       # Run ESLint code analysis
npm run reset-project # Reset project to clean state
```

## Navigation Flow

The app uses a sophisticated routing system with session-based navigation:

1. **Session Check** → Determines initial route based on authentication state
2. **Logged Out Flow**:
   - **Pre Onboarding** (`/`) → Welcome screen
   - **Onboarding** (`/onboarding_view`) → Introduction slides
   - **Questions** (`/onboarding_questions_view`) → User preferences
   - **Plan Customization** (`/customizing_plan_view`) → Personalized setup
   - **Authentication** (`/auth_view`) → Sign in/Sign up
3. **Authenticated Flow**:
   - **Home Tab** (`/home`) → Main dashboard
   - **Explore Tab** (`/explore`) → Discovery features
   - **Profile Tab** (`/profile`) → User profile management
   - **Settings Tab** (`/settings`) → App preferences

## Key Features Implementation

### Authentication & Session Management

- **Persistent Sessions**: Uses AsyncStorage for session persistence across app restarts
- **Real-time Auth State**: Listens to Supabase auth state changes
- **Network Awareness**: Graceful handling of offline scenarios
- **Automatic Navigation**: Smart routing based on authentication state

### User Experience

- **Haptic Feedback**: Tactile responses on tab navigation and interactions
- **Smooth Animations**: Reanimated-powered transitions
- **Theme Support**: Automatic light/dark mode with system preference detection
- **Safe Area Handling**: Proper spacing for notched devices

### Backend Integration

- **Supabase Client**: Configured with proper session management
- **Database Ready**: Set up for user profiles, preferences, and app data
- **Real-time Capabilities**: Configured for live data updates

## Configuration Files

- `app.json` - Expo app configuration and build settings
- `tailwind.config.js` - TailwindCSS styling configuration
- `metro.config.js` - Metro bundler configuration
- `babel.config.js` - Babel transpilation settings
- `tsconfig.json` - TypeScript compiler options
- `eslint.config.js` - Code quality and formatting rules

## Screens Overview

### Pre Onboarding (`/`)

- **Purpose**: Initial welcome and app introduction
- **Features**: Gradient background, smooth animations, "Get Started" CTA
- **Navigation**: Routes to onboarding flow for new users

### Onboarding Flow

#### Main Onboarding (`/onboarding_view`)

- **Purpose**: Introduce core app concepts and features
- **Features**: Multi-slide presentation, skip option, progress indicators
- **Navigation**: Leads to questions or directly to customization

#### Onboarding Questions (`/onboarding_questions_view`)

- **Purpose**: Collect user preferences and fitness goals
- **Features**: Dynamic question flow, progress tracking, validation
- **Navigation**: Feeds data to plan customization

#### Plan Customization (`/customizing_plan_view`)

- **Purpose**: Create personalized fitness plans based on user input
- **Features**: Dynamic plan generation, customization options
- **Navigation**: Completes onboarding, routes to auth or main app

### Authentication (`/auth_view`)

- **Purpose**: Secure user registration and login
- **Features**:
  - Email/password validation
  - Toggle between Sign In and Sign Up modes
  - Supabase integration for secure authentication
  - Form validation and error handling
- **Navigation**: Success routes to main app tabs

### Main Application (Authenticated Tabs)

#### Home Tab (`/home`)

- **Purpose**: Central dashboard and primary user interface
- **Features**:
  - Quick action buttons and shortcuts
  - Daily/weekly progress overview
  - Personalized content recommendations
  - Activity summaries and stats

#### Explore Tab (`/explore`)

- **Purpose**: Content discovery and exploration
- **Features**:
  - Categories and content browsing
  - Search and filter functionality
  - Featured content sections
  - Trending and recommended items

#### Profile Tab (`/profile`)

- **Purpose**: User account and progress management
- **Features**:
  - Personal information display
  - Achievement and progress tracking
  - Activity history and analytics
  - Account settings quick access

#### Settings Tab (`/settings`)

- **Purpose**: App configuration and preferences
- **Features**:
  - Notification preferences
  - Theme selection (light/dark/auto)
  - Account management options
  - Privacy and security settings
  - Support and help resources

## Project Architecture

### State Management

- **Session Context**: Global authentication state management
- **Network State**: Online/offline status tracking
- **Theme Context**: Light/dark mode with system preference detection

### Data Flow

1. **Authentication**: Supabase handles user auth with persistent sessions
2. **Session Provider**: Wraps app with authentication context
3. **Route Protection**: Automatic navigation based on auth state
4. **Data Persistence**: AsyncStorage for offline data and preferences

### Performance Optimizations

- **Lazy Loading**: Route-based code splitting with Expo Router
- **Image Optimization**: Expo Image for efficient image handling
- **Animation Performance**: Reanimated for 60fps animations
- **Network Efficiency**: Smart data fetching with offline fallbacks

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:

- Create an issue in the GitHub repository
- Contact the development team

---

**SkulptaApp** - Building the future of personal fitness technology.

## Styling

The app uses a consistent design system with:

- Gradient backgrounds for headers
- Card-based layouts
- Consistent spacing and typography
- Shadow effects for depth
- Responsive design principles

## Production Ready Features

- Clean folder structure
- TypeScript for type safety
- Consistent error handling
- Accessible UI components
- Safe area handling
- Optimized performance
