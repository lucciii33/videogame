import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { PRIVACY_URL } from '../api/config';
import { colors, font, radius, space } from '../theme';

export default function AuthScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';

  const openPrivacy = () => {
    Linking.openURL(PRIVACY_URL).catch(() =>
      Alert.alert(
        'No se pudo abrir',
        `Consulta la política de privacidad en:\n${PRIVACY_URL}`,
      ),
    );
  };

  const submit = async () => {
    if (
      !email.trim() ||
      !password.trim() ||
      (isRegister && !firstName.trim())
    ) {
      Alert.alert('Faltan datos', 'Completa los campos para continuar.');
      return;
    }
    setBusy(true);
    try {
      if (isRegister) {
        await register({
          email: email.trim(),
          password,
          firstName: firstName.trim(),
          lastName: 'Detective',
        });
      } else {
        await login({ email: email.trim(), password });
      }
    } catch (e: any) {
      Alert.alert('No se pudo entrar', e?.message || 'Revisa tus datos.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} testID="auth-screen">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.kicker}>ARCHIVO PRIVADO</Text>
          <Text style={styles.title}>Entra como detective</Text>
          <Text style={styles.copy}>
            Tus casos, pistas e interrogatorios quedan ligados a tu cuenta.
          </Text>

          <View style={styles.switcher}>
            <TouchableOpacity
              style={[
                styles.switchBtn,
                mode === 'login' && styles.switchActive,
              ]}
              onPress={() => setMode('login')}
              testID="auth-tab-login"
            >
              <Text
                style={[
                  styles.switchTxt,
                  mode === 'login' && styles.switchTxtActive,
                ]}
              >
                Login
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.switchBtn,
                mode === 'register' && styles.switchActive,
              ]}
              onPress={() => setMode('register')}
              testID="auth-tab-register"
            >
              <Text
                style={[
                  styles.switchTxt,
                  mode === 'register' && styles.switchTxtActive,
                ]}
              >
                Crear cuenta
              </Text>
            </TouchableOpacity>
          </View>

          {isRegister && (
            <TextInput
              style={styles.input}
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Nombre"
              placeholderTextColor={colors.textDim}
              autoCapitalize="words"
              testID="auth-input-firstname"
            />
          )}
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.textDim}
            autoCapitalize="none"
            keyboardType="email-address"
            testID="auth-input-email"
          />
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.textDim}
            secureTextEntry
            testID="auth-input-password"
          />

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={submit}
            disabled={busy}
            testID={'auth-submit'}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryTxt}>
                {isRegister ? 'CREAR CUENTA' : 'ENTRAR'}
              </Text>
            )}
          </TouchableOpacity>

          {isRegister && (
            <Text style={styles.legal}>
              Al crear una cuenta aceptas nuestra{' '}
              <Text style={styles.legalLink} onPress={openPrivacy} testID="auth-privacy">
                política de privacidad
              </Text>
              .
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: space.xl },
  kicker: {
    color: colors.accent,
    fontSize: font.small,
    letterSpacing: 2,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    marginTop: space.sm,
  },
  copy: {
    color: colors.textMuted,
    fontSize: font.body,
    lineHeight: 22,
    marginTop: space.sm,
  },
  switcher: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 4,
    marginTop: space.xl,
    marginBottom: space.md,
  },
  switchBtn: {
    flex: 1,
    paddingVertical: space.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  switchActive: { backgroundColor: colors.bgElevated },
  switchTxt: { color: colors.textMuted, fontWeight: '700' },
  switchTxtActive: { color: colors.gold },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: font.body,
    padding: space.md,
    marginTop: space.sm,
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    padding: space.lg,
    alignItems: 'center',
    marginTop: space.lg,
    minHeight: 54,
  },
  primaryTxt: { color: '#fff', fontWeight: '800', letterSpacing: 1.5 },
  legal: {
    color: colors.textDim,
    fontSize: font.small,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: space.lg,
  },
  legalLink: { color: colors.gold, textDecorationLine: 'underline' },
});
