# Attendance Tracking App 📱

A modern, offline-first mobile application for managers to track employee attendance. Built with **React Native**, **Expo**, and **SQLite**.

![App Preview](https://via.placeholder.com/800x400.png?text=Attendance+Tracking+App+Dark+Theme)

## ✨ Features

- **🔐 Manager Authentication**: Secure login for manager use only (Persisted state).
- **👥 Employee Management**: Add, view, and delete employees with auto-generated IDs (EMP001, EMP002...).
- **🗓 Attendance Marking**: Mark attendance by date and shift (Day/Night) with a clean toggle interface.
- **📊 Daily & Monthly Reports**: Instant summaries of attendance counts and individual employee history.
- **🌙 Premium Dark Theme**: A sleek, modern UI designed for performance and readability.
- **📡 Offline-First**: Fully functional without internet using local SQLite storage.

## 🚀 Tech Stack

- **Framework**: [Expo](https://expo.dev/) (React Native)
- **Navigation**: [Expo Router](https://docs.expo.dev/router/introduction/) (Tab Navigation)
- **Database**: [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
- **Storage**: [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
- **Styling**: Vanilla React Native StyleSheet with custom Theme tokens.

## 🛠️ Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/attendance-app.git
   cd attendance-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npx expo start
   ```

4. **Run on your device**:
   - Download the **Expo Go** app on iOS or Android.
   - Scan the QR code appearing in your terminal.

## 🔑 Credentials (Default)

- **Username**: `manager`
- **Password**: `1234`

## 📂 Project Structure

- `app/`: Expo Router pages and layouts.
- `components/`: Reusable UI components.
- `context/`: Authentication state management.
- `database/`: SQLite initialization and repository logic.
- `constants/`: Theme colors and global constants.

## 📄 License

This project is licensed under the MIT License.
