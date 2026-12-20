import { useEffect, useId, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import {
  claimLead,
  fetchLeads,
  fetchLeftover,
  fetchMy,
} from "../../store/leeds/leedsSlice";
import { supabase } from "../../lib/supabaseClient";
const COLORS = {
  navy: "#142129",
  teal: "#0f766e",
  gold: "#b47b00",
  cream: "#f7f4ed",
  white: "#ffffff",
  muted: "#64748b",
  border: "#e5e0d6",
};

export default function ClientsScreen() {
  const dispatch = useDispatch();
  const realtimeId = useId();
  const user = useSelector((state) => state.auth.user);
  const {
    leads,
    leftoverLeads,
    myLeads,
    loading,
    error,
  } = useSelector((state) => state.leads);
  const membershipTier = useSelector(
    (state) => state.wallet.membershipTier
  );
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("recent");
  const [revealedIds, setRevealedIds] = useState([]);
  const [claimingLeadId, setClaimingLeadId] = useState(null);
  useEffect(() => {
    if (!user?.id) return;

    dispatch(fetchLeads(user.id));
    dispatch(fetchLeftover());
    dispatch(fetchMy());

    const channel = supabase
      .channel(`lawyer-leads-${user.id}-${realtimeId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "clients",
        },
        () => {
          dispatch(fetchLeads(user.id));
          dispatch(fetchLeftover());
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, dispatch]);

  const handleRefresh = async () => {
    if (!user?.id) return;

    setRefreshing(true);

    try {
      await dispatch(fetchLeads(user.id)).unwrap();
      await dispatch(fetchLeftover()).unwrap();
      await dispatch(fetchMy()).unwrap();
    } finally {
      setRefreshing(false);
    }
  };


  const toggleReveal = async (id) => {
    if (activeTab === "my" || claimingLeadId !== null) return;

    try {
      setClaimingLeadId(id);

      await dispatch(claimLead(id)).unwrap();

      setRevealedIds((previous) =>
        previous.includes(id) ? previous : [...previous, id]
      );

    } catch (error) {
      console.log("CLAIM LEAD ERROR:", error);

      const message =
        typeof error === 'string'
          ? error
          : error?.message || '';

      if (
        message.toLowerCase().includes('insufficient points') &&
        membershipTier === 'free'
      ) {
        Alert.alert(

          "All bonus points have been used. Upgrade your membership to unlock premium features and continue using the app.",
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'View Plans',
              onPress: () => router.push('/'),
            },
          ]
        );
      } else {
        Alert.alert('Unable to Reveal Lead', message);
      }

    } finally {
      setClaimingLeadId(null);
    }
  };


  const openWhatsApp = (phone) => {
    const number = phone.replace(/\D/g, "");

    Linking.openURL(`https://wa.me/${number}`);
  };

  const displayedLeads =
    activeTab === "recent"
      ? leads
      : activeTab === "leftover"
        ? leftoverLeads
        : myLeads;
  const renderLead = ({ item }) => {
    const isMyLead = activeTab === "my";
    const isRevealed = isMyLead || revealedIds.includes(item.client_id);

    return (
      <View style={styles.leadCard}>
        <View style={styles.leadHeader}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>
              {item.category}
            </Text>
          </View>

          <Text style={styles.leadDate}>
            {new Date(item.created_at).toLocaleDateString()}
          </Text>
        </View>

        <View style={styles.nameRow}>
          <Text style={styles.clientName}>
            {isRevealed
              ? item.client_name
              : `${item.client_name?.charAt(0) || ""}****`}
          </Text>
          <Text style={styles.city}>{item.city}</Text>
        </View>

        <View style={styles.contactRow}>
          <View style={styles.phoneContainer}>
            <Text style={styles.phoneLabel}>Phone Number</Text>

            <Text style={styles.phoneNumber}>
              {isRevealed
                ? item.phone
                : item.masked_phone || "Number unavailable"}
            </Text>
          </View>

          <Pressable
            style={styles.revealButton}
            onPress={() => toggleReveal(item.client_id)}
            disabled={claimingLeadId !== null || isRevealed}
          >
            {claimingLeadId === item.client_id ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : isRevealed ? (
              <Text style={styles.revealText}>Revealed</Text>
            ) : (
              <View style={styles.revealContent}>
                <Text style={styles.revealText}>Reveal</Text>
                <Text style={styles.revealPoints}>
                  {new Date(item.created_at).getTime() >=
                    Date.now() - 24 * 60 * 60 * 1000
                    ? '50'
                    : '30'}
                </Text>
                <Text style={styles.revealPts}>pts</Text>
              </View>
            )}
          </Pressable>

        </View>
        {isRevealed && item.phone && (
          <Pressable
            style={styles.whatsappButton}
            onPress={() => openWhatsApp(item.phone)}
          >
            <Text style={styles.whatsappText}>
              WhatsApp Client
            </Text>
          </Pressable>
        )}
      </View>
    );
  };


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Leads</Text>
          <Text style={styles.subtitle}>
            Connect with potential clients
          </Text>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>
            {leads.length}
          </Text>
          <Text style={styles.countLabel}>Leads</Text>
        </View>
      </View>

      {loading && leads.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.teal} />
          <Text style={styles.loadingText}>
            Loading leads...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={handleRefresh}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (

        <>
          <View style={styles.tabsContainer}>
            {[
              { key: "recent", label: "Recent Leads" },
              { key: "leftover", label: "Leftover Leads" },
              { key: "my", label: "My Leads" },
            ].map((tab) => (
              <Pressable
                key={tab.key}
                style={[
                  styles.tabButton,
                  activeTab === tab.key && styles.activeTabButton,
                ]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === tab.key && styles.activeTabText,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <FlatList
            data={displayedLeads}
            renderItem={renderLead}
            keyExtractor={(item) => String(item.client_id)}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={COLORS.teal}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>
                  No Leads Available
                </Text>
                <Text style={styles.emptyDescription}>
                  New matching client requests will appear here.
                </Text>
              </View>
            }
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.navy,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 5,
  },
  countBadge: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  countText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "800",
  },
  countLabel: {
    color: "#d5c9aa",
    fontSize: 11,
  },
  infoCard: {
    backgroundColor: COLORS.navy,
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
  },
  infoTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
  },
  infoDescription: {
    color: "#c0cbd0",
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  listContent: {
    paddingBottom: 30,
    flexGrow: 1,
  },
  leadCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  leadHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 7,
  },
  categoryBadge: {
    backgroundColor: "#e4f1ed",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  categoryText: {
    color: COLORS.teal,
    fontSize: 12,
    fontWeight: "700",
  },
  leadDate: {
    color: COLORS.muted,
    fontSize: 11,
  },
  clientName: {
    color: COLORS.navy,
    fontSize: 17,
    fontWeight: "700",
  },
  city: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 17,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.cream,
    padding: 9,
    borderRadius: 9,
  },
  phoneContainer: {
    flex: 1,
  },
  phoneLabel: {
    color: COLORS.muted,
    fontSize: 11,
    marginBottom: 5,
  },
  phoneNumber: {
    color: COLORS.navy,
    fontSize: 15,
    fontWeight: "700",
  },
  revealButton: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  revealText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
  },
  whatsappButton: {
    backgroundColor: COLORS.teal,
    padding: 10,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 8,
  },
  whatsappText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: COLORS.muted,
    marginTop: 12,
  },
  errorText: {
    color: "#dc2626",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: COLORS.teal,
    padding: 12,
    borderRadius: 9,
    marginTop: 15,
  },
  retryText: {
    color: COLORS.white,
    fontWeight: "700",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },
  emptyTitle: {
    color: COLORS.navy,
    fontSize: 19,
    fontWeight: "700",
  },
  emptyDescription: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  revealedButton: {
    backgroundColor: "#e4f1ed",
    opacity: 1,
  },
  tabsContainer: {
    flexDirection: "row",
    marginBottom: 16,
    backgroundColor: "#f1f5f9",
    borderRadius: 10,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 11,
    alignItems: "center",
    borderRadius: 8,
  },
  activeTabButton: {
    backgroundColor: "#172b42",
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
  },
  activeTabText: {
    color: "#ffffff",
  },
  disabledButton: {
    opacity: 0.6,
  },
  revealContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },

  revealPoints: {
    color: '#C6A56A',
    fontSize: 10,
    fontWeight: '700',
  },

  revealPts: {
    color: '#C6A56A',
    fontSize: 9,
    fontWeight: '500',
  },
});
