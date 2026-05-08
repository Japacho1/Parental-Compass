import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { useColors } from "@/hooks/useColors";

const SIZE_EMOJI: Record<string, { emoji: string; color: [string, string] }> = {
  "poppy seed":              { emoji: "🌱", color: ["#a8e063", "#56ab2f"] },
  "apple seed":              { emoji: "🍏", color: ["#c6f4a8", "#74b853"] },
  "sweet pea":               { emoji: "🫛", color: ["#b8f5b0", "#52b043"] },
  "blueberry":               { emoji: "🫐", color: ["#c5b3f0", "#7b5ea7"] },
  "raspberry":               { emoji: "🍓", color: ["#ffb3c1", "#e8637a"] },
  "green olive":             { emoji: "🫒", color: ["#c5e8a0", "#5f8a3b"] },
  "strawberry":              { emoji: "🍓", color: ["#ffb3c1", "#e8637a"] },
  "lime":                    { emoji: "🍋", color: ["#e8f5a0", "#b5cc18"] },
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
  const barWidth = 260;
  const fillPx = Math.min((lengthCm / maxBarCm) * barWidth, barWidth);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.cardTitle, { color: colors.mutedForeground }]}>Baby's Size This Week</Text>

      <View style={styles.mainRow}>
        {/* Emoji illustration */}
        <LinearGradient
          colors={color}
          style={styles.emojiCircle}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.emoji}>{emoji}</Text>
        </LinearGradient>

        {/* Size info */}
        <View style={styles.sizeInfo}>
          <Text style={[styles.sizeLabel, { color: colors.mutedForeground }]}>About the size of a</Text>
          <Text style={[styles.sizeName, { color: colors.foreground }]}>{sizeComparison}</Text>

          <View style={styles.measurements}>
            <MeasureBadge
              icon="📏"
              label="Length"
              value={babyLength}
              bgColor={`${trimesterColor}15`}
              textColor={trimesterColor}
            />
            <MeasureBadge
              icon="⚖️"
              label="Weight"
              value={babyWeight}
              bgColor={`${trimesterColor}15`}
              textColor={trimesterColor}
            />
          </View>
        </View>
      </View>

      {/* Size ruler / progress bar */}
      {lengthCm > 0 && (
        <View style={styles.rulerSection}>
          <Text style={[styles.rulerLabel, { color: colors.mutedForeground }]}>
            Actual size scale (0 → 55 cm)
          </Text>
          <View style={[styles.rulerTrack, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.rulerFill,
                {
                  width: `${Math.min((lengthCm / maxBarCm) * 100, 100)}%`,
                  backgroundColor: trimesterColor,
                },
              ]}
            />
            <View
              style={[
                styles.rulerDot,
                {
                  left: `${Math.min((lengthCm / maxBarCm) * 100, 100)}%`,
                  backgroundColor: trimesterColor,
                  borderColor: colors.card,
                },
              ]}
            />
          </View>
          <View style={styles.rulerMarks}>
            <Text style={[styles.rulerMark, { color: colors.mutedForeground }]}>0</Text>
            <Text style={[styles.rulerMark, { color: colors.mutedForeground }]}>10 cm</Text>
            <Text style={[styles.rulerMark, { color: colors.mutedForeground }]}>25 cm</Text>
            <Text style={[styles.rulerMark, { color: colors.mutedForeground }]}>40 cm</Text>
            <Text style={[styles.rulerMark, { color: colors.mutedForeground }]}>55 cm</Text>
          </View>
          <Text style={[styles.rulerValue, { color: trimesterColor }]}>
            Week {week}: {babyLength}
          </Text>
        </View>
      )}

      {/* Fun context row */}
      <View style={[styles.funFact, { backgroundColor: `${trimesterColor}10`, borderColor: `${trimesterColor}30` }]}>
        <Text style={styles.funFactEmoji}>{emoji}</Text>
        <Text style={[styles.funFactText, { color: colors.foreground }]}>
          At week {week}, your baby weighs {babyWeight} and is {babyLength} long — about the size of a {sizeComparison}!
        </Text>
      </View>
    </View>
  );
}

function MeasureBadge({
  icon,
  label,
  value,
  bgColor,
  textColor,
}: {
  icon: string;
  label: string;
  value: string;
  bgColor: string;
  textColor: string;
}) {
  return (
    <View style={[styles.measureBadge, { backgroundColor: bgColor }]}>
      <Text style={styles.measureIcon}>{icon}</Text>
      <View>
        <Text style={[styles.measureLabel, { color: textColor, opacity: 0.7 }]}>{label}</Text>
        <Text style={[styles.measureValue, { color: textColor }]}>{value}</Text>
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
    fontSize: 12,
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
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  emoji: {
    fontSize: 52,
    lineHeight: 60,
  },
  sizeInfo: {
    flex: 1,
    gap: 6,
  },
  sizeLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  sizeName: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textTransform: "capitalize",
    lineHeight: 26,
  },
  measurements: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  measureBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  measureIcon: {
    fontSize: 14,
  },
  measureLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
  measureValue: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  rulerSection: {
    gap: 6,
  },
  rulerLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  rulerTrack: {
    height: 8,
    borderRadius: 4,
    position: "relative",
    overflow: "visible",
  },
  rulerFill: {
    height: 8,
    borderRadius: 4,
  },
  rulerDot: {
    position: "absolute",
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    top: -4,
    marginLeft: -8,
  },
  rulerMarks: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  rulerMark: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
  },
  rulerValue: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    marginTop: 2,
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
    fontSize: 28,
  },
  funFactText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
});
