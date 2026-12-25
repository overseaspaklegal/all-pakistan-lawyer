
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchWallet } from '../../features/wallet/walletSlice';
import { createPaymentSession } from '../../services/paymentService';

const WEBSITE_URL = process.env.EXPO_PUBLIC_WEBSITE_URL?.replace(/\/+$/, '');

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

const plans = [
  {
    id: 'basic',
    name: 'Basic',
    price: '3,000',
    cities: 2,
    categories: 2,
    color: '#0F766E',
    background: '#E6F4F1',
    description: 'Get started with client enquiries.',
  },
  {
    id: 'silver',
    name: 'Silver',
    price: '5,000',
    cities: 5,
    categories: 5,
    color: '#64748B',
    background: '#F1F3F5',
    description: 'Expand your legal practice.',
  },
  {
    id: 'gold',
    name: 'Gold',
    price: '10,000',
    cities: 'Unlimited',
    categories: 'Unlimited',
    color: '#C69A37',
    background: '#FFF2D5',
    description: 'Enjoy the highest membership level.',
  },
];


export default function HomeScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const lawyerId = useSelector(
    (state) => state.auth.lawyer?.id
  );

  const {
    totalPoints,
    lockedPurchasedPoints,
    bonusPoints,
    membershipTier,
    transactions,
    loading,
    pendingPayment,
  } = useSelector((state) => state.wallet);

  const [purchasingPlan, setPurchasingPlan] = useState(null);

  const currentTier = membershipTier || 'free';
const planOrder = ['free', 'basic', 'silver', 'gold'];
const currentIndex = planOrder.indexOf(currentTier);

  useEffect(() => {
    if (lawyerId) {
      dispatch(fetchWallet(lawyerId));
    }
  }, [dispatch, lawyerId]);

  const handlePurchase = async (purchaseType) => {
    if (purchasingPlan) return;

    try {
      setPurchasingPlan(purchaseType);

      const result = await createPaymentSession(purchaseType);

      if (!result?.checkout_url) {
        throw new Error('Checkout URL not received.');
      }

      router.push({
        pathname: '/payment-checkout',
        params: {
          checkoutUrl: result.checkout_url,
          paymentRequestId: result.payment_request_id,
        },
      });
    } catch (error) {
      console.log('PAYMENT ERROR:', error);

      if (error.context) {
        console.log(
          'ERROR DETAILS:',
          await error.context.clone().text()
        );
      }

      Alert.alert('Payment Error', error.message);
    } finally {
      setPurchasingPlan(null);
    }
  };

  const openWebsite = async (path) => {
    if (!WEBSITE_URL) {
      Alert.alert(
        'Website Unavailable',
        'Website URL is missing from environment settings.'
      );
      return;
    }

    try {
      await Linking.openURL(`${WEBSITE_URL}${path}`);
    } catch {
      Alert.alert('Error', 'Unable to open website.');
    }
  };

  const renderPlan = (plan) => {
   const isCurrent = currentTier === plan.id;
const planIndex = planOrder.indexOf(plan.id);

const canSelect = planIndex > currentIndex;
const isLoading = purchasingPlan === plan.id;

    return (
      <View
        key={plan.id}
        style={[
          styles.planCard,
          isCurrent && styles.currentPlanCard,
        ]}
      >

        <View style={styles.planHeader}>
          <View>
            <Text style={[styles.planName, { color: plan.color }]}>
              {plan.name}
            </Text>

            <Text style={styles.planDuration}>12 Months</Text>
          </View>

          {isCurrent && (
            <View style={styles.currentBadge}>
              <Text style={styles.currentBadgeText}>CURRENT PLAN</Text>
            </View>
          )}
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.currency}>Rs.</Text>
          <Text style={styles.planPrice}>{plan.price}</Text>
        </View>

        <Text style={styles.planDescription}>
          {plan.description}
        </Text>

        <View style={styles.planDivider} />

        <View style={styles.featureRow}>
          <Text style={styles.featureLabel}>Available Cities</Text>
          <Text style={styles.featureValue}>{plan.cities}</Text>
        </View>

        <View style={styles.featureRow}>
          <Text style={styles.featureLabel}>Practice Categories</Text>
          <Text style={styles.featureValue}>{plan.categories}</Text>
        </View>

        <View style={styles.featureRow}>
          <Text style={styles.featureLabel}>Current Lead Reveal</Text>
          <Text style={styles.featureValue}>50 Points</Text>
        </View>

        <View style={styles.featureRow}>
          <Text style={styles.featureLabel}>Leftover Lead Reveal</Text>
          <Text style={styles.featureValue}>30 Points</Text>
        </View>

        <Pressable
          disabled={!canSelect || !!purchasingPlan}
          onPress={() => handlePurchase(plan.id)}
          style={({ pressed }) => [
            styles.planButton,
            !canSelect
  ? styles.currentPlanButton
  : styles.availablePlanButton,
          ]}
        >
          {isLoading ? (
            <ActivityIndicator color={THEME.gold} />
          ) : (
            <Text
              style={[
  styles.planButtonText,
  !canSelect
  ? styles.currentPlanButtonText
  : styles.availablePlanButtonText,
]}
            >
              {isCurrent
  ? 'YOUR CURRENT MEMBERSHIP'
  : !canSelect
    ? 'PLAN UNAVAILABLE'
    : isLoading
      ? 'Processing...'
      : `Choose ${plan.name} Membership`}
            </Text>
          )}
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView
  style={styles.container}
  edges={['top', 'left', 'right']}
>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => {
              if (lawyerId) dispatch(fetchWallet(lawyerId));
            }}
          />
        }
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


        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Invest in Your Professional Growth</Text>
          <Text style={styles.sectionSubtitle}>
            Your legal expertise deserves the right platform. At All Pakistan
            Lawyers, our memberships are designed to support your practice,
            expand your professional reach, and help you connect with more
            clients across Pakistan.
          </Text>
          <Text style={styles.sectionSubtitle}>
            Choose the level of support that matches your goals.
            We're here to support your journey at every stage.
          </Text>
        </View>


          {/* Points Balance */}
              <View style={styles.balanceCard}>
                <Text style={styles.coin}>★</Text>
        
                <View style={styles.balanceInfo}>
                  <Text style={styles.balanceLabel}>Total Points</Text>
        
                  <Text style={styles.balance}>
                    {Number(totalPoints || 0).toLocaleString()}
                  </Text>
                 {Number(bonusPoints) > 0 && (
          <Text style={{ color: '#0f766e', fontSize: 13, marginTop: 5 }}>
            Bonus Points: {Number(bonusPoints).toLocaleString()}
          </Text>
        )}
        
                  {lockedPurchasedPoints > 0 && (
                    <Text style={{ color: '#64748b', fontSize: 12, marginTop: 3 }}>
                      Locked Purchased Points: {Number(lockedPurchasedPoints).toLocaleString()}
                    </Text>
                  )}
                </View>
              </View>

              {/* Lead Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How to Reveal Leads</Text>

          <Text style={styles.instruction}>
            1. Open the Clients section to browse available leads.
          </Text>

          <Text style={styles.instruction}>
            2. Select a client lead and tap Reveal to view contact details.
          </Text>

          <Text style={styles.instruction}>
            3. Current and matching leads cost 50 points.
          </Text>

          <Text style={styles.instruction}>
            4. Leftover leads cost 30 points.
          </Text>

          <Text style={styles.instruction}>
            5. Each lead can only be claimed by one lawyer.
          </Text>
        </View>

        {/* Membership Plans */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Membership Plans</Text>
          <Text style={styles.sectionSubtitle}>
            Choose the membership that suits your legal practice.
            Each membership is valid for 12 months.
          </Text>

          {plans.map(renderPlan)}


        </View>

        {/* Points Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Points & Wallet</Text>

          <Text style={styles.instruction}>
            Purchase additional points through your Wallet.
          </Text>

          <Text style={styles.instruction}>
            Available packages:
          </Text>

          <View style={styles.pointPackage}>
            <Text style={styles.packageText}>500 Points</Text>
            <Text style={styles.packagePrice}>Rs. 500</Text>
          </View>

          <View style={styles.pointPackage}>
            <Text style={styles.packageText}>1,000 Points</Text>
            <Text style={styles.packagePrice}>Rs. 1,000</Text>
          </View>

          <Pressable
            style={styles.websiteButton}
            onPress={() => router.push('/wallet')}
          >
            <Text style={styles.websiteButtonText}>
              Open Wallet ›
            </Text>
          </Pressable>
        </View>

        {/* Account Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Account & Important Instructions
          </Text>

          <View style={styles.instructionBlock}>
            <Text style={styles.instructionTitle}>
              Update Your Profile
            </Text>
            <Text style={styles.instruction}>
              Visit our website to update your profile,
              cities and practice categories.
            </Text>
            <Pressable
              onPress={() => openWebsite('/lawyer-login')}
            >
              <Text style={styles.link}>Visit Website ›</Text>
            </Pressable>
          </View>

          <View style={styles.instructionBlock}>
            <Text style={styles.instructionTitle}>
              After Membership Upgrade
            </Text>
            <Text style={styles.instruction}>
              After upgrading your membership, visit the website
              to add or update your cities and practice categories
              according to your new plan.
            </Text>
            <Pressable

              onPress={() => openWebsite('/lawyer-login')}
            >
              <Text style={styles.link}>Update Practice Areas ›</Text>
            </Pressable>
          </View>

          <View style={styles.instructionBlock}>
            <Text style={styles.instructionTitle}>
              Contact Support
            </Text>
            <Text style={styles.instruction}>
              For assistance, visit our website and use the
              Contact Us page.
            </Text>
            <Pressable
              onPress={() => openWebsite('/contact')}
            >
              <Text style={styles.link}>Contact Us ›</Text>
            </Pressable>
          </View>

          <View style={styles.instructionBlock}>
            <Text style={styles.instructionTitle}>
              Change Your Device
            </Text>
            <Text style={styles.instruction}>
              Open our website on your new device, visit the login
              page and select Forgot Password. Set a new password
              and log in on your new device.
            </Text>
            <Pressable
              onPress={() => openWebsite('/lawyer-login')}
            >
              <Text style={styles.link}>
                Visit Login & Forgot Password ›
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerTitle}>ALL PAKISTAN LAWYERS</Text>
          <Text style={styles.footerText}>
            Your Professional Legal Network
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 16,
    paddingBottom: 35,
  },
  // Top Navy Banner
  navyHeader: {
    backgroundColor: THEME.navy,
    paddingTop: 48,
    paddingHorizontal: 20,
    paddingBottom: 56,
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
  welcomeSection: {
    marginBottom: 18,
  },
  welcome: {
    color: '#101F32',
    fontSize: 24,
    fontWeight: '800',
  },
  description: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  walletCard: {
    backgroundColor: '#172B42',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  walletLabel: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
  },
  walletPoints: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 5,
  },
  walletButton: {
    backgroundColor: '#C6A56A',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 9,
  },
  walletButtonText: {
    color: '#101F32',
    fontSize: 12,
    fontWeight: '800',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 18,
  },
  sectionTitle: {
    color: '#172B42',
    fontSize: 19,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 14,
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 15,
    marginBottom: 13,
  },
  currentPlanCard: {
    borderColor: '#C6A56A',
    borderWidth: 2,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planName: {
    fontSize: 21,
    fontWeight: '900',
  },
  planDuration: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 3,
  },
  currentBadge: {
    backgroundColor: '#172B42',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
  },
  currentBadgeText: {
    color: '#C6A56A',
    fontSize: 9,
    fontWeight: '900',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  currency: {
    color: '#64748B',
    fontSize: 15,
    fontWeight: '700',
    marginRight: 5,
  },
  planPrice: {
    color: '#172B42',
    fontSize: 29,
    fontWeight: '900',
  },
  planDescription: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },
  planDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 13,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  featureLabel: {
    color: '#64748B',
    fontSize: 13,
  },
  featureValue: {
    color: '#172B42',
    fontSize: 13,
    fontWeight: '800',
  },
  planButton: {
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 10,
    borderWidth: 1.5,
  },

  availablePlanButton: {
    backgroundColor: THEME.navy,
    borderColor: THEME.gold,
  },

  currentPlanButton: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
  },

  pressedButton: {
    backgroundColor: THEME.navyLight,
    opacity: 0.85,
  },

  planButtonText: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.4,
  },

  availablePlanButtonText: {
    color: THEME.gold,
  },

  currentPlanButtonText: {
    color: '#64748B',
  },

  instruction: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },
  pointPackage: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 13,
    borderRadius: 9,
    marginTop: 9,
  },
  packageText: {
    color: '#172B42',
    fontSize: 13,
    fontWeight: '700',
  },
  packagePrice: {
    color: '#172B42',
    fontSize: 13,
    fontWeight: '800',
  },
  websiteButton: {
    backgroundColor: '#172B42',
    padding: 12,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 14,
  },
  websiteButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  instructionBlock: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 14,
    marginTop: 14,
  },
  instructionTitle: {
    color: '#172B42',
    fontSize: 15,
    fontWeight: '800',
  },
  link: {
    color: '#A77D35',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 10,
    paddingVertical: 3,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerTitle: {
    color: '#172B42',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
  footerText: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 5,
  },
  disabledPlanButton: {
  backgroundColor: '#E2E8F0',
  borderColor: '#CBD5E1',
  opacity: 0.65,
  disabledPlanButtonText: {
  color: '#64748B',
},
},
 balanceCard: {
    backgroundColor: "#172b42",
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  coin: {
    fontSize: 42,
    color: "#e9b94f",
    marginRight: 16,
  },
  balanceInfo: {
    flex: 1,
  },
  balanceLabel: {
    color: "#fff",
    fontSize: 15,
  },
  balance: {
    color: "#fff",
    fontSize: 38,
    fontWeight: "800",
  },
  details: {
    color: "#f2c45e",
    fontWeight: "700",
    fontSize: 12,
  },
});
