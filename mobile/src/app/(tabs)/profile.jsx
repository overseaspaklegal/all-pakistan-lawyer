import { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Alert,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyProfile } from "@/features/lawyers/lawyersSlice";
import { signOutUser } from "../../features/auth/authSlice";

const THEME = {
  bg: "#F8FAFC",
  white: "#FFFFFF",
  navy: "#101F32",
  navyLight: "#1B314D",
  gold: "#C6A56A",
  goldBg: "rgba(198, 165, 106, 0.14)",
  goldBorder: "rgba(198, 165, 106, 0.4)",
  slateText: "#334155",
  mutedText: "#64748B",
  lightSlate: "#CBD5E1",
  border: "#E2E8F0",
  verifiedText: "#059669",
  verifiedBg: "rgba(52, 211, 153, 0.14)",
  danger: "#DC2626",
};

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionAccent} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function RowItem({ label, value, isLast = false }) {
  if (!value) return null;

  return (
    <View style={[styles.rowItem, isLast && styles.rowItemLast]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{String(value)}</Text>
    </View>
  );
}

function PillGroup({ items, variant = "navy" }) {
  if (!Array.isArray(items) || !items.length) return null;

  return (
    <View style={styles.pillWrap}>
      {items.map((item, idx) => (
        <View
          key={`${item}-${idx}`}
          style={[styles.pill, variant === "soft" && styles.pillSoft]}
        >
          <Text
            style={[styles.pillText, variant === "soft" && styles.pillSoftText]}
          >
            {formatLabel(item)}
          </Text>
        </View>
      ))}
    </View>
  );
}

function formatLabel(value) {
  if (!value) return "";

  return String(value)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getPlanStyle(tier) {
  switch (tier) {
    case "gold":
      return { bg: "#FFF5DC", color: "#A87918" };
    case "silver":
      return { bg: "#EEF1F5", color: "#64748B" };
    case "basic":
      return { bg: "#E8F1FF", color: "#2563EB" };
    default:
      return { bg: "#F1F5F9", color: "#64748B" };
  }
}

function getStatusColor(status) {
  switch (status) {
    case "active":
      return "#16A34A";
    case "suspended":
      return "#DC2626";
    default:
      return "#F59E0B";
  }
}

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { user } = useSelector((state) => state.auth);
  const { profile, loading, error } = useSelector((state) => state.lawyers);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchMyProfile(user.id));
    }
  }, [user?.id, dispatch]);

  if (loading && !profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME.navy} />
        <Text style={styles.muted}>Loading profile...</Text>
      </View>
    );
  }

  if (error && !profile) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Unable to load profile</Text>
        <Text style={styles.muted}>{error}</Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => dispatch(fetchMyProfile(user.id))}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFoundText}>Profile Not Found</Text>
      </View>
    );
  }

  const {
    name = name || "Advocate",
    avatar_url,
    court_type,
    gender,
    cities = [],
    categories = [],
    total_experience_years,
    experience_history = [],
    license_number,
    education = [],
    languages = [],
    bio,
    chamber_address,
    is_trusted,
    membership_tier,
    status,
  } = profile;

   
  const initials = name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const planStyle = getPlanStyle(membership_tier);
  const statusColor = getStatusColor(status);

  const stats = [
    {
      label: "Experience",
      value: total_experience_years ? `${total_experience_years}+ Yrs` : "—",
    },
    {
      label: "License No.",
      value: license_number || "—",
    },
    {
      label: "Cities",
      value: cities.length ? `${cities.length}` : "—",
    },
  ];

  const credentialRows = [
    { label: "Bar License Number", value: license_number || "Not provided" },
    { label: "Primary Court", value: formatLabel(court_type) },
    {
      label: "Languages",
      value: languages.length > 0 ? languages.join(", ") : null,
    },
    { label: "Gender", value: formatLabel(gender) },
    { label: "Chambers Address", value: chamber_address },
  ].filter((item) => Boolean(item.value));

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      await dispatch(signOutUser()).unwrap();
      router.replace("/login");
    } catch (err) {
      setIsLoggingOut(false);
      Alert.alert(
        "Logout Failed",
        err || "Unable to logout. Please try again."
      );
    }
  };

  return (
     <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
      >
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Premium Brand Header */}
      <View style={styles.navyHeader}>
        <View style={styles.brandCenterBox}>
          <View style={styles.brandLogoBox}>
            <Text style={styles.brandMark}>APL</Text>
          </View>

          <Text style={styles.brandTitle}>ALL PAKISTAN LAWYERS</Text>
          <Text style={styles.brandSubtitle}>
            YOUR PROFESSIONAL LEGAL NETWORK
          </Text>
        </View>

        <Pressable
          style={[styles.logoutButton, isLoggingOut && { opacity: 0.7 }]}
          onPress={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? (
            <ActivityIndicator size="small" color={THEME.gold} />
          ) : (
            <Text style={styles.logoutText}>Logout</Text>
          )}
        </Pressable>
      </View>

      {/* Main Content Overlapping Navy Header */}
      <View style={styles.body}>
        <View style={styles.identityCard}>
          <View style={styles.identityTop}>
            <View style={styles.avatarContainer}>
              {avatar_url ? (
                <Image source={{ uri: avatar_url }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.initials}>{initials}</Text>
              )}
            </View>

            <View style={styles.identityInfo}>
              <Text style={styles.name} numberOfLines={2}>
                {name}
              </Text>

              <View style={styles.metaRow}>
                <View
                  style={[styles.planBadge, { backgroundColor: planStyle.bg }]}
                >
                  <Text style={[styles.planText, { color: planStyle.color }]}>
                    {(membership_tier || "free").toUpperCase()} PLAN
                  </Text>
                </View>

                <View style={styles.profileStatus}>
                  <View
                    style={[styles.statusDot, { backgroundColor: statusColor }]}
                  />
                  <Text style={styles.statusText}>
                    {formatLabel(status || "inactive")}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {(court_type || is_trusted) && (
            <View style={styles.identityBadges}>
              {court_type ? (
                <View style={styles.courtBadge}>
                  <Text style={styles.courtBadgeText}>
                    {formatLabel(court_type)}
                  </Text>
                </View>
              ) : null}

              {is_trusted ? (
                <View style={styles.verifiedChip}>
                  <Text style={styles.verifiedText}>Verified Advocate</Text>
                </View>
              ) : null}
            </View>
          )}

          {/* 3-Column Stats Bar */}
          <View style={styles.metricStrip}>
            {stats.map((stat, index) => (
              <View
                key={stat.label}
                style={[
                  styles.metricCell,
                  index !== stats.length - 1 && styles.metricDivider,
                ]}
              >
                <Text style={styles.metricValue} numberOfLines={1}>
                  {stat.value}
                </Text>
                <Text style={styles.metricLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Overview */}
        <Section title="Professional Overview">
          <Text style={styles.bioText}>
            {bio || "No professional biography provided."}
          </Text>
        </Section>
       
        {/* Practice Cities */}
        {categories.length > 0 && (
          <Section title="Practice Areas">
            <PillGroup items={categories} variant="soft" />
          </Section>
        )}
        {/* Practice Cities */}
        {cities.length > 0 && (
          <Section title="Practice Cities">
            <PillGroup items={cities} variant="soft" />
          </Section>
        )}

        {/* Credentials & Chambers */}
        <Section title="Credentials & Chambers">
          {credentialRows.map((row, idx) => (
            <RowItem
              key={row.label}
              label={row.label}
              value={row.value}
              isLast={idx === credentialRows.length - 1}
            />
          ))}
        </Section>

        {/* Education */}
        {education.length > 0 && (
          <Section title="Education">
            {education.map((item, index) => (
              <View
                key={`${item.degree}-${index}`}
                style={[
                  styles.timelineItem,
                  index === education.length - 1 && styles.timelineItemLast,
                ]}
              >
                <View style={styles.timelineDot} />
                <View style={styles.timelineBody}>
                  <Text style={styles.itemTitle}>{item.degree}</Text>
                  <Text style={styles.itemSubtitle}>{item.institution}</Text>
                  {item.year ? (
                    <Text style={styles.itemMeta}>Class of {item.year}</Text>
                  ) : null}
                </View>
              </View>
            ))}
          </Section>
        )}

        {/* Experience */}
        {experience_history.length > 0 && (
          <Section title="Experience">
            {experience_history.map((item, index) => (
              <View
                key={`${item.role}-${index}`}
                style={[
                  styles.timelineItem,
                  index === experience_history.length - 1 &&
                    styles.timelineItemLast,
                ]}
              >
                <View style={styles.timelineDot} />
                <View style={styles.timelineBody}>
                  <Text style={styles.itemTitle}>{item.role}</Text>
                  <Text style={styles.itemSubtitle}>{item.court}</Text>
                  {item.years ? (
                    <Text style={styles.itemMeta}>{item.years} Years</Text>
                  ) : null}
                </View>
              </View>
            ))}
          </Section>
        )}

        <View style={{ height: 24 }} />
      </View>
    </ScrollView>
        </SafeAreaView>
    
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    paddingBottom: 16,
  },
  center: {
    flex: 1,
    backgroundColor: THEME.bg,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  // Top Navy Banner
  navyHeader: {
    backgroundColor: THEME.navy,
    paddingTop: 48,
    paddingHorizontal: 20,
    paddingBottom: 76,
    alignItems: "center",
    position: "relative",
    borderBottomWidth: 2,
    borderBottomColor: THEME.goldBorder,
  },
  brandCenterBox: {
    alignItems: "center",
    justifyContent: "center",
  },
  brandLogoBox: {
    width: 66,
    height: 58,
    borderWidth: 1.5,
    borderColor: THEME.gold,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: THEME.navyLight,
    marginBottom: 10,
  },
  brandMark: {
    color: THEME.gold,
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: 2,
  },
  brandTitle: {
    color: THEME.white,
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  brandSubtitle: {
    color: THEME.lightSlate,
    fontSize: 9,
    letterSpacing: 1.2,
    marginTop: 5,
  },
  logoutButton: {
    position: "absolute",
    right: 18,
    top: 52,
    minWidth: 66,
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.goldBorder,
    backgroundColor: THEME.goldBg,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutText: {
    color: THEME.gold,
    fontSize: 11,
    fontWeight: "800",
  },

  // Body Container
  body: {
    paddingHorizontal: 16,
    marginTop: -48,
  },

  // Identity Card
  identityCard: {
    backgroundColor: THEME.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.border,
    marginBottom: 14,
    shadowColor: THEME.navy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 4,
  },
  identityTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarContainer: {
    width: 78,
    height: 78,
    borderRadius: 18,
    backgroundColor: THEME.navy,
    borderWidth: 2,
    borderColor: THEME.gold,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  initials: {
    color: THEME.gold,
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: 1,
  },
  identityInfo: {
    flex: 1,
  },
  name: {
    color: THEME.navy,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 8,
  },
  planBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  planText: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  profileStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    color: THEME.mutedText,
    fontSize: 11,
    fontWeight: "700",
  },
  identityBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  courtBadge: {
    backgroundColor: THEME.goldBg,
    borderWidth: 1,
    borderColor: THEME.goldBorder,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  courtBadgeText: {
    color: THEME.navy,
    fontSize: 11,
    fontWeight: "800",
  },
  verifiedChip: {
    backgroundColor: THEME.verifiedBg,
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.35)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  verifiedText: {
    color: THEME.verifiedText,
    fontSize: 11,
    fontWeight: "800",
  },
  practiceBlock: {
    marginTop: 16,
  },
  badgeHeading: {
    color: THEME.mutedText,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  // Pills
  pillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  pill: {
    backgroundColor: THEME.navy,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pillText: {
    color: THEME.white,
    fontSize: 12,
    fontWeight: "600",
  },
  pillSoft: {
    backgroundColor: THEME.bg,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  pillSoftText: {
    color: THEME.navy,
  },

  // Metric Strip
  metricStrip: {
    flexDirection: "row",
    backgroundColor: THEME.bg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.border,
    marginTop: 18,
    paddingVertical: 13,
  },
  metricCell: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 8,
  },
  metricDivider: {
    borderRightWidth: 1,
    borderRightColor: THEME.border,
  },
  metricValue: {
    color: THEME.navy,
    fontSize: 14,
    fontWeight: "800",
  },
  metricLabel: {
    color: THEME.mutedText,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 3,
  },

  // Content Sections
  section: {
    backgroundColor: THEME.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: THEME.border,
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  sectionAccent: {
    width: 3,
    height: 15,
    borderRadius: 2,
    backgroundColor: THEME.gold,
  },
  sectionTitle: {
    color: THEME.navy,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  bioText: {
    color: THEME.slateText,
    fontSize: 14,
    lineHeight: 22,
  },

  // Key-Value Rows
  rowItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  rowItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  rowLabel: {
    color: THEME.mutedText,
    fontSize: 13,
    fontWeight: "500",
    flexShrink: 0,
  },
  rowValue: {
    color: THEME.navy,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "right",
    flex: 1,
  },

  // Timeline List
  timelineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingBottom: 14,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  timelineItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
    marginBottom: 0,
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.gold,
    marginTop: 5,
    marginRight: 12,
  },
  timelineBody: {
    flex: 1,
  },
  itemTitle: {
    color: THEME.navy,
    fontSize: 14,
    fontWeight: "700",
  },
  itemSubtitle: {
    color: THEME.mutedText,
    fontSize: 13,
    marginTop: 2,
  },
  itemMeta: {
    color: THEME.gold,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
  },

  // States
  muted: {
    color: THEME.mutedText,
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
  error: {
    color: THEME.danger,
    fontSize: 16,
    fontWeight: "700",
  },
  notFoundText: {
    color: THEME.navy,
    fontSize: 18,
    fontWeight: "700",
  },
  retryButton: {
    backgroundColor: THEME.navy,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 16,
  },
  retryText: {
    color: THEME.white,
    fontSize: 13,
    fontWeight: "700",
  },
});