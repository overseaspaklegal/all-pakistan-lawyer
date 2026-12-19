import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWallet } from '../../features/wallet/walletSlice';
import { createPaymentSession } from '../../services/paymentService';


export default function WalletScreen() {
  const dispatch = useDispatch();
  const router = useRouter();
  const [customPoints, setCustomPoints] = useState('500');
  const lawyerId = useSelector(
    (state) => state.auth.lawyer?.id
  );


  const {
    balance,
    bonusPoints,
    lockedPurchasedPoints,
    totalPoints,
    isGoldMember,
    membershipTier,
    transactions,
    pendingPayment,
    loading,
    error,
  } = useSelector((state) => state.wallet);

  const handlePurchase = async (purchaseType, points = null) => {
    try {
      const result = await createPaymentSession(purchaseType, points);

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
    }
  };


  useEffect(() => {
    if (lawyerId) {
      dispatch(fetchWallet(lawyerId));
    }
  }, [dispatch, lawyerId]);
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={() => {
            if (lawyerId) dispatch(fetchWallet(lawyerId));
          }}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.header}>Wallet</Text>
      {loading && transactions.length === 0 && (
        <ActivityIndicator size="small" color="#172b42" />
      )}

      {error && (
        <Text style={{ color: '#c62828', marginBottom: 12, textAlign: 'center' }}>
          {error}
        </Text>
      )}

      {/* Gold Promotion - Basic Members Only */}
      {membershipTier !== 'gold' && (
        <Pressable
          style={[
            styles.goldCard,
            membershipTier === 'free' && {
              backgroundColor: '#e6f4f1',
              borderColor: '#9acfc3',
            },
            membershipTier === 'basic' && {
              backgroundColor: '#f1f3f5',
              borderColor: '#cbd5e1',
            },
            membershipTier === 'silver' && {
              backgroundColor: '#fff2d5',
              borderColor: '#efd18c',
            },
          ]}
          onPress={() =>
            handlePurchase(
              membershipTier === 'free'
                ? 'basic'
                : membershipTier === 'basic'
                  ? 'silver'
                  : 'gold'
            )
          }
        >
          <Text
            style={[
              styles.crown,
              membershipTier === 'free' && { color: '#0f766e' },
              membershipTier === 'basic' && { color: '#64748b' },
              membershipTier === 'silver' && { color: '#c69a37' },
            ]}
          >
            ♛
          </Text>

          <View style={styles.goldInfo}>
            <View style={styles.goldTitleRow}>
              <Text style={styles.goldTitle}>
                {membershipTier === 'free'
                  ? 'Basic Member'
                  : membershipTier === 'basic'
                    ? 'Silver Member'
                    : 'Gold Member'}
              </Text>

              <Text
                style={[
                  styles.lifetime,
                  membershipTier === 'free' && {
                    backgroundColor: '#0f766e',
                    color: '#fff',
                  },
                  membershipTier === 'basic' && {
                    backgroundColor: '#64748b',
                    color: '#fff',
                  },
                  membershipTier === 'silver' && {
                    backgroundColor: '#edc15d',
                    color: '#172b42',
                  },
                ]}
              >
                12 Months
              </Text>
            </View>

            <Text style={styles.goldSubtitle}>
              Upgrade and enjoy premium benefits
            </Text>

            <Text style={styles.upgrade}>
              Upgrade for Rs.{' '}
              {membershipTier === 'free'
                ? '3,000'
                : membershipTier === 'basic'
                  ? '5,000'
                  : '10,000'}{' '}
              ›
            </Text>
          </View>
        </Pressable>
      )}


      {/* Points Balance */}
      <View style={styles.balanceCard}>
        <Text style={styles.coin}>★</Text>

        <View style={styles.balanceInfo}>
          <Text style={styles.balanceLabel}>Total Points</Text>

          <Text style={styles.balance}>
            {Number(totalPoints || 0).toLocaleString()}
          </Text>
          {bonusPoints && (

            <Text style={{ color: '#0f766e', fontSize: 13, marginTop: 5 }}>
              Bonus Points: {Number(bonusPoints || 0).toLocaleString()}
            </Text>
          )}

          {lockedPurchasedPoints > 0 && (
            <Text style={{ color: '#64748b', fontSize: 12, marginTop: 3 }}>
              Locked Purchased Points: {Number(lockedPurchasedPoints).toLocaleString()}
            </Text>
          )}
        </View>
      </View>

      {/* Buy Points */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🛒 Buy New Points</Text>
        <Text style={styles.sectionSubtitle}>
          Add more points to reveal more leads
        </Text>

        <View style={styles.packages}>
          <View style={styles.package}>
            <Text style={styles.packagePoints}>500 Points</Text>
            <Text style={styles.packagePrice}>Rs. 500</Text>
            <Pressable
              style={styles.buyButton}
              onPress={() => handlePurchase('points', 500)}
            >
              <Text style={styles.buyText}>Buy 500 Points</Text>
            </Pressable>
          </View>

          <View style={styles.package}>
            <Text style={styles.packagePoints}>1,000 Points</Text>
            <Text style={styles.packagePrice}>Rs. 1,000</Text>
            <Pressable
              style={styles.buyButton}
              onPress={() => handlePurchase('points', 1000)}
            >
              <Text style={styles.buyText}>Buy 1,000 Points</Text>
            </Pressable>
          </View>
        </View>
      </View>
      {/* <View style={{ marginTop: 16 }}>
  <Text style={styles.sectionSubtitle}>
    Need more points? Enter your custom quantity below.
  </Text>

  <TextInput
    style={styles.customPointsInput}
    value={customPoints}
    onChangeText={(value) =>
      setCustomPoints(value.replace(/[^0-9]/g, ''))
    }
    keyboardType="numeric"
    placeholder="Enter points (minimum 500)"
  />

  <Text style={styles.packagePrice}>
    Amount to Pay: Rs. {Number(customPoints || 0).toLocaleString()}
  </Text>

  <Pressable
    style={[
      styles.buyButton,
      { marginTop: 10 },
      Number(customPoints) < 500 && { opacity: 0.5 },
    ]}
    disabled={Number(customPoints) < 500}
    onPress={() => handlePurchase('points', Number(customPoints))}
  >
    <Text style={styles.buyText}>Buy Custom Points</Text>
  </Pressable>
</View> */}
      {/* Pending Payment */}
      {pendingPayment && (
        <View style={styles.pendingCard}>
          <Text style={styles.pendingIcon}>◷</Text>

          <View style={styles.pendingInfo}>
            <Text style={styles.pendingTitle}>Pending Payment</Text>
            <Text style={styles.pendingSubtitle}>
              Your payment is under verification.
            </Text>
            <Text style={styles.pendingAmount}>
              Amount: Rs. {pendingPayment.amount_pkr}
            </Text>
            <Text style={styles.pendingMethod}>
              Method: {pendingPayment.provider || 'Not specified'}
            </Text>
          </View>

          <Text style={styles.statusButton}>Pending</Text>
        </View>
      )}


      {/* Spending History */}
      <View style={styles.section}>
        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>◷ Spending History</Text>
          {/* <Text style={styles.seeAll}>See All ›</Text> */}
        </View>

        {transactions.map((item) => {
          const isMembership = item.transaction_type === 'membership';
          const isCredit = item.transaction_type === 'credit';

          return (
            <View style={styles.transaction} key={item.id}>
              <Text
                style={[
                  styles.transactionIcon,
                  isCredit || isMembership
                    ? styles.creditIcon
                    : styles.debitIcon,
                ]}
              >
                {isMembership ? '♛' : isCredit ? '＋' : '◎'}
              </Text>

              <View style={styles.transactionInfo}>
                <Text style={styles.transactionTitle}>
                  {item.description || item.source}
                </Text>

                <Text style={styles.transactionDate}>
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </View>

              <Text
                style={[
                  styles.transactionAmount,
                  isCredit || isMembership ? styles.credit : styles.debit,
                ]}
              >
                {isMembership
                  ? `Rs. ${Number(item.amount_pkr || 0).toLocaleString()}`
                  : `${isCredit ? '+' : '-'}${item.points} Points`}
              </Text>
            </View>
          );
        })}
      </View>


      {/* <View style={styles.note}>
        <Text style={styles.noteText}>
          Each lead reveal costs 50 points. Buy more points anytime.
        </Text>
      </View> */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  header: {
    fontSize: 27,
    fontWeight: "800",
    color: "#172b42",
    textAlign: "center",
    marginBottom: 18,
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
  goldCard: {
    backgroundColor: "#fff2d5",
    borderColor: "#efd18c",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  crown: {
    fontSize: 38,
    color: "#c69a37",
    marginRight: 14,
  },
  goldInfo: {
    flex: 1,
  },
  goldTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  goldTitle: {
    color: "#172b42",
    fontSize: 18,
    fontWeight: "800",
  },
  lifetime: {
    backgroundColor: "#edc15d",
    color: "#172b42",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontWeight: "700",
    fontSize: 11,
  },
  goldSubtitle: {
    color: "#475569",
    fontSize: 12,
    marginTop: 5,
  },
  upgrade: {
    color: "#9b701b",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 8,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 15,
    marginBottom: 16,
  },
  sectionTitle: {
    color: "#172b42",
    fontSize: 19,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: "#475569",
    fontSize: 13,
    marginTop: 4,
    marginBottom: 14,
  },
  packages: {
    flexDirection: "row",
    gap: 10,
  },
  package: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 12,
    alignItems: "center",
  },
  packagePoints: {
    color: "#172b42",
    fontWeight: "800",
    fontSize: 16,
  },
  packagePrice: {
    color: "#475569",
    fontSize: 16,
    marginVertical: 8,
  },
  buyButton: {
    backgroundColor: "#172b42",
    borderRadius: 9,
    paddingVertical: 11,
    paddingHorizontal: 5,
    width: "100%",
    alignItems: "center",
  },
  buyText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  pendingCard: {
    backgroundColor: "#e5efff",
    borderColor: "#9bbfff",
    borderWidth: 1,
    borderRadius: 15,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  pendingIcon: {
    fontSize: 30,
    color: "#1554b5",
    marginRight: 10,
  },
  pendingInfo: {
    flex: 1,
  },
  pendingTitle: {
    color: "#173c78",
    fontSize: 16,
    fontWeight: "800",
  },
  pendingSubtitle: {
    color: "#173c78",
    fontSize: 11,
    marginTop: 4,
  },
  pendingAmount: {
    color: "#172b42",
    fontWeight: "700",
    fontSize: 12,
    marginTop: 5,
  },
  pendingMethod: {
    color: "#172b42",
    fontSize: 12,
  },
  statusButton: {
    backgroundColor: "#1554b5",
    color: "#fff",
    overflow: "hidden",
    borderRadius: 9,
    padding: 9,
    fontSize: 11,
    fontWeight: "700",
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  seeAll: {
    color: "#172b42",
    fontWeight: "700",
    fontSize: 13,
  },
  transaction: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    gap: 10,
  },
  transactionIcon: {
    fontSize: 25,
    width: 35,
    textAlign: "center",
  },
  creditIcon: {
    color: "#249b65",
  },
  debitIcon: {
    color: "#172b42",
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    color: "#172b42",
    fontSize: 13,
    fontWeight: "700",
  },
  transactionDate: {
    color: "#64748b",
    fontSize: 11,
    marginTop: 3,
  },
  transactionAmount: {
    fontSize: 12,
    fontWeight: "800",
  },
  credit: {
    color: "#249b65",
  },
  debit: {
    color: "#c62828",
  },
  note: {
    backgroundColor: "#fff0cf",
    padding: 14,
    borderRadius: 13,
  },
  noteText: {
    color: "#172b42",
    fontSize: 12,
    fontWeight: "600",
  },
  customPointsInput: {
    borderWidth: 1,
    borderColor: '#cfd8dc',
    borderRadius: 9,
    padding: 12,
    fontSize: 15,
    color: '#172b42',
    backgroundColor: '#fff',
    marginTop: 8,
  },
});
