// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "bubble.left.fill": "chat-bubble",
  "clock.fill": "history",
  "person.fill": "person",
  "magnifyingglass": "search",
  "xmark": "close",
  "arrow.right": "arrow-forward",
  "checkmark.circle.fill": "check-circle",
  "gear": "settings",
  "trash": "delete",
  "pencil": "edit",
  "bookmark.fill": "bookmark",
  "bookmark": "bookmark-border",
  "star.fill": "star",
  "arrow.left": "arrow-back",
  "bolt.fill": "bolt",
  "shield.fill": "shield",
  "doc.text.fill": "description",
  "link": "link",
  "square.and.arrow.up": "share",
  "bell.fill": "notifications",
  "moon.fill": "dark-mode",
  "sun.max.fill": "light-mode",
  "person.crop.circle": "account-circle",
  "lock.fill": "lock",
  "envelope.fill": "email",
  "info.circle.fill": "info",
  "exclamationmark.triangle.fill": "warning",
  "hand.thumbsup.fill": "thumb-up",
  "arrow.up.circle.fill": "arrow-circle-up",
  "gavel": "gavel",
  "location.fill": "location-on",
} as const;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name] as any} style={style} />;
}
