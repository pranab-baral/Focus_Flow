import { useRouter } from 'expo-router';

import AuthForm from '../components/AuthForm';
import { useApp } from '../context/AppContext';

export default function LoginRoute() {
  const { login } = useApp();
  const router = useRouter();

  return (
    <AuthForm
      mode="login"
      onSubmit={login}
      onSwitch={() => router.replace('/signup')}
    />
  );
}
