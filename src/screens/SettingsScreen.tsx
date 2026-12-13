import React, {useState} from 'react';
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
import {SafeAreaView} from 'react-native-safe-area-context';
import {ArrowLeft, ChevronRight, LogOut, ShieldCheck, Trash2} from 'lucide-react-native';
import {useAuth} from '../context/AuthContext';
import {PRIVACY_URL} from '../api/config';
import {colors, font, radius, space} from '../theme';

export default function SettingsScreen({navigation}: any) {
  const {user, logout, deleteAccount} = useAuth();
  // El borrado se despliega en dos pasos: primero hay que abrir la zona roja,
  // luego confirmar contraseña. Un solo botón sería demasiado fácil de tocar
  // sin querer para algo irreversible.
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const openPrivacy = async () => {
    try {
      await Linking.openURL(PRIVACY_URL);
    } catch {
      Alert.alert(
        'No se pudo abrir',
        `Consulta la política de privacidad en:\n${PRIVACY_URL}`,
      );
    }
  };

  const onLogout = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      {text: 'Cancelar', style: 'cancel'},
      {text: 'Cerrar sesión', style: 'destructive', onPress: () => logout()},
    ]);
  };

  const onDelete = () => {
    if (!password.trim()) {
      Alert.alert('Falta la contraseña', 'Escribe tu contraseña para confirmar.');
      return;
    }
    Alert.alert(
      'Eliminar cuenta',
      'Se borrarán tu cuenta y todas tus partidas, incluidos los interrogatorios. Esta acción no se puede deshacer.',
      [
        {text: 'Cancelar', style: 'cancel'},
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              // Al terminar, el usuario queda sin token y el navigator lo
              // devuelve solo a la pantalla de login: no hay que navegar.
              await deleteAccount(password);
            } catch (e: any) {
              Alert.alert('No se pudo eliminar', e?.message || 'Inténtalo de nuevo.');
              setBusy(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']} testID="settings-screen">
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={12}
            testID="settings-back">
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Ajustes</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {user && (
            <View style={styles.card}>
              <Text style={styles.label}>DETECTIVE</Text>
              <Text style={styles.value}>{user.firstName}</Text>
              <Text style={styles.email}>{user.email}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.row}
            onPress={openPrivacy}
            testID="settings-privacy">
            <ShieldCheck size={20} color={colors.gold} />
            <Text style={styles.rowTxt}>Política de privacidad</Text>
            <ChevronRight size={18} color={colors.textDim} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={onLogout}
            testID="settings-logout">
            <LogOut size={20} color={colors.textMuted} />
            <Text style={styles.rowTxt}>Cerrar sesión</Text>
          </TouchableOpacity>

          <Text style={styles.sectionLabel}>ZONA DE PELIGRO</Text>

          {!confirming ? (
            <TouchableOpacity
              style={[styles.row, styles.rowDanger]}
              onPress={() => setConfirming(true)}
              testID="settings-delete-account">
              <Trash2 size={20} color={colors.danger} />
              <Text style={[styles.rowTxt, styles.dangerTxt]}>Eliminar cuenta</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.card, styles.dangerCard]}>
              <Text style={styles.dangerTitle}>Eliminar cuenta</Text>
              <Text style={styles.dangerBody}>
                Se borrarán de forma permanente tu cuenta, tu progreso y todas
                tus conversaciones con los sospechosos. No se puede deshacer.
              </Text>
              <Text style={styles.dangerBody}>
                Podrás volver a registrarte con este mismo correo, pero
                empezarías desde cero.
              </Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Confirma tu contraseña"
                placeholderTextColor={colors.textDim}
                secureTextEntry
                autoCapitalize="none"
                editable={!busy}
                testID="settings-delete-password"
              />
              <TouchableOpacity
                style={[styles.deleteBtn, busy && styles.btnDisabled]}
                onPress={onDelete}
                disabled={busy}
                testID="settings-delete-confirm">
                {busy ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.deleteBtnTxt}>ELIMINAR DEFINITIVAMENTE</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setConfirming(false);
                  setPassword('');
                }}
                disabled={busy}>
                <Text style={styles.cancelTxt}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.lg,
  },
  title: {color: colors.text, fontSize: font.title, fontWeight: '700'},
  scroll: {paddingHorizontal: space.lg, paddingBottom: space.xxl},

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    marginBottom: space.md,
  },
  label: {
    color: colors.textMuted,
    fontSize: font.tiny,
    letterSpacing: 2,
    fontWeight: '700',
  },
  value: {
    color: colors.text,
    fontSize: font.subheading,
    fontWeight: '700',
    marginTop: 4,
  },
  email: {color: colors.textMuted, fontSize: font.small, marginTop: 2},

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.lg,
    paddingVertical: space.lg,
    marginBottom: space.md,
  },
  rowTxt: {flex: 1, color: colors.text, fontSize: font.body},
  rowDanger: {borderColor: colors.accentDim},
  dangerTxt: {color: colors.danger, fontWeight: '600'},

  sectionLabel: {
    color: colors.textDim,
    fontSize: font.tiny,
    letterSpacing: 2,
    fontWeight: '700',
    marginTop: space.lg,
    marginBottom: space.md,
    marginLeft: space.xs,
  },

  dangerCard: {borderColor: colors.accentDim},
  dangerTitle: {
    color: colors.danger,
    fontSize: font.subheading,
    fontWeight: '700',
    marginBottom: space.sm,
  },
  dangerBody: {
    color: colors.textMuted,
    fontSize: font.small,
    lineHeight: 19,
    marginBottom: space.sm,
  },
  input: {
    backgroundColor: colors.bgElevated,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: font.body,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    marginTop: space.sm,
  },
  deleteBtn: {
    backgroundColor: colors.danger,
    borderRadius: radius.sm,
    alignItems: 'center',
    paddingVertical: space.md,
    marginTop: space.md,
  },
  btnDisabled: {opacity: 0.6},
  deleteBtnTxt: {
    color: '#fff',
    fontSize: font.small,
    fontWeight: '800',
    letterSpacing: 1,
  },
  cancelTxt: {
    color: colors.textMuted,
    fontSize: font.small,
    textAlign: 'center',
    paddingVertical: space.md,
  },
});
