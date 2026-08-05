import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useGame} from '../context/GameContext';
import {InterrogationTurn} from '../api/gameService';
import {getCaseVisuals} from '../assets/caseAssets';
import {colors, font, radius, space} from '../theme';

export default function InterrogationScreen({route, navigation}: any) {
  const {suspectId} = route.params;
  const {session, interrogate, refreshSession} = useGame();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [turns, setTurns] = useState<InterrogationTurn[]>([]);
  const [revealBanner, setRevealBanner] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);

  const suspect = session?.case.suspects.find(s => s.id === suspectId);
  const portrait = getCaseVisuals(session?.case.id)?.suspectPortraits[suspectId];

  useEffect(() => {
    refreshSession().then(fresh => {
      const source = fresh || session;
      const existing = source?.interrogations?.[suspectId] || [];
      setTurns(existing);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onSend = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput('');
    const userTurn: InterrogationTurn = {role: 'user', content: text, revealedClueIds: []};
    setTurns(prev => [...prev, userTurn]);
    setSending(true);
    try {
      const res = await interrogate(suspectId, text);
      const aiTurn: InterrogationTurn = {
        role: 'assistant',
        content: res.reply,
        revealedClueIds: res.revealedClueIds,
      };
      setTurns(prev => [...prev, aiTurn]);
      if (res.newClues.length > 0) {
        setRevealBanner(
          `Nueva pista: ${res.newClues.map(c => c.title).join(' · ')}`,
        );
        setTimeout(() => setRevealBanner(null), 4500);
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'No se pudo enviar');
      setTurns(prev => prev.slice(0, -1));
      setInput(text);
    } finally {
      setSending(false);
    }
  };

  if (!suspect) {
    return (
      <SafeAreaView style={styles.safe} testID="interrogation-notfound">
        <Text style={styles.dim}>Sospechoso no encontrado</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']} testID="interrogation-screen">
      <View style={styles.header}>
        <TouchableOpacity testID="interrogation-back" onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Hub</Text>
        </TouchableOpacity>
        <View style={{flex: 1, alignItems: 'center'}}>
          {portrait && <Image source={portrait} style={styles.headerPortrait} />}
          <Text style={styles.headerTitle}>{suspect.name}</Text>
          <Text style={styles.headerSub}>{suspect.displayRole}</Text>
        </View>
        <View style={{width: 50}} />
      </View>

      {revealBanner && (
        <View style={styles.banner} testID="clue-banner">
          <Text style={styles.bannerTxt}>🔍 {revealBanner}</Text>
        </View>
      )}

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
        <FlatList
          ref={listRef}
          data={turns}
          keyExtractor={(_, i) => `t${i}`}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.alibiCard}>
              <Text style={styles.alibiLbl}>COARTADA DECLARADA</Text>
              {portrait && (
                <View style={styles.alibiPortraitFrame}>
                  <Image
                    source={portrait}
                    style={styles.alibiPortrait}
                    resizeMode="contain"
                  />
                </View>
              )}
              <Text style={styles.alibiText}>{suspect.publicAlibi}</Text>
              <Text style={styles.alibiBio}>{suspect.shortBio}</Text>
            </View>
          }
          renderItem={({item, index}) => (
            <View
              testID={`turn-${index}-${item.role}`}
              style={[
                styles.bubble,
                item.role === 'user' ? styles.bubbleUser : styles.bubbleSuspect,
              ]}>
              <Text
                style={[
                  styles.bubbleAuthor,
                  item.role === 'user' ? styles.bubbleAuthorUser : styles.bubbleAuthorSuspect,
                ]}>
                {item.role === 'user' ? 'TÚ' : suspect.name.toUpperCase()}
              </Text>
              <Text style={styles.bubbleText}>{item.content}</Text>
              {item.revealedClueIds && item.revealedClueIds.length > 0 && (
                <Text style={styles.revealTag} testID={`reveal-tag-${index}`}>
                  🔍 reveló: {item.revealedClueIds.join(', ')}
                </Text>
              )}
            </View>
          )}
          onContentSizeChange={() => listRef.current?.scrollToEnd({animated: true})}
        />

        <View style={styles.composer}>
          <TextInput
            testID="interrogation-input"
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={`Pregunta a ${suspect.name.split(' ')[0]}...`}
            placeholderTextColor={colors.textDim}
            multiline
            editable={!sending}
          />
          <TouchableOpacity
            testID="interrogation-send"
            style={[styles.sendBtn, (!input.trim() || sending) && styles.sendDisabled]}
            onPress={onSend}
            disabled={!input.trim() || sending}>
            {sending ? (
              <ActivityIndicator color="#fff" size="small" testID="interrogation-spinner" />
            ) : (
              <Text style={styles.sendTxt}>→</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backLink: {color: colors.gold, fontSize: font.body, fontWeight: '600', width: 50},
  headerTitle: {color: colors.text, fontSize: font.subheading, fontWeight: '700'},
  headerSub: {color: colors.textMuted, fontSize: font.tiny, marginTop: 2},
  headerPortrait: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  banner: {backgroundColor: colors.goldDim, paddingVertical: space.sm, paddingHorizontal: space.lg},
  bannerTxt: {color: colors.text, fontSize: font.small, fontWeight: '600'},
  list: {padding: space.lg, paddingBottom: space.md},
  alibiCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.lg,
    borderLeftWidth: 2,
    borderLeftColor: colors.gold,
  },
  alibiPortraitFrame: {
    width: '100%',
    height: 240,
    borderRadius: radius.md,
    marginTop: space.sm,
    marginBottom: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
    overflow: 'hidden',
  },
  alibiPortrait: {
    width: '100%',
    height: '100%',
  },
  alibiLbl: {color: colors.gold, fontSize: font.tiny, letterSpacing: 1.5, fontWeight: '700'},
  alibiText: {color: colors.text, fontSize: font.body, lineHeight: 22, marginTop: 4},
  alibiBio: {
    color: colors.textMuted,
    fontSize: font.small,
    lineHeight: 19,
    marginTop: space.sm,
    fontStyle: 'italic',
  },
  bubble: {borderRadius: radius.md, padding: space.md, marginBottom: space.sm, maxWidth: '92%'},
  bubbleUser: {backgroundColor: colors.bubbleUser, alignSelf: 'flex-end'},
  bubbleSuspect: {backgroundColor: colors.bubbleSuspect, alignSelf: 'flex-start'},
  bubbleAuthor: {fontSize: font.tiny, letterSpacing: 1, fontWeight: '700', marginBottom: 4},
  bubbleAuthorUser: {color: '#7fb0d8'},
  bubbleAuthorSuspect: {color: colors.gold},
  bubbleText: {color: colors.text, fontSize: font.body, lineHeight: 21},
  revealTag: {color: colors.gold, fontSize: font.tiny, marginTop: 6, fontStyle: 'italic'},
  composer: {
    flexDirection: 'row',
    padding: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bgElevated,
  },
  input: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    color: colors.text,
    fontSize: font.body,
    maxHeight: 120,
    minHeight: 42,
  },
  sendBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    width: 48,
    marginLeft: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {opacity: 0.4},
  sendTxt: {color: '#fff', fontSize: 24, fontWeight: '700'},
  dim: {color: colors.textMuted, padding: space.lg, fontStyle: 'italic'},
});
