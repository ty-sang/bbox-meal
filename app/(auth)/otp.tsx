import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../store/auth';
import { verifyOtp, sendOtp } from '../../lib/api';
import { Colors, FontSize, Spacing, Radius } from '../../constants/theme';

const OTP_LENGTH = 6;

export default function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const login = useAuthStore((s) => s.login);

  const handleVerify = async () => {
    if (code.length < OTP_LENGTH) return;
    setLoading(true);
    try {
      const { token } = await verifyOtp(phone, code);
      await login(token, phone);
      router.replace('/(tabs)/menu');
    } catch (err: any) {
      Alert.alert('Incorrect code', err.message ?? 'Please try again.');
      setCode('');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await sendOtp(phone);
      Alert.alert('Sent!', 'A new code has been sent to ' + phone);
    } catch {
      Alert.alert('Error', 'Could not resend code.');
    } finally {
      setResending(false);
    }
  };

  // Render digit boxes driven by a hidden TextInput
  const digits = code.split('').concat(Array(OTP_LENGTH - code.length).fill(''));

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Verify your number</Text>
        <Text style={styles.subtitle}>
          We sent a {OTP_LENGTH}-digit code to{'\n'}
          <Text style={styles.phone}>{phone}</Text>
        </Text>

        {/* Digit boxes */}
        <TouchableOpacity activeOpacity={1} onPress={() => inputRef.current?.focus()}>
          <View style={styles.boxRow}>
            {digits.map((d, i) => (
              <View
                key={i}
                style={[
                  styles.box,
                  code.length === i && styles.boxActive,
                  d ? styles.boxFilled : null,
                ]}
              >
                <Text style={styles.boxText}>{d}</Text>
              </View>
            ))}
          </View>
        </TouchableOpacity>

        {/* Hidden input */}
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          keyboardType="number-pad"
          maxLength={OTP_LENGTH}
          value={code}
          onChangeText={(t) => {
            setCode(t.replace(/\D/g, ''));
          }}
          autoFocus
        />

        <TouchableOpacity
          style={[styles.button, (code.length < OTP_LENGTH || loading) && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={code.length < OTP_LENGTH || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Verify</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={handleResend} disabled={resending} style={styles.resend}>
          <Text style={styles.resendText}>
            {resending ? 'Sending…' : "Didn't get a code? Resend"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  inner: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.lg,
  },
  back: { marginBottom: Spacing.sm },
  backText: { color: Colors.primary, fontSize: FontSize.md },
  title: { fontSize: FontSize.xl, fontWeight: '600', color: Colors.textPrimary },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 22 },
  phone: { fontWeight: '600', color: Colors.textPrimary },
  boxRow: { flexDirection: 'row', gap: Spacing.sm, justifyContent: 'center' },
  box: {
    width: 46,
    height: 54,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxActive: { borderColor: Colors.primary },
  boxFilled: { borderColor: Colors.textPrimary },
  boxText: { fontSize: FontSize.xl, fontWeight: '600', color: Colors.textPrimary },
  hiddenInput: { position: 'absolute', opacity: 0, height: 0 },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: FontSize.md, fontWeight: '600' },
  resend: { alignItems: 'center' },
  resendText: { color: Colors.primary, fontSize: FontSize.sm },
});
