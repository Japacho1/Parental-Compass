import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { useColors } from "@/hooks/useColors";
import { getWHOData, interpolatePercentile } from "@/data/whoGrowthData";

interface DataPoint {
  date: string;
  value: number;
}

interface GrowthChartProps {
  type: "weight" | "height";
  gender: "male" | "female" | "unknown";
  birthDate: string;
  records: DataPoint[];
  unit: string;
  color: string;
}

const CHART_HEIGHT = 220;
const PAD_LEFT = 38;
const PAD_RIGHT = 16;
const PAD_TOP = 12;
const PAD_BOTTOM = 28;

function ageInMonths(birthDate: string, measureDate: string): number {
  const birth = new Date(birthDate + "T12:00:00");
  const meas = new Date(measureDate + "T12:00:00");
  return Math.max(0, (meas.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24 * 30.4375));
}

export default function GrowthChart({ type, gender, birthDate, records, unit, color }: GrowthChartProps) {
  const colors = useColors();

  const chartData = useMemo(() => {
    const whoData = getWHOData(type, gender);

    const babyPoints = records
      .map((r) => ({ age: ageInMonths(birthDate, r.date), value: r.value, date: r.date }))
      .sort((a, b) => a.age - b.age);

    const babyMaxAge = babyPoints.length > 0 ? Math.max(...babyPoints.map((p) => p.age)) : 0;
    const maxAgeDisplay = Math.max(24, Math.ceil(babyMaxAge) + 2);
    const minAgeDisplay = 0;

    const allValues = [
      ...whoData.map((d) => d.p3),
      ...whoData.map((d) => d.p97),
      ...babyPoints.map((p) => p.value),
    ];
    const minVal = Math.floor(Math.min(...allValues) * 0.97);
    const maxVal = Math.ceil(Math.max(...allValues) * 1.03);

    return { whoData, babyPoints, minAgeDisplay, maxAgeDisplay, minVal, maxVal };
  }, [type, gender, birthDate, records]);

  const { whoData, babyPoints, minAgeDisplay, maxAgeDisplay, minVal, maxVal } = chartData;

  const [chartW, setChartW] = React.useState(320);
  const plotW = chartW - PAD_LEFT - PAD_RIGHT;
  const plotH = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

  const toX = (age: number) => PAD_LEFT + ((age - minAgeDisplay) / (maxAgeDisplay - minAgeDisplay)) * plotW;
  const toY = (val: number) => PAD_TOP + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;

  const whoPoints = (percentile: keyof typeof whoData[0]) =>
    whoData.map((d) => `${toX(d.ageMonths)},${toY(d[percentile] as number)}`).join(" ");

  const bandPath = (() => {
    const top = whoData.map((d) => `${toX(d.ageMonths)},${toY(d.p97)}`).join(" ");
    const bottom = whoData
      .slice()
      .reverse()
      .map((d) => `${toX(d.ageMonths)},${toY(d.p3)}`)
      .join(" ");
    return `${top} ${bottom}`;
  })();

  const babyPath = babyPoints.length > 1
    ? babyPoints.map((p, i) => `${i === 0 ? "M" : "L"}${toX(p.age)},${toY(p.value)}`).join(" ")
    : null;

  const yTicks = useMemo(() => {
    const range = maxVal - minVal;
    const step = range <= 10 ? 1 : range <= 20 ? 2 : range <= 50 ? 5 : 10;
    const start = Math.ceil(minVal / step) * step;
    const ticks: number[] = [];
    for (let v = start; v <= maxVal; v += step) ticks.push(v);
    return ticks;
  }, [minVal, maxVal]);

  const xTicks = [0, 3, 6, 9, 12, 18, 24].filter((m) => m <= maxAgeDisplay);

  const latestBaby = babyPoints[babyPoints.length - 1];
  const latestPercentileText = latestBaby
    ? (() => {
        const whoRef = getWHOData(type, gender);
        const p50 = interpolatePercentile(whoRef, latestBaby.age, "p50");
        const p3 = interpolatePercentile(whoRef, latestBaby.age, "p3");
        const p97 = interpolatePercentile(whoRef, latestBaby.age, "p97");
        const p15 = interpolatePercentile(whoRef, latestBaby.age, "p15");
        const p85 = interpolatePercentile(whoRef, latestBaby.age, "p85");
        const v = latestBaby.value;
        if (v < p3) return { text: "Below 3rd %ile", color: "#E84545" };
        if (v < p15) return { text: "3rd–15th %ile", color: "#F5A623" };
        if (v < p85) return { text: v < p50 ? "15th–50th %ile" : "50th–85th %ile", color: "#5BB8A6" };
        if (v < p97) return { text: "85th–97th %ile", color: "#F5A623" };
        return { text: "Above 97th %ile", color: "#E8637A" };
      })()
    : null;

  return (
    <View
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onLayout={(e) => setChartW(e.nativeEvent.layout.width - 32)}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.colorDot, { backgroundColor: color }]} />
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>
          {type === "weight" ? "Weight" : "Height"} Chart
        </Text>
        {latestBaby && (
          <View style={[styles.percentileBadge, { backgroundColor: (latestPercentileText?.color ?? "#5BB8A6") + "20" }]}>
            <Text style={[styles.percentileText, { color: latestPercentileText?.color ?? "#5BB8A6" }]}>
              {latestPercentileText?.text}
            </Text>
          </View>
        )}
      </View>

      <Svg width={chartW} height={CHART_HEIGHT}>
        <Defs>
          <LinearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#5BB8A6" stopOpacity="0.15" />
            <Stop offset="1" stopColor="#5BB8A6" stopOpacity="0.05" />
          </LinearGradient>
        </Defs>

        {/* Grid lines */}
        {yTicks.map((tick) => (
          <Line
            key={`ygrid-${tick}`}
            x1={PAD_LEFT}
            y1={toY(tick)}
            x2={PAD_LEFT + plotW}
            y2={toY(tick)}
            stroke={colors.border}
            strokeWidth={0.8}
            strokeDasharray="3,4"
          />
        ))}

        {/* WHO band P3–P97 */}
        <Polygon points={bandPath} fill="url(#bandGrad)" />

        {/* WHO P97 line */}
        <Path
          d={`M${whoPoints("p97").split(" ").map((p, i) => `${i === 0 ? "" : "L"}${p}`).join("")}`}
          stroke="#5BB8A6"
          strokeWidth={1}
          strokeDasharray="4,3"
          fill="none"
          opacity={0.6}
        />

        {/* WHO P50 line */}
        <Path
          d={`M${whoPoints("p50").split(" ").map((p, i) => `${i === 0 ? "" : "L"}${p}`).join("")}`}
          stroke="#5BB8A6"
          strokeWidth={1.5}
          fill="none"
          opacity={0.8}
        />

        {/* WHO P3 line */}
        <Path
          d={`M${whoPoints("p3").split(" ").map((p, i) => `${i === 0 ? "" : "L"}${p}`).join("")}`}
          stroke="#5BB8A6"
          strokeWidth={1}
          strokeDasharray="4,3"
          fill="none"
          opacity={0.6}
        />

        {/* P97 label */}
        <SvgText
          x={PAD_LEFT + plotW + 2}
          y={toY(whoData[whoData.length - 1]!.p97) + 4}
          fontSize={8}
          fill="#5BB8A6"
          opacity={0.7}
        >
          97
        </SvgText>
        <SvgText
          x={PAD_LEFT + plotW + 2}
          y={toY(whoData[whoData.length - 1]!.p50) + 4}
          fontSize={8}
          fill="#5BB8A6"
          opacity={0.8}
        >
          50
        </SvgText>
        <SvgText
          x={PAD_LEFT + plotW + 2}
          y={toY(whoData[whoData.length - 1]!.p3) + 4}
          fontSize={8}
          fill="#5BB8A6"
          opacity={0.7}
        >
          3
        </SvgText>

        {/* Baby line */}
        {babyPath && (
          <Path
            d={babyPath}
            stroke={color}
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Baby dots */}
        {babyPoints.map((p, i) => (
          <React.Fragment key={i}>
            <Circle cx={toX(p.age)} cy={toY(p.value)} r={5} fill={color} />
            <Circle cx={toX(p.age)} cy={toY(p.value)} r={3} fill="white" />
          </React.Fragment>
        ))}

        {/* Y axis */}
        <Line x1={PAD_LEFT} y1={PAD_TOP} x2={PAD_LEFT} y2={PAD_TOP + plotH} stroke={colors.border} strokeWidth={1} />
        {yTicks.map((tick) => (
          <SvgText
            key={`ylabel-${tick}`}
            x={PAD_LEFT - 4}
            y={toY(tick) + 4}
            fontSize={9}
            fill={colors.mutedForeground}
            textAnchor="end"
          >
            {tick}
          </SvgText>
        ))}

        {/* X axis */}
        <Line x1={PAD_LEFT} y1={PAD_TOP + plotH} x2={PAD_LEFT + plotW} y2={PAD_TOP + plotH} stroke={colors.border} strokeWidth={1} />
        {xTicks.map((mo) => (
          <React.Fragment key={`xtick-${mo}`}>
            <Line
              x1={toX(mo)}
              y1={PAD_TOP + plotH}
              x2={toX(mo)}
              y2={PAD_TOP + plotH + 4}
              stroke={colors.border}
              strokeWidth={1}
            />
            <SvgText
              x={toX(mo)}
              y={PAD_TOP + plotH + 14}
              fontSize={9}
              fill={colors.mutedForeground}
              textAnchor="middle"
            >
              {mo}m
            </SvgText>
          </React.Fragment>
        ))}
      </Svg>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendLine, { backgroundColor: color }]} />
          <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>Baby ({unit})</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendLine, { backgroundColor: "#5BB8A6", opacity: 0.7 }]} />
          <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>WHO 3–97th %ile</Text>
        </View>
      </View>

      {/* Summary */}
      {babyPoints.length > 0 && (
        <View style={[styles.summary, { borderTopColor: colors.border }]}>
          <SummaryItem
            label="Latest"
            value={`${babyPoints[babyPoints.length - 1]!.value} ${unit}`}
            colors={colors}
          />
          <SummaryItem
            label="Points"
            value={`${babyPoints.length}`}
            colors={colors}
          />
          {babyPoints.length > 1 && (
            <SummaryItem
              label="Change"
              value={`${(babyPoints[babyPoints.length - 1]!.value - babyPoints[0]!.value).toFixed(1)} ${unit}`}
              colors={colors}
            />
          )}
        </View>
      )}

      {babyPoints.length === 0 && (
        <View style={styles.emptyHint}>
          <Text style={[styles.emptyHintText, { color: colors.mutedForeground }]}>
            Add {type === "weight" ? "weight" : "height"} records to see your baby's growth plotted here
          </Text>
        </View>
      )}
    </View>
  );
}

function SummaryItem({ label, value, colors }: { label: string; value: string; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={[styles.summaryValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    flex: 1,
  },
  percentileBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  percentileText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  legend: {
    flexDirection: "row",
    gap: 16,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendLine: {
    width: 16,
    height: 2.5,
    borderRadius: 2,
  },
  legendLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  summaryItem: {
    alignItems: "center",
    gap: 2,
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  emptyHint: {
    paddingTop: 8,
    paddingBottom: 4,
    alignItems: "center",
  },
  emptyHintText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
  },
});
