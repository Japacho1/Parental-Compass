import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";

const SIZE_EMOJI: Record<string, { emoji: string; color: [string, string] }> = {
  "poppy seed":              { emoji: "🌱", color: ["#a8e063", "#56ab2f"] },
  "apple seed":              { emoji: "🍏", color: ["#c6f4a8", "#74b853"] },
  "sweet pea":               { emoji: "🫛", color: ["#b8f5b0", "#52b043"] },
  "blueberry":               { emoji: "🫐", color: ["#c5b3f0", "#7b5ea7"] },
  "raspberry":               { emoji: "🍓", color: ["#ffb3c1", "#e8637a"] },
  "green olive":             { emoji: "🫒", color: ["#c5e8a0", "#5f8a3b"] },
  "strawberry":              { emoji: "🍓", color: ["#ffb3c1", "#e8637a"] },
  "lime":                    { emoji: "🍋", color: ["#feffc4", "#c8d800"] },
  "avocado":                 { emoji: "🥑", color: ["#c8f0a0", "#5b8a2e"] },
  "banana":                  { emoji: "🍌", color: ["#fff3a0", "#f5c842"] },
  "ear of corn":             { emoji: "🌽", color: ["#fff3a0", "#f5c842"] },
  "eggplant":                { emoji: "🍆", color: ["#e0b0f0", "#7b2d8b"] },
  "butternut squash":        { emoji: "🎃", color: ["#ffd6a0", "#f5a623"] },
  "head of romaine lettuce": { emoji: "🥬", color: ["#b8f5b0", "#3a9e40"] },
  "small pumpkin":           { emoji: "🎃", color: ["#ffd6a0", "#f5a623"] },
  "small watermelon":        { emoji: "🍉", color: ["#ffb3c1", "#e84545"] },
  "watermelon":              { emoji: "🍉", color: ["#ffb3c1", "#e84545"] },
};

function getFallback(comparison: string): { emoji: string; color: [string, string] } {
  const lower = comparison.toLowerCase();
  for (const [key, val] of Object.entries(SIZE_EMOJI)) {
    if (lower.includes(key) || key.includes(lower)) return val;
  }
  return { emoji: "🌿", color: ["#c8f0c0", "#5bb8a6"] };
}

interface BabySizeCardProps {
  sizeComparison: string;
  babyLength: string;
  babyWeight: string;
  week: number;
  trimesterColor: string;
}

function parseLengthCm(lengthStr: string): number {
  const match = lengthStr.match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

export default function BabySizeCard({
  sizeComparison,
  babyLength,
  babyWeight,
  week,
  trimesterColor,
}: BabySizeCardProps) {
  const colors = useColors();
  const { emoji, color } = SIZE_EMOJI[sizeComparison.toLowerCase()] ?? getFallback(sizeComparison);

  const lengthCm = parseLengthCm(babyLength);
  const maxBarCm = 55;
  const fillPct = Math.min((lengthCm / maxBarCm) * 100, 100);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Title */}
      <Text style={[styles.cardTitle, { color: colors.mutedForeground }]}>
        Baby's Size This Week
      </Text>

      {/* Emoji + measurements row */}
      <View style={styles.mainRow}>
        <LinearGradient
          colors={color}
          style={styles.emojiCircle}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.emoji}>{emoji}</Text>
        </LinearGradient>

        <View style={styles.sizeInfo}>
          <Text style={[styles.sizeLabel, { color: colors.mutedForeground }]}>
            About the size of a
          </Text>
          <Text style={[styles.sizeName, { color: colors.foreground }]}>
            {sizeComparison}
          </Text>

          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: `${trimesterColor}18` }]}>
              <Text style={styles.badgeIcon}>📏</Text>
              <View>
                <Text style={[styles.badgeLabel, { color: trimesterColor }]}>Length</Text>
                <Text style={[styles.badgeValue, { color: trimesterColor }]}>{babyLength}</Text>
              </View>
            </View>
            <View style={[styles.badge, { backgroundColor: `${trimesterColor}18` }]}>
              <Text style={styles.badgeIcon}>⚖️</Text>
              <View>
                <Text style={[styles.badgeLabel, { color: trimesterColor }]}>Weight</Text>
                <Text style={[styles.badgeValue, { color: trimesterColor }]}>{babyWeight}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Size ruler */}
      {lengthCm > 0 && (
        <View style={styles.rulerSection}>
          <View style={styles.rulerLabelRow}>
            <Text style={[styles.rulerLabel, { color: colors.mutedForeground }]}>
              Growth scale (0–55 cm)
            </Text>
            <Text style={[styles.rulerValue, { color: trimesterColor }]}>
              Week {week}: {babyLength}
            </Text>
          </View>

          {/* Track */}
          <View style={[styles.rulerTrack, { backgroundColor: `${trimesterColor}20` }]}>
            <View
              style={[
                styles.rulerFill,
                {
                  width: `${fillPct}%`,
                  backgroundColor: trimesterColor,
                },
              ]}
            />
          </View>

          {/* Scale marks */}
          <View style={styles.rulerMarks}>
            {["0", "10 cm", "25 cm", "40 cm", "55 cm"].map((m) => (
              <Text key={m} style={[styles.rulerMark, { color: colors.mutedForeground }]}>
                {m}
              </Text>
            ))}
          </View>
        </View>
      )}

      {/* Fun fact strip */}
      <View
        style={[
          styles.funFact,
          { backgroundColor: `${trimesterColor}10`, borderColor: `${trimesterColor}28` },
        ]}
      >
        <Text style={styles.funFactEmoji}>{emoji}</Text>
        <Text style={[styles.funFactText, { color: colors.foreground }]}>
          At week {week}, your baby weighs{" "}
          <Text style={{ fontFamily: "Inter_600SemiBold" }}>{babyWeight}</Text> and measures{" "}
          <Text style={{ fontFamily: "Inter_600SemiBold" }}>{babyLength}</Text> — about the
          size of a {sizeComparison}!
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 16,
  },
  cardTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  emojiCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  emoji: {
    fontSize: 52,
    lineHeight: 60,
    textAlign: "center",
  },
  sizeInfo: {
    flex: 1,
    gap: 4,
  },
  sizeLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  sizeName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    textTransform: "capitalize",
    lineHeight: 24,
    flexWrap: "wrap",
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
    flexWrap: "wrap",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  badgeIcon: {
    fontSize: 13,
  },
  badgeLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    opacity: 0.75,
  },
  badgeValue: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  rulerSection: {
    gap: 6,
  },
  rulerLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rulerLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  rulerValue: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  rulerTrack: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  rulerFill: {
    height: 10,
    borderRadius: 5,
  },
  rulerMarks: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 3,
  },
  rulerMark: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
  },
  funFact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  funFactEmoji: {
    fontSize: 26,
    flexShrink: 0,
  },
  funFactText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
});
