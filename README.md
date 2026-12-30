FocusFlow

Plan better. Focus deeper. Get things done.

FocusFlow is a productivity and focus-management application built with React Native, Expo, and Firebase. It combines task management, Pomodoro sessions, music playback, habit tracking, mood tracking, reminders, and productivity insights into one unified experience.

The goal is to help users organize their daily routines, maintain focus, build consistent habits, and understand their productivity patterns.

✨ Features

📅 Task Management

Create, edit, and organize tasks.

Set priorities, categories, deadlines, and schedules.

Support recurring tasks and reminders.

Add notes and subtasks.

Search and filter tasks by status and schedule.

🎯 Focus & Pomodoro

Focus, short-break, and long-break sessions.

Link focus sessions to tasks.

Track daily and weekly focus statistics.

Maintain productivity streaks.

Review completed sessions and outcomes.

🎵 Audio Player

Built-in audio playback.

Import audio files from device storage.

Shuffle and repeat playback modes.

Favorites and recently played tracks.

Volume control, seeking, and sleep timer.

Background playback and lock-screen controls.

😊 Mood Tracking

Daily five-level mood check-ins.

Optional personal reflections.

Mood-based audio suggestions.

Mood observations in productivity insights.

🔔 Reminders

Custom daily reminders.

Notification preferences.

Scheduled notifications.

📊 Productivity Insights

Smart Daily Planner.

Priority-based task ranking.

Schedule conflict detection.

Mood-aware duration suggestions.

Weekly focus statistics and charts.

Category-based workload breakdown.

Productivity data export.

🔄 Habit Tracking

Daily habit tracking.

Streak counters.

Weekly consistency statistics.

📱 Home-Screen Widgets

Native Android and iOS widgets.

Daily task progress.

Pending task previews.

Current focus status.

Upcoming reminders.

☁️ Firebase & Data Management

Firebase Authentication.

Cloud Firestore synchronization.

Offline-first data persistence.

User-specific Firestore security rules.

🎨 User Experience

Light, dark, and system themes.

Reusable UI component system.

Five-tab navigation.

Deep-link support.

Responsive application interface.

🛠️ Tech Stack

Technology

Purpose

React Native

Mobile application development

Expo

Development and native integrations

Expo Router

Navigation and routing

TypeScript

Type-safe development

Firebase Authentication

User authentication

Cloud Firestore

Cloud database and synchronization

Expo Audio

Audio playback

Expo Notifications

Notifications and reminders

Expo Document Picker

Local audio imports

Expo Widgets

Native home-screen widgets

Jetpack Compose

Android widget implementation

WidgetKit

iOS widget implementation

📂 Project Structure

FocusFlow/
├── src/
│   ├── app/              # Expo Router screens and navigation
│   ├── components/
│   │   └── ui/           # Reusable UI components
│   ├── widgets/          # Native widget integration
│   ├── context/          # Application and theme state
│   ├── hooks/            # Custom application hooks
│   ├── services/         # Firebase, audio and notifications
│   └── utils/            # Shared utilities and planner logic
├── assets/
│   └── Music/            # Audio assets
├── firestore.rules       # Firestore security rules
├── app.json              # Expo configuration
├── package.json
└── README.md

Update this structure if your actual directory names differ.

🚀 Getting Started

Prerequisites

Node.js

npm

Expo development environment

Firebase project and configuration

Android Studio or Xcode for native development

Installation

Clone the repository:

git clone <YOUR_REPOSITORY_URL>

Navigate into the project:

cd FocusFlow

Install dependencies:

npm install

Configure the existing Firebase integration using the project's expected configuration.

Start the development server:

npx expo start

For native development builds:

npx expo run:android
npx expo run:ios

Some native features, including home-screen widgets and lock-screen media controls, require a compatible native development build rather than Expo Go.

🧪 Code Quality & Verification

The following checks have been successfully completed:

npx tsc --noEmit
npx eslint .
npx expo export --platform android

🔐 Security

FocusFlow uses Firebase Authentication and Firestore security rules designed to restrict user data access to the corresponding authenticated user.

🗺️ Development Status

FocusFlow is currently in an advanced development stage.

Implemented:

Core productivity modules.

Audio playback and focus management.

Habit and mood tracking.

Productivity insights.

Firebase synchronization.

Native widget implementation.

Remaining before production release:

Deploy Firestore security rules.

Optimize and reduce bundled audio asset size.

Verify native functionality on physical Android and iOS devices.

Conduct broader testing for notifications, widgets, synchronization, and background behavior.

Complete production release preparation.

🎯 Vision

FocusFlow aims to become an all-in-one personal productivity companion that connects planning, focus, habits, audio, and self-reflection into a seamless daily workflow.

PLAN → FOCUS → EXECUTE → TRACK → REFLECT

# FocusFlow

**Plan better. Focus deeper. Get things done.**

FocusFlow is a productivity and focus-management application built with React Native, Expo, and Firebase. It combines task management, Pomodoro sessions, music playback, habit tracking, mood tracking, reminders, and productivity insights into one unified experience.

The goal is to help users organize their daily routines, maintain focus, build consistent habits, and understand their productivity patterns.

## ✨ Features

### 📅 Task Management
- Create, edit, and organize tasks.
- Set priorities, categories, deadlines, and schedules.
- Support recurring tasks and reminders.
- Add notes and subtasks.
- Search and filter tasks by status and schedule.

### 🎯 Focus & Pomodoro
- Focus, short-break, and long-break sessions.
- Link focus sessions to tasks.
- Track daily and weekly focus statistics.
- Maintain productivity streaks.
- Review completed sessions and outcomes.

### 🎵 Audio Player
- Built-in audio playback.
- Import audio files from device storage.
- Shuffle and repeat playback modes.
- Favorites and recently played tracks.
- Volume control, seeking, and sleep timer.
- Background playback and lock-screen controls.

### 😊 Mood Tracking
- Daily five-level mood check-ins.
- Optional personal reflections.
- Mood-based audio suggestions.
- Mood observations in productivity insights.

### 🔔 Reminders
- Custom daily reminders.
- Notification preferences.
- Scheduled notifications.

### 📊 Productivity Insights
- Smart Daily Planner.
- Priority-based task ranking.
- Schedule conflict detection.
- Mood-aware duration suggestions.
- Weekly focus statistics and charts.
- Category-based workload breakdown.
- Productivity data export.

### 🔄 Habit Tracking
- Daily habit tracking.
- Streak counters.
- Weekly consistency statistics.

### 📱 Home-Screen Widgets
- Native Android and iOS widgets.
- Daily task progress.
- Pending task previews.
- Current focus status.
- Upcoming reminders.

### ☁️ Firebase & Data Management
- Firebase Authentication.
- Cloud Firestore synchronization.
- Offline-first data persistence.
- User-specific Firestore security rules.

### 🎨 User Experience
- Light, dark, and system themes.
- Reusable UI component system.
- Five-tab navigation.
- Deep-link support.
- Responsive application interface.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo | Development and native integrations |
| Expo Router | Navigation and routing |
| TypeScript | Type-safe development |
| Firebase Authentication | User authentication |
| Cloud Firestore | Cloud database and synchronization |
| Expo Audio | Audio playback |
| Expo Notifications | Notifications and reminders |
| Expo Document Picker | Local audio imports |
| Expo Widgets | Native home-screen widgets |
| Jetpack Compose | Android widget implementation |
| WidgetKit | iOS widget implementation |

## 📂 Project Structure

```text
FocusFlow/
├── src/
│   ├── app/              # Expo Router screens and navigation
│   ├── components/
│   │   └── ui/           # Reusable UI components
│   ├── widgets/          # Native widget integration
│   ├── context/          # Application and theme state
│   ├── hooks/            # Custom application hooks
│   ├── services/         # Firebase, audio and notifications
│   └── utils/            # Shared utilities and planner logic
├── assets/
│   └── Music/            # Audio assets
├── firestore.rules       # Firestore security rules
├── app.json              # Expo configuration
├── package.json
└── README.md
```

*Update this structure if your actual directory names differ.*

## 🚀 Getting Started

### Prerequisites
- Node.js
- npm
- Expo development environment
- Firebase project and configuration
- Android Studio or Xcode for native development

### Installation

1. Clone the repository:

```bash
git clone <YOUR_REPOSITORY_URL>
```

2. Navigate into the project:

```bash
cd FocusFlow
```

3. Install dependencies:

```bash
npm install
```

4. Configure the existing Firebase integration using the project's expected configuration.

5. Start the development server:

```bash
npx expo start
```

For native development builds:

```bash
npx expo run:android
npx expo run:ios
```

Some native features, including home-screen widgets and lock-screen media controls, require a compatible native development build rather than Expo Go.

## 🧪 Code Quality & Verification

The following checks have been successfully completed:

```bash
npx tsc --noEmit
npx eslint .
npx expo export --platform android
```

## 🔐 Security

FocusFlow uses Firebase Authentication and Firestore security rules designed to restrict user data access to the corresponding authenticated user.

## 🗺️ Development Status

FocusFlow is currently in an advanced development stage.

**Implemented:**
- Core productivity modules.
- Audio playback and focus management.
- Habit and mood tracking.
- Productivity insights.
- Firebase synchronization.
- Native widget implementation.

**Remaining before production release:**
- Deploy Firestore security rules.
- Optimize and reduce bundled audio asset size.
- Verify native functionality on physical Android and iOS devices.
- Conduct broader testing for notifications, widgets, synchronization, and background behavior.
- Complete production release preparation.

## 🎯 Vision

FocusFlow aims to become an all-in-one personal productivity companion that connects planning, focus, habits, audio, and self-reflection into a seamless daily workflow.

**PLAN → FOCUS → EXECUTE → TRACK → REFLECT**
