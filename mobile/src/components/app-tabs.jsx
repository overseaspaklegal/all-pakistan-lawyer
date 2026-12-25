
import { NativeTabs } from "expo-router/native-tabs";
import { useColorScheme } from "react-native";
import { useSelector } from "react-redux";
import { Colors } from "@/constants/theme";

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === "dark" ? "dark" : "light"];
  const leadCount = useSelector(
    (state) => state.leads?.leads?.length || 0
  );
  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundElement}
      labelStyle={{ selected: { color: colors.text } }}
      badgeBackgroundColor="#DC2626"
      badgeTextColor="#FFFFFF"
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="house.fill"
          drawable="ic_menu_home"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="clients">
        <NativeTabs.Trigger.Label>Leads</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="person.2.fill"
          drawable="ic_menu_myplaces"
        />
        {leadCount > 0 && (
          <NativeTabs.Trigger.Badge>
            {String(leadCount > 99 ? "99+" : leadCount)}
          </NativeTabs.Trigger.Badge>
        )}
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="wallet">
        <NativeTabs.Trigger.Label>Wallet</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="wallet.bifold.fill"
          drawable="ic_menu_save"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="house.fill"
          drawable="ic_menu_view"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
