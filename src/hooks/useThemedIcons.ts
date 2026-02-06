import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

// Dark mode icon imports (gold on charcoal)
import iconWeddingDark from "@/assets/icons/icon-wedding.png";
import iconEngagementDark from "@/assets/icons/icon-engagement.png";
import iconAnniversaryDark from "@/assets/icons/icon-anniversary.png";
import iconBirthdayDark from "@/assets/icons/icon-birthday.png";
import iconFamilyDark from "@/assets/icons/icon-family.png";
import iconCulturalDark from "@/assets/icons/icon-cultural.png";
import iconMemorialDark from "@/assets/icons/icon-memorial.png";
import iconOtherEventDark from "@/assets/icons/icon-other-event.png";
import iconSparkleDark from "@/assets/icons/icon-sparkle.png";
import iconTraditionDark from "@/assets/icons/icon-tradition.png";
import iconMilestoneDark from "@/assets/icons/icon-milestone.png";
import iconReunionDark from "@/assets/icons/icon-reunion.png";
import iconGiftDark from "@/assets/icons/icon-gift.png";
import iconTributeDark from "@/assets/icons/icon-tribute.png";
import iconChapterDark from "@/assets/icons/icon-chapter.png";
import iconConferenceDark from "@/assets/icons/icon-conference.png";
import iconLaunchDark from "@/assets/icons/icon-launch.png";
import iconGalaDark from "@/assets/icons/icon-gala.png";
import iconSeminarDark from "@/assets/icons/icon-seminar.png";
import iconTeamDark from "@/assets/icons/icon-team.png";
import iconClientDark from "@/assets/icons/icon-client.png";
import iconExecutiveDark from "@/assets/icons/icon-executive.png";
import iconCorporateDark from "@/assets/icons/icon-corporate.png";
import iconCulinaryDark from "@/assets/icons/icon-culinary.png";
import iconAdventureDark from "@/assets/icons/icon-adventure.png";
import iconWellnessDark from "@/assets/icons/icon-wellness.png";
import iconCelebrationDark from "@/assets/icons/icon-celebration.png";
import iconPhotographyDark from "@/assets/icons/icon-photography.png";
import iconVideographyDark from "@/assets/icons/icon-videography.png";
import iconFloralDark from "@/assets/icons/icon-floral.png";
import iconCateringDark from "@/assets/icons/icon-catering.png";
import iconEntertainmentDark from "@/assets/icons/icon-entertainment.png";
import iconDecorDark from "@/assets/icons/icon-decor.png";
import iconRentalsDark from "@/assets/icons/icon-rentals.png";
import iconLightingDark from "@/assets/icons/icon-lighting.png";
import iconStationeryDark from "@/assets/icons/icon-stationery.png";
import iconFashionDark from "@/assets/icons/icon-fashion.png";
import iconMakeupDark from "@/assets/icons/icon-makeup.png";
import iconVenueDark from "@/assets/icons/icon-venue.png";
import iconOtherCreativeDark from "@/assets/icons/icon-other-creative.png";

// Light mode icon imports (bronze on cream)
import iconWeddingLight from "@/assets/icons/light/icon-wedding.png";
import iconEngagementLight from "@/assets/icons/light/icon-engagement.png";
import iconAnniversaryLight from "@/assets/icons/light/icon-anniversary.png";
import iconBirthdayLight from "@/assets/icons/light/icon-birthday.png";
import iconFamilyLight from "@/assets/icons/light/icon-family.png";
import iconCulturalLight from "@/assets/icons/light/icon-cultural.png";
import iconMemorialLight from "@/assets/icons/light/icon-memorial.png";
import iconOtherEventLight from "@/assets/icons/light/icon-other-event.png";
import iconSparkleLight from "@/assets/icons/light/icon-sparkle.png";
import iconTraditionLight from "@/assets/icons/light/icon-tradition.png";
import iconMilestoneLight from "@/assets/icons/light/icon-milestone.png";
import iconReunionLight from "@/assets/icons/light/icon-reunion.png";
import iconGiftLight from "@/assets/icons/light/icon-gift.png";
import iconTributeLight from "@/assets/icons/light/icon-tribute.png";
import iconChapterLight from "@/assets/icons/light/icon-chapter.png";
import iconConferenceLight from "@/assets/icons/light/icon-conference.png";
import iconLaunchLight from "@/assets/icons/light/icon-launch.png";
import iconGalaLight from "@/assets/icons/light/icon-gala.png";
import iconSeminarLight from "@/assets/icons/light/icon-seminar.png";
import iconTeamLight from "@/assets/icons/light/icon-team.png";
import iconClientLight from "@/assets/icons/light/icon-client.png";
import iconExecutiveLight from "@/assets/icons/light/icon-executive.png";
import iconCorporateLight from "@/assets/icons/light/icon-corporate.png";
import iconCulinaryLight from "@/assets/icons/light/icon-culinary.png";
import iconAdventureLight from "@/assets/icons/light/icon-adventure.png";
import iconWellnessLight from "@/assets/icons/light/icon-wellness.png";
import iconCelebrationLight from "@/assets/icons/light/icon-celebration.png";
import iconPhotographyLight from "@/assets/icons/light/icon-photography.png";
import iconVideographyLight from "@/assets/icons/light/icon-videography.png";
import iconFloralLight from "@/assets/icons/light/icon-floral.png";
import iconCateringLight from "@/assets/icons/light/icon-catering.png";
import iconEntertainmentLight from "@/assets/icons/light/icon-entertainment.png";
import iconDecorLight from "@/assets/icons/light/icon-decor.png";
import iconRentalsLight from "@/assets/icons/light/icon-rentals.png";
import iconLightingLight from "@/assets/icons/light/icon-lighting.png";
import iconStationeryLight from "@/assets/icons/light/icon-stationery.png";
import iconFashionLight from "@/assets/icons/light/icon-fashion.png";
import iconMakeupLight from "@/assets/icons/light/icon-makeup.png";
import iconVenueLight from "@/assets/icons/light/icon-venue.png";
import iconOtherCreativeLight from "@/assets/icons/light/icon-other-creative.png";

export type IconName = 
  | "wedding" | "engagement" | "anniversary" | "birthday" | "family" 
  | "cultural" | "memorial" | "other-event" | "sparkle" | "tradition"
  | "milestone" | "reunion" | "gift" | "tribute" | "chapter"
  | "conference" | "launch" | "gala" | "seminar" | "team"
  | "client" | "executive" | "corporate" | "culinary" | "adventure"
  | "wellness" | "celebration" | "photography" | "videography" | "floral"
  | "catering" | "entertainment" | "decor" | "rentals" | "lighting"
  | "stationery" | "fashion" | "makeup" | "venue" | "other-creative";

const darkIcons: Record<IconName, string> = {
  "wedding": iconWeddingDark,
  "engagement": iconEngagementDark,
  "anniversary": iconAnniversaryDark,
  "birthday": iconBirthdayDark,
  "family": iconFamilyDark,
  "cultural": iconCulturalDark,
  "memorial": iconMemorialDark,
  "other-event": iconOtherEventDark,
  "sparkle": iconSparkleDark,
  "tradition": iconTraditionDark,
  "milestone": iconMilestoneDark,
  "reunion": iconReunionDark,
  "gift": iconGiftDark,
  "tribute": iconTributeDark,
  "chapter": iconChapterDark,
  "conference": iconConferenceDark,
  "launch": iconLaunchDark,
  "gala": iconGalaDark,
  "seminar": iconSeminarDark,
  "team": iconTeamDark,
  "client": iconClientDark,
  "executive": iconExecutiveDark,
  "corporate": iconCorporateDark,
  "culinary": iconCulinaryDark,
  "adventure": iconAdventureDark,
  "wellness": iconWellnessDark,
  "celebration": iconCelebrationDark,
  "photography": iconPhotographyDark,
  "videography": iconVideographyDark,
  "floral": iconFloralDark,
  "catering": iconCateringDark,
  "entertainment": iconEntertainmentDark,
  "decor": iconDecorDark,
  "rentals": iconRentalsDark,
  "lighting": iconLightingDark,
  "stationery": iconStationeryDark,
  "fashion": iconFashionDark,
  "makeup": iconMakeupDark,
  "venue": iconVenueDark,
  "other-creative": iconOtherCreativeDark,
};

const lightIcons: Record<IconName, string> = {
  "wedding": iconWeddingLight,
  "engagement": iconEngagementLight,
  "anniversary": iconAnniversaryLight,
  "birthday": iconBirthdayLight,
  "family": iconFamilyLight,
  "cultural": iconCulturalLight,
  "memorial": iconMemorialLight,
  "other-event": iconOtherEventLight,
  "sparkle": iconSparkleLight,
  "tradition": iconTraditionLight,
  "milestone": iconMilestoneLight,
  "reunion": iconReunionLight,
  "gift": iconGiftLight,
  "tribute": iconTributeLight,
  "chapter": iconChapterLight,
  "conference": iconConferenceLight,
  "launch": iconLaunchLight,
  "gala": iconGalaLight,
  "seminar": iconSeminarLight,
  "team": iconTeamLight,
  "client": iconClientLight,
  "executive": iconExecutiveLight,
  "corporate": iconCorporateLight,
  "culinary": iconCulinaryLight,
  "adventure": iconAdventureLight,
  "wellness": iconWellnessLight,
  "celebration": iconCelebrationLight,
  "photography": iconPhotographyLight,
  "videography": iconVideographyLight,
  "floral": iconFloralLight,
  "catering": iconCateringLight,
  "entertainment": iconEntertainmentLight,
  "decor": iconDecorLight,
  "rentals": iconRentalsLight,
  "lighting": iconLightingLight,
  "stationery": iconStationeryLight,
  "fashion": iconFashionLight,
  "makeup": iconMakeupLight,
  "venue": iconVenueLight,
  "other-creative": iconOtherCreativeLight,
};

export function useThemedIcons() {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? (resolvedTheme === "dark" || theme === "dark") : false;
  const icons = isDark ? darkIcons : lightIcons;

  return { icons, isDark };
}

export function getIcon(name: IconName, isDark: boolean): string {
  return isDark ? darkIcons[name] : lightIcons[name];
}
