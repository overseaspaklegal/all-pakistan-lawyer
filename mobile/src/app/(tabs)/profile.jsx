import { useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Alert
 
} from "react-native";
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from "react-redux";
import { fetchMyProfile } from "@/features/lawyers/lawyersSlice";
import { supabase } from '../../lib/supabaseClient';
import { signOutUser } from '../../features/auth/authSlice';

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
          style={[
            styles.pill,
            variant === "soft" && styles.pillSoft,
          ]}
        >
          <Text
            style={[
              styles.pillText,
              variant === "soft" && styles.pillSoftText,
            ]}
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

export default function ProfileScreen() {
  const dispatch = useDispatch();
const router = useRouter();
  const { user } = useSelector((state) => state.auth);
  const { profile, loading, error } = useSelector((state) => state.lawyers);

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
    full_name,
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

  const name = full_name || "Advocate";

  const initials = name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
  try {
    await dispatch(signOutUser()).unwrap();

    router.replace('/login');

  } catch (error) {
    Alert.alert(
      'Logout Failed',
      error || 'Unable to logout. Please try again.'
    );
  }
};
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Navy Brand Top Header */}
      <View style={styles.navyHeader}>
        <View style={styles.brandRow}>
          <Text style={styles.brandMark}>APL</Text>
          <View style={styles.statusRow}>
            {is_trusted && (
              <View style={styles.verifiedChip}>
                <Text style={styles.verifiedText}>✓ Verified</Text>
              </View>
            )}

            <Pressable
              style={styles.goldChip}
              onPress={handleLogout}
            >
              <Text style={styles.goldText}>Logout</Text>
            </Pressable>

          </View>
        </View>
      </View>

      {/* Main Identity Card overlapping Navy Header */}
      <View style={styles.body}>
        <View style={styles.identityCard}>
          <View style={styles.avatarContainer}>
            {avatar_url ? (
              <Image source={{ uri: avatar_url }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.initials}>{initials}</Text>
            )}
          </View>

          <View style={styles.nameStatusRow}>
            <View style={styles.nameInfo}>
              <Text style={styles.name}>{name}</Text>

              <View
                style={[
                  styles.planBadge,
                  {
                    backgroundColor:
                      membership_tier === 'gold' ? '#FFF5DC' :
                        membership_tier === 'silver' ? '#EEF1F5' :
                          membership_tier === 'basic' ? '#E8F1FF' : '#F1F5F9',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.planText,
                    {
                      color:
                        membership_tier === 'gold' ? '#A87918' :
                          membership_tier === 'silver' ? '#64748B' :
                            membership_tier === 'basic' ? '#2563EB' : '#64748B',
                    },
                  ]}
                >
                  {(membership_tier || 'free').toUpperCase()} PLAN
                </Text>
              </View>
            </View>

            <View style={styles.profileStatus}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      status === 'active' ? '#16A34A' :
                        status === 'suspended' ? '#DC2626' :
                          '#F59E0B',
                  },
                ]}
              />
              <Text style={styles.statusText}>
                {formatLabel(status || 'inactive')}
              </Text>
            </View>
          </View>

          {court_type ? (
            <View style={styles.courtBadge}>
              <Text style={styles.courtBadgeText}>
                {formatLabel(court_type)}
              </Text>
            </View>
          ) : null}

          <PillGroup items={categories} variant="navy" />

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
                key={index}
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
                key={index}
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

        <View style={{ height: 32 }} />
      </View>
    </ScrollView>
  );
}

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
  verifiedText: "#34D399",
  verifiedBg: "rgba(52, 211, 153, 0.14)",
  danger: "#DC2626",
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: THEME.bg,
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
    paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 68,
  },
  brandRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandMark: {
    color: THEME.gold,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  statusRow: {
    flexDirection: "row",
    gap: 8,
  },
  verifiedChip: {
    backgroundColor: THEME.verifiedBg,
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.35)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  verifiedText: {
    color: THEME.verifiedText,
    fontSize: 11,
    fontWeight: "700",
  },
  goldChip: {
    backgroundColor: THEME.goldBg,
    borderWidth: 1,
    borderColor: THEME.goldBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  goldText: {
    color: THEME.gold,
    fontSize: 11,
    fontWeight: "700",
  },

  // Body Container
  body: {
    paddingHorizontal: 16,
    marginTop: -46,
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
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  avatarContainer: {
    width: 84,
    height: 84,
    borderRadius: 22,
    backgroundColor: THEME.navy,
    borderWidth: 3,
    borderColor: THEME.gold,
    marginTop: -54,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  initials: {
    color: THEME.gold,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 1,
  },
  name: {
    color: THEME.navy,
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginTop: 14,
  },
  courtBadge: {
    alignSelf: "flex-start",
    backgroundColor: THEME.goldBg,
    borderWidth: 1,
    borderColor: THEME.goldBorder,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
    marginTop: 8,
  },
  courtBadgeText: {
    color: THEME.navy,
    fontSize: 12,
    fontWeight: "700",
  },

  // Pills
  pillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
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
    paddingVertical: 12,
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
    color: THEME.mutedText,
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
  nameStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 14,
  },

  nameInfo: {
    flex: 1,
  },

  planBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 6,
  },

  planText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  profileStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 23,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusText: {
    color: THEME.mutedText,
    fontSize: 11,
    fontWeight: '700',
  },
});