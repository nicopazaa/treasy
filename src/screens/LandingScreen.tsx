import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppLanguage } from '../shared/types';
import { t } from '../shared/i18n/i18n';

interface Props {
  language: AppLanguage;
  onContinueWithoutLogin: () => void;
  onLogin: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

const copy = {
  nb: { headline: 'Ett sett om gangen.', intro: 'Skriv fritt eller velg en øvelse. Se hva du løftet sist.', demo: 'Prøv selv', lift: 'Benkpress', volume: 'Volum', less: 'Reduser vekten', more: 'Øk vekten', sets: 'sett', login: 'Logg inn' },
  en: { headline: 'One set at a time.', intro: 'Type a set or pick an exercise. See what you lifted last time.', demo: 'Try it', lift: 'Bench press', volume: 'Volume', less: 'Decrease weight', more: 'Increase weight', sets: 'sets', login: 'Sign in' },
  es: { headline: 'Serie a serie.', intro: 'Escribe o elige un ejercicio. Revisa cuánto levantaste la última vez.', demo: 'Pruébalo', lift: 'Press de banca', volume: 'Volumen', less: 'Reducir peso', more: 'Aumentar peso', sets: 'series', login: 'Iniciar sesión' },
};

// A local example only. No workout data is created by changing the weight.
function LiftDemo({ labels }: { labels: typeof copy.en }) {
  const [kg, setKg] = useState(80);
  const plates = [0, 1, 2, 3].slice(0, Math.ceil((kg - 20) / 25));
  const stack = (reverse: boolean) => (
    <View style={[styles.stack, reverse && { flexDirection: 'row-reverse' }]}>
      {plates.map(i => (
        <View key={i} style={[styles.plate, {
          height: 78 - i * 12,
          backgroundColor: ['#59E8C0', '#42ABEE', '#6B83FA', '#B2BFFD'][i],
        }]} />
      ))}
    </View>
  );
  const step = (delta: number) => {
    const next = kg + delta;
    const disabled = next < 20 || next > 120;
    return (
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={delta < 0 ? labels.less : labels.more}
        disabled={disabled} style={[styles.step, disabled && styles.dim]} onPress={() => setKg(next)}>
        <Text style={styles.sign}>{delta < 0 ? '−' : '+'}</Text>
      </TouchableOpacity>
    );
  };
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.lift}>{labels.lift}</Text>
        <Text style={styles.tag}>{labels.demo.toUpperCase()}</Text>
      </View>
      <View style={styles.barbell} accessible={false}>
        <View style={styles.shaft} />
        <View style={styles.grip} />
        {stack(true)}
        <View style={{ flex: 1 }} />
        {stack(false)}
      </View>
      <View style={styles.row}>
        {step(-5)}
        <Text accessibilityLiveRegion="polite" style={styles.number}>{kg}<Text style={styles.unit}> kg</Text></Text>
        {step(5)}
      </View>
      <View style={[styles.row, styles.stats]}>
        <Text style={styles.label}>3 {labels.sets} × 8 reps</Text>
        <Text style={styles.label}>{labels.volume} <Text style={styles.total}>{kg * 24} kg</Text></Text>
      </View>
    </View>
  );
}

export const LandingScreen: React.FC<Props> = ({
  language, onContinueWithoutLogin, onLogin, onOpenPrivacy, onOpenTerms,
}) => {
  const labels = copy[language === 'nb' || language === 'es' ? language : 'en'];
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.row}>
          <View style={styles.brand}>
            {[14, 25, 19].map((height, i) => (
              <View key={i} style={[styles.mark, { height }]} />
            ))}
            <Text style={styles.wordmark}>Treasy</Text>
          </View>
          <TouchableOpacity accessibilityRole="button" style={styles.login} onPress={onLogin}>
            <Text style={styles.loginText}>{labels.login}</Text>
          </TouchableOpacity>
        </View>
        <Text accessibilityRole="header" style={styles.title}>{labels.headline}</Text>
        <Text style={styles.intro}>{labels.intro}</Text>
        <LiftDemo labels={labels} />
        <TouchableOpacity accessibilityRole="button" style={styles.cta} activeOpacity={0.8} onPress={onContinueWithoutLogin}>
          <Text style={styles.ctaLabel}>{t(language, 'continueWithoutLogin')}</Text>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>
        <Text style={styles.trust}>{t(language, 'landingTrust')}</Text>
        <View style={styles.footer}>
          <Text style={styles.owner}>{t(language, 'landingOwnerLine')}</Text>
          <View style={styles.links}>
            <TouchableOpacity accessibilityRole="link" style={styles.link} onPress={onOpenPrivacy}>
              <Text style={styles.label}>{t(language, 'landingPrivacyLink')}</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="link" style={styles.link} onPress={onOpenTerms}>
              <Text style={styles.label}>{t(language, 'landingTermsLink')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const ink = '#080F1E';
const white = '#F3F7FF';
const mint = '#59E8C0';
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: ink },
  content: { flexGrow: 1, maxWidth: 500, width: '100%', alignSelf: 'center', paddingHorizontal: 22, paddingVertical: 16, justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  mark: { width: 6, borderRadius: 3, backgroundColor: mint, transform: [{ skewX: '-16deg' }] },
  wordmark: { marginLeft: 7, color: white, fontSize: 23, fontWeight: '800', letterSpacing: -1 },
  login: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  loginText: { color: '#A8C7FF', fontWeight: '700', fontSize: 16 },
  title: { color: white, fontSize: 38, fontWeight: '800', letterSpacing: -1.6, lineHeight: 43, marginTop: 26 },
  intro: { color: '#B5C4DB', fontSize: 16, lineHeight: 23, marginTop: 10 },
  card: { marginVertical: 22, borderRadius: 24, padding: 18, borderWidth: 1, borderColor: '#2A3954', backgroundColor: '#121F35' },
  lift: { fontSize: 18, color: white, fontWeight: '700', flexShrink: 1 },
  tag: { color: mint, fontSize: 11, fontWeight: '700', letterSpacing: 1.3 },
  barbell: { height: 116, paddingHorizontal: '9%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  shaft: { position: 'absolute', height: 9, width: '100%', backgroundColor: '#849ABD', borderRadius: 4, borderTopWidth: 2, borderTopColor: '#CFDCF0' },
  grip: { position: 'absolute', height: 9, width: '28%', backgroundColor: '#576D8E' },
  stack: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  plate: { width: 12, borderRadius: 4, borderTopWidth: 3, borderTopColor: 'rgba(255,255,255,0.32)', borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.2)' },
  step: { width: 48, height: 48, backgroundColor: '#223550', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  sign: { fontSize: 26, color: white },
  dim: { opacity: 0.35 },
  number: { fontSize: 36, fontWeight: '800', letterSpacing: -1, color: white, fontVariant: ['tabular-nums'] },
  unit: { fontSize: 17, color: '#B5C4DB', letterSpacing: 0 },
  stats: { marginTop: 18, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#2A3954', flexWrap: 'wrap' },
  label: { color: '#B5C4DB', fontSize: 14 },
  total: { color: mint, fontWeight: '700' },
  cta: { backgroundColor: mint, borderRadius: 17, minHeight: 56, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ctaLabel: { fontSize: 16, fontWeight: '800', color: ink, flexShrink: 1 },
  arrow: { color: ink, fontSize: 24 },
  trust: { color: '#B5C4DB', fontSize: 13, textAlign: 'center', marginTop: 12 },
  footer: { marginTop: 28, alignItems: 'center' },
  owner: { fontSize: 12, color: '#96A8C3', textAlign: 'center' },
  links: { flexDirection: 'row', gap: 18 },
  link: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 5 },
});
