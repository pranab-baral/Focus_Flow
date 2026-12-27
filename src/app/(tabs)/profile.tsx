import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../../context/AppContext';
import ProfileScreen from '../../features/profile/screens/ProfileScreen';
import { useTheme } from '../../theme/ThemeContext';

export default function ProfileTab() {
  const { colors } = useTheme();
  const {
    user,
    profile,
    logout,
    nameDraft,
    setNameDraft,
    saveName,
    completedTaskCount,
    reminders,
    notificationPreferences,
    addReminder,
    toggleReminder,
    deleteReminder,
    updateNotificationPreferences,
  } = useApp();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ProfileScreen
        email={user?.email ?? ''}
        name={profile.name}
        onLogout={logout}
        nameDraft={nameDraft}
        setNameDraft={setNameDraft}
        saveName={saveName}
        completedSessions={profile.completedSessions}
        completedTasks={completedTaskCount}
        reminders={reminders}
        notificationPreferences={notificationPreferences}
        onAddReminder={addReminder}
        onToggleReminder={toggleReminder}
        onDeleteReminder={deleteReminder}
        onUpdatePreferences={updateNotificationPreferences}
      />
    </SafeAreaView>
  );
}
