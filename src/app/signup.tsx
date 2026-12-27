import { useRouter } from 'expo-router';

import AuthForm from '../components/AuthForm';
import { useApp } from '../context/AppContext';

export default function SignupRoute() {
  const { signUp } = useApp();
  const router = useRouter();

  return (
    <AuthForm
      mode="signup"
      onSubmit={signUp}
      onSwitch={() => router.replace('/login')}
    />
  );
}
