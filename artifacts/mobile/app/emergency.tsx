import React, { useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp, type EmergencyContact } from "@/contexts/AppContext";

const PREGNANCY_DANGER_SIGNS = [
  { sign: "Heavy vaginal bleeding", severity: "critical" },
  { sign: "Severe abdominal pain", severity: "critical" },
  { sign: "Severe headache with visual changes", severity: "critical" },
  { sign: "High fever (>38°C / 100.4°F)", severity: "critical" },
  { sign: "Difficulty breathing", severity: "critical" },
  { sign: "Baby not moving", severity: "high" },
  { sign: "Swelling of face or hands", severity: "high" },
  { sign: "Burning/painful urination", severity: "medium" },
  { sign: "Persistent vomiting", severity: "medium" },
];

const BABY_DANGER_SIGNS = [
  { sign: "Difficulty breathing / fast breathing", severity: "critical" },
  { sign: "Blue or pale skin color", severity: "critical" },
  { sign: "Seizures or convulsions", severity: "critical" },
  { sign: "Unresponsive or very limp", severity: "critical" },
  { sign: "High fever >38°C in baby <3 months", severity: "critical" },
  { sign: "Refusing all feeds", severity: "high" },
  { sign: "Yellowing of skin (jaundice)", severity: "high" },
  { sign: "Bulging fontanelle (soft spot)", severity: "high" },
  { sign: "Unusual crying / inconsolable", severity: "medium" },
];

const FIRST_AID_TIPS = [
  { title: "Baby Choking", steps: ["Call emergency services immediately", "Give 5 back blows between shoulder blades", "Give 5 chest thrusts", "Repeat until object dislodged or help arrives"] },
  { title: "Baby Fever", steps: ["Measure temperature with thermometer", "Remove excess clothing", "Give age-appropriate medication if advised by doctor", "Keep baby hydrated", "Seek care if fever >38°C in baby under 3 months"] },
  { title: "Umbilical Cord Care", steps: ["Keep the cord stump clean and dry", "Fold diaper below the cord", "Do not submerge in water", "Watch for signs of infection: redness, swelling, foul smell"] },
];

export default function EmergencyScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { emergencyContacts, addEmergencyContact, deleteEmergencyContact } = useApp();

  const [showAddContact, setShowAddContact] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRelation, setNewRelation] = useState("");
  const [activeSection, setActiveSection] = useState<"contacts" | "pregnancy" | "baby" | "firstaid">("contacts");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() =>
      Alert.alert("Cannot call", "Phone calling is not available on this device")
    );
  };

  const handleAddContact = async () => {
    if (!newName.trim() || !newPhone.trim()) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const contact: EmergencyContact = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: newName.trim(),
      phone: newPhone.trim(),
      relationship: newRelation.trim() || "Contact",
    };
    await addEmergencyContact(contact);
    setNewName("");
    setNewPhone("");
    setNewRelation("");
    setShowAddContact(false);
  };

  const severityColor = (severity: string) =>
    severity === "critical" ? "#E84545" : severity === "high" ? "#F5A623" : "#5BB8A6";

  const sections = [
    { key: "contacts" as const, label: "Contacts", icon: "call-outline" as const },
    { key: "pregnancy" as const, label: "Pregnancy", icon: "heart-outline" as const },
    { key: "baby" as const, label: "Baby Signs", icon: "happy-outline" as const },
    { key: "firstaid" as const, label: "First Aid", icon: "medical-outline" as const },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Emergency & Safety</Text>
        <View style={{ width: 44 }} />
      </View>

      <TouchableOpacity
        style={styles.emergencyCallBtn}
        onPress={() => handleCall("911")}
        activeOpacity={0.85}
      >
        <View style={styles.emergencyCallInner}>
          <Ionicons name="call" size={32} color="#fff" />
          <View>
            <Text style={styles.emergencyCallTitle}>Emergency Services</Text>
            <Text style={styles.emergencyCallSub}>Tap to call 911</Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={[styles.tabBar, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        {sections.map((s) => (
          <TouchableOpacity
            key={s.key}
            style={[styles.tab, activeSection === s.key && { backgroundColor: colors.card }]}
            onPress={() => setActiveSection(s.key)}
          >
            <Ionicons
              name={s.icon}
              size={16}
              color={activeSection === s.key ? colors.primary : colors.mutedForeground}
            />
            <Text style={[styles.tabLabel, { color: activeSection === s.key ? colors.primary : colors.mutedForeground }]}>
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {activeSection === "contacts" && (
          <View style={{ gap: 12 }}>
            <TouchableOpacity
              style={[styles.addContactBtn, { borderColor: colors.primary, backgroundColor: colors.secondary }]}
              onPress={() => setShowAddContact(true)}
            >
              <Ionicons name="person-add-outline" size={20} color={colors.primary} />
              <Text style={[styles.addContactBtnText, { color: colors.primary }]}>Add Emergency Contact</Text>
            </TouchableOpacity>

            {showAddContact && (
              <View style={[styles.addForm, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <TextInput style={[styles.formInput, { color: colors.foreground, borderColor: colors.border }]} placeholder="Name" placeholderTextColor={colors.mutedForeground} value={newName} onChangeText={setNewName} />
                <TextInput style={[styles.formInput, { color: colors.foreground, borderColor: colors.border }]} placeholder="Phone number" placeholderTextColor={colors.mutedForeground} value={newPhone} onChangeText={setNewPhone} keyboardType="phone-pad" />
                <TextInput style={[styles.formInput, { color: colors.foreground, borderColor: colors.border }]} placeholder="Relationship (optional)" placeholderTextColor={colors.mutedForeground} value={newRelation} onChangeText={setNewRelation} />
                <View style={styles.formRow}>
                  <TouchableOpacity style={[styles.formBtn, { borderColor: colors.border }]} onPress={() => setShowAddContact(false)}>
                    <Text style={[styles.formBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.formBtn, { backgroundColor: colors.primary, borderColor: colors.primary }]} onPress={handleAddContact}>
                    <Text style={[styles.formBtnText, { color: colors.primaryForeground }]}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {emergencyContacts.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="call-outline" size={40} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  Add emergency contacts for quick access
                </Text>
              </View>
            ) : (
              emergencyContacts.map((contact) => (
                <View key={contact.id} style={[styles.contactCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.contactAvatar, { backgroundColor: colors.secondary }]}>
                    <Ionicons name="person" size={24} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.contactName, { color: colors.foreground }]}>{contact.name}</Text>
                    <Text style={[styles.contactRelation, { color: colors.mutedForeground }]}>{contact.relationship}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.callBtn, { backgroundColor: "#5BB8A6" }]}
                    onPress={() => handleCall(contact.phone)}
                  >
                    <Ionicons name="call" size={18} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteEmergencyContact(contact.id)}>
                    <Ionicons name="trash-outline" size={20} color={colors.mutedForeground} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {activeSection === "pregnancy" && (
          <View style={{ gap: 8 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Seek immediate care for these signs:</Text>
            {PREGNANCY_DANGER_SIGNS.map((item, i) => (
              <View key={i} style={[styles.dangerRow, { backgroundColor: colors.card, borderColor: `${severityColor(item.severity)}40` }]}>
                <Ionicons name="alert-circle" size={20} color={severityColor(item.severity)} />
                <Text style={[styles.dangerText, { color: colors.foreground }]}>{item.sign}</Text>
                <View style={[styles.severityBadge, { backgroundColor: `${severityColor(item.severity)}20` }]}>
                  <Text style={[styles.severityText, { color: severityColor(item.severity) }]}>{item.severity}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {activeSection === "baby" && (
          <View style={{ gap: 8 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Seek immediate care if your baby has:</Text>
            {BABY_DANGER_SIGNS.map((item, i) => (
              <View key={i} style={[styles.dangerRow, { backgroundColor: colors.card, borderColor: `${severityColor(item.severity)}40` }]}>
                <Ionicons name="alert-circle" size={20} color={severityColor(item.severity)} />
                <Text style={[styles.dangerText, { color: colors.foreground }]}>{item.sign}</Text>
                <View style={[styles.severityBadge, { backgroundColor: `${severityColor(item.severity)}20` }]}>
                  <Text style={[styles.severityText, { color: severityColor(item.severity) }]}>{item.severity}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {activeSection === "firstaid" && (
          <View style={{ gap: 16 }}>
            {FIRST_AID_TIPS.map((tip, i) => (
              <View key={i} style={[styles.firstAidCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.firstAidHeader}>
                  <Ionicons name="medkit-outline" size={22} color="#E84545" />
                  <Text style={[styles.firstAidTitle, { color: colors.foreground }]}>{tip.title}</Text>
                </View>
                {tip.steps.map((step, j) => (
                  <View key={j} style={styles.stepRow}>
                    <View style={[styles.stepNum, { backgroundColor: colors.primary }]}>
                      <Text style={styles.stepNumText}>{j + 1}</Text>
                    </View>
                    <Text style={[styles.stepText, { color: colors.foreground }]}>{step}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 16 },
  backBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  emergencyCallBtn: { marginHorizontal: 20, marginBottom: 16, borderRadius: 18, backgroundColor: "#E84545", padding: 20 },
  emergencyCallInner: { flexDirection: "row", alignItems: "center", gap: 20 },
  emergencyCallTitle: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold" },
  emergencyCallSub: { color: "rgba(255,255,255,0.8)", fontSize: 14, fontFamily: "Inter_400Regular" },
  tabBar: { flexDirection: "row", marginHorizontal: 20, borderRadius: 14, padding: 4, borderWidth: 1, marginBottom: 16 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 10, borderRadius: 10 },
  tabLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  content: { paddingHorizontal: 20 },
  addContactBtn: { flexDirection: "row", alignItems: "center", gap: 10, padding: 16, borderRadius: 14, borderWidth: 1.5, borderStyle: "dashed" },
  addContactBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  addForm: { borderRadius: 14, padding: 16, borderWidth: 1, gap: 10 },
  formInput: { height: 48, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  formRow: { flexDirection: "row", gap: 10 },
  formBtn: { flex: 1, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 10, borderWidth: 1 },
  formBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  emptyState: { alignItems: "center", gap: 12, paddingVertical: 40 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  contactCard: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 16, borderWidth: 1 },
  contactAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  contactName: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  contactRelation: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  callBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  dangerRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  dangerText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  severityBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  severityText: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" },
  firstAidCard: { borderRadius: 16, padding: 18, borderWidth: 1, gap: 12 },
  firstAidHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  firstAidTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  stepRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  stepNum: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  stepNumText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  stepText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
});
