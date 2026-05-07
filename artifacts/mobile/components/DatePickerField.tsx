import React, { useState, useMemo } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface DatePickerFieldProps {
  label: string;
  value: string;
  onChange: (date: string) => void;
  placeholder?: string;
  maxDate?: Date;
  minDate?: Date;
}

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAYS = ["Su","Mo","Tu","We","Th","Fr","Sa"];

function parseDate(str: string): Date | null {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const d = new Date(str + "T12:00:00");
  return isNaN(d.getTime()) ? null : d;
}

function toISO(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDisplay(str: string) {
  const d = parseDate(str);
  if (!d) return str;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function DatePickerField({
  label,
  value,
  onChange,
  placeholder = "Select a date",
  maxDate,
  minDate,
}: DatePickerFieldProps) {
  const colors = useColors();
  const parsed = parseDate(value);
  const today = new Date();

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed?.getFullYear() ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.getMonth() ?? today.getMonth());
  const [tempValue, setTempValue] = useState(value);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const yearRange = useMemo(() => {
    const min = minDate ? minDate.getFullYear() : 1940;
    const max = maxDate ? maxDate.getFullYear() : today.getFullYear() + 2;
    return Array.from({ length: max - min + 1 }, (_, i) => max - i);
  }, [minDate, maxDate]);

  const daysInGrid = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysCount = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= daysCount; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const handleOpen = () => {
    const p = parseDate(value);
    const ref = p ?? today;
    setViewYear(ref.getFullYear());
    setViewMonth(ref.getMonth());
    setTempValue(value);
    setShowYearPicker(false);
    setOpen(true);
  };

  const handleSelectDay = (day: number) => {
    const d = new Date(viewYear, viewMonth, day, 12, 0, 0);
    if (maxDate && d > maxDate) return;
    if (minDate && d < minDate) return;
    setTempValue(toISO(d));
  };

  const handleConfirm = () => {
    onChange(tempValue);
    setOpen(false);
  };

  const isDisabled = (day: number) => {
    const d = new Date(viewYear, viewMonth, day, 12, 0, 0);
    if (maxDate && d > maxDate) return true;
    if (minDate && d < minDate) return true;
    return false;
  };

  const isSelected = (day: number) => {
    const tempP = parseDate(tempValue);
    if (!tempP) return false;
    return tempP.getFullYear() === viewYear && tempP.getMonth() === viewMonth && tempP.getDate() === day;
  };

  const isToday = (day: number) => {
    return today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === day;
  };

  const tempParsed = parseDate(tempValue);

  return (
    <>
      <View style={styles.fieldGroup}>
        <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
        <TouchableOpacity
          style={[styles.trigger, { borderColor: value ? colors.primary : colors.border, backgroundColor: colors.card }]}
          onPress={handleOpen}
          activeOpacity={0.75}
        >
          <Ionicons
            name="calendar-outline"
            size={20}
            color={value ? colors.primary : colors.mutedForeground}
          />
          <Text style={[styles.triggerText, { color: value ? colors.foreground : colors.mutedForeground }]}>
            {value ? formatDisplay(value) : placeholder}
          </Text>
          <Ionicons name="chevron-down" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={[styles.sheet, { backgroundColor: colors.background, shadowColor: colors.foreground }]} onPress={() => {}}>
            {/* Header */}
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.sheetTitle, { color: colors.foreground }]}>{label}</Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>

            {showYearPicker ? (
              <ScrollView style={styles.yearScroll} showsVerticalScrollIndicator={false}>
                {yearRange.map(y => (
                  <TouchableOpacity
                    key={y}
                    style={[
                      styles.yearRow,
                      viewYear === y && { backgroundColor: colors.primary + "18" },
                    ]}
                    onPress={() => { setViewYear(y); setShowYearPicker(false); }}
                  >
                    <Text style={[
                      styles.yearText,
                      { color: viewYear === y ? colors.primary : colors.foreground },
                      viewYear === y && { fontFamily: "Inter_700Bold" },
                    ]}>
                      {y}
                    </Text>
                    {viewYear === y && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <>
                {/* Month/Year nav */}
                <View style={styles.nav}>
                  <TouchableOpacity style={styles.navBtn} onPress={prevMonth}>
                    <Ionicons name="chevron-back" size={22} color={colors.foreground} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.monthYearBtn} onPress={() => setShowYearPicker(true)}>
                    <Text style={[styles.monthYear, { color: colors.foreground }]}>
                      {MONTHS[viewMonth]} {viewYear}
                    </Text>
                    <Ionicons name="chevron-down" size={14} color={colors.mutedForeground} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.navBtn} onPress={nextMonth}>
                    <Ionicons name="chevron-forward" size={22} color={colors.foreground} />
                  </TouchableOpacity>
                </View>

                {/* Day headers */}
                <View style={styles.dayHeaders}>
                  {DAYS.map(d => (
                    <Text key={d} style={[styles.dayHeader, { color: colors.mutedForeground }]}>{d}</Text>
                  ))}
                </View>

                {/* Calendar grid */}
                <View style={styles.grid}>
                  {daysInGrid.map((day, i) => {
                    if (!day) return <View key={`empty-${i}`} style={styles.cell} />;
                    const sel = isSelected(day);
                    const dis = isDisabled(day);
                    const tod = isToday(day);
                    return (
                      <TouchableOpacity
                        key={`${day}-${i}`}
                        style={[
                          styles.cell,
                          sel && { backgroundColor: colors.primary, borderRadius: 22 },
                          !sel && tod && { borderWidth: 1.5, borderColor: colors.primary, borderRadius: 22 },
                        ]}
                        onPress={() => !dis && handleSelectDay(day)}
                        activeOpacity={dis ? 1 : 0.7}
                      >
                        <Text style={[
                          styles.cellText,
                          { color: sel ? colors.primaryForeground : dis ? colors.mutedForeground + "60" : colors.foreground },
                          tod && !sel && { color: colors.primary, fontFamily: "Inter_700Bold" },
                        ]}>
                          {day}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Selected display */}
                {tempParsed && (
                  <View style={[styles.selectedBanner, { backgroundColor: colors.secondary }]}>
                    <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                    <Text style={[styles.selectedText, { color: colors.foreground }]}>
                      {formatDisplay(tempValue)}
                    </Text>
                  </View>
                )}

                {/* Footer buttons */}
                <View style={styles.footer}>
                  <TouchableOpacity
                    style={[styles.cancelBtn, { borderColor: colors.border }]}
                    onPress={() => setOpen(false)}
                  >
                    <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.confirmBtn, { backgroundColor: tempParsed ? colors.primary : colors.border }]}
                    onPress={handleConfirm}
                    disabled={!tempParsed}
                  >
                    <Text style={[styles.confirmText, { color: tempParsed ? colors.primaryForeground : colors.mutedForeground }]}>
                      Confirm
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fieldGroup: { gap: 8 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    height: 52,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  triggerText: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  sheet: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 24,
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.18, shadowRadius: 24 },
      android: { elevation: 16 },
      web: { boxShadow: "0 12px 40px rgba(0,0,0,0.18)" } as object,
    }),
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  sheetTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  nav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 16,
  },
  navBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  monthYearBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  monthYear: { fontSize: 17, fontFamily: "Inter_700Bold" },
  dayHeaders: {
    flexDirection: "row",
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  dayHeader: {
    flex: 1,
    textAlign: "center",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  cell: {
    width: `${100 / 7}%` as `${number}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cellText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  selectedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
  },
  selectedText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  footer: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    paddingTop: 4,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderWidth: 1.5,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  confirmBtn: {
    flex: 2,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  yearScroll: { maxHeight: 320 },
  yearRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  yearText: { fontSize: 16, fontFamily: "Inter_500Medium" },
});
