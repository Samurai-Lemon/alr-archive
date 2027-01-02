import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import OrdoBanner from "./quartz/components/OrdoBanner"
import ALREchoHero from "./quartz/components/ALREchoHero"
import ALRContentAdvisory from "./quartz/components/ALRContentAdvisory"
import OrdoThreatStrip from "./quartz/components/OrdoThreatStrip"
import ALRMobileBack from "./quartz/components/ALRMobileBack"
import ALREchoPager from "./quartz/components/ALREchoPager"
import ALRSponsorSlot from "./quartz/components/ALRSponsorSlot"
import ALRModList from "./quartz/components/mods/ALRModList"
import ALRModHeader from "./quartz/components/mods/ALRModHeader"
import ALRModFiles from "./quartz/components/mods/ALRModFiles"
import ALRModsScript from "./quartz/components/mods/ALRModsScript"
import ALRPageBanner, { hasPageBanner } from "./quartz/components/broadcast/ALRPageBanner"
import ALRBroadcastScript from "./quartz/components/broadcast/ALRBroadcastScript"
import ALRReading, { ALRDivisions, isReadingPage, isInitiativePage } from "./quartz/components/ALRReading"
import ALRClassification, { isClassificationPage } from "./quartz/components/ALRClassification"
import ALRStories, { ALRStoryHead, ALRStoryEnd, isStory, isStories } from "./quartz/components/ALRStories"
import ALRMedia from "./quartz/components/ALRMedia"
import ALRMap from "./quartz/components/ALRMap"
import ALRTopRated, { ALRVoteBox, isTopRated } from "./quartz/components/ALRVotes"
import { VOTES_OPEN } from "./quartz/util/votes"
import ALRNewsletter, { isNewsletter } from "./quartz/components/ALRNewsletter"
import ALRApps from "./quartz/components/ALRApps"
import { ALRGuide, ALREquipment } from "./quartz/components/ALRHubs"
import { GradedCardsScript, CertPage } from "./quartz/components/ALRGradedCards"

const isHome = (page: any) => page.fileData.slug === "index" || page.fileData.slug === ""
const isEchoRegistry = (page: any) => page.fileData.slug === "Index/ECHO-Registry"
const isRealityRegistry = (page: any) => page.fileData.slug === "Index/Reality-Registry"
const isOrdo = (page: any) => page.fileData.slug === "Foundations/Opposition/Ordo-Damnatio-Memoriae"
const isEcho = (page: any) => page.fileData.frontmatter?.type === "echo"
const isReality = (page: any) => page.fileData.frontmatter?.type === "reality"
const isShop = (page: any) => page.fileData.slug === "Shop"
const isLabelCreator = (page: any) => page.fileData.slug === "label-creator"
const isAccount = (page: any) => page.fileData.slug === "Account"
const isCert = (page: any) => page.fileData.slug === "cert"
const isAdmin = (page: any) => page.fileData.slug === "Admin"
const isMod = (page: any) => page.fileData.frontmatter?.type === "mod"
const isModsIndex = (page: any) => page.fileData.slug === "Mods/index"
const isApps = (page: any) => page.fileData.slug === "Apps"
const isGuide = (page: any) => page.fileData.slug === "Guide"
const isEquipment = (page: any) => page.fileData.slug === "Equipment/index"
const isMap = (page: any) => page.fileData.slug === "Map"
const isHub = (page: any) => isMap(page) || isTopRated(page) || isNewsletter(page) || isApps(page) || isGuide(page) || isEquipment(page)
const isBannerPage = (page: any) => hasPageBanner(String(page.fileData.slug ?? ""))

export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [
    Component.PageTitle(),
    ALRMobileBack(),
    Component.Search(),
    Component.ALRTopNav(),
    Component.Darkmode(),
    Component.ReaderMode(),
  ],
  afterBody: [
    Component.ALRSeasons(),
    Component.ALRSoundEngine(),
    Component.ALRLabelCreatorScript(),
    Component.ALRRegistryScript(),
    Component.ALRMobileNav(),
    Component.ALRShopScript(),
    Component.AccountScript(),
    GradedCardsScript(),
    Component.ALRReadingProgress(),
    Component.ALRSubmitWizard(),
    Component.ConditionalRender({
      component: ALRDivisions(),
      condition: isInitiativePage,
    }),
    // Reader votes stay off until VOTES_OPEN is true in quartz/util/votes.ts.
    ...(VOTES_OPEN ? [Component.ConditionalRender({
      component: ALRVoteBox(),
      condition: (page) => isEcho(page) || isReality(page) || (isStory(page) && String(page.fileData.frontmatter?.example) !== "true"),
    })] : []),
    Component.ConditionalRender({
      component: ALREchoPager(),
      condition: isEcho,
    }),
    Component.ConditionalRender({
      component: ALRModFiles(),
      condition: isMod,
    }),
    Component.ConditionalRender({
      component: ALRStoryEnd(),
      condition: isStory,
    }),
    ALRMedia(),
    ALRModsScript(),
    ALRBroadcastScript(),
    ALRSponsorSlot(),
  ],
  footer: Component.Footer({
    links: {},
  }),
}

export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.ALRBanner(),
      condition: (page) => !isHome(page) && !isEchoRegistry(page) && !isRealityRegistry(page) && !isOrdo(page) && !isEcho(page) && !isShop(page) && !isLabelCreator(page) && !isCert(page) && !isAccount(page) && !isAdmin(page) && !isMod(page) && !isModsIndex(page) && !isHub(page) && !isReadingPage(page) && !isBannerPage(page) && !isStory(page) && !isStories(page),
    }),
    Component.ConditionalRender({
      component: ALRReading(),
      condition: (page) => isReadingPage(page) && !isClassificationPage(page),
    }),
    Component.ConditionalRender({
      component: ALRClassification(),
      condition: isClassificationPage,
    }),
    Component.ConditionalRender({
      component: ALRPageBanner(),
      condition: isBannerPage,
    }),
    Component.ConditionalRender({
      component: OrdoBanner(),
      condition: isOrdo,
    }),
    Component.ConditionalRender({
      component: OrdoThreatStrip(),
      condition: isOrdo,
    }),
    Component.ConditionalRender({
      component: ALRStoryHead(),
      condition: isStory,
    }),
    Component.ConditionalRender({
      component: ALREchoHero(),
      condition: isEcho,
    }),
    Component.ConditionalRender({
      component: ALRContentAdvisory(),
      condition: (page) => isEcho(page) || isReality(page),
    }),
    Component.ConditionalRender({
      component: Component.ALRHomeDashboard(),
      condition: isHome,
    }),
    Component.ConditionalRender({
      component: Component.ALREchoRegistry(),
      condition: isEchoRegistry,
    }),
    Component.ConditionalRender({
      component: Component.ALRRealityRegistry(),
      condition: isRealityRegistry,
    }),
    Component.ConditionalRender({
      component: Component.ALRShop(),
      condition: isShop,
    }),
    Component.ConditionalRender({
      component: Component.ALRLabelCreator(),
      condition: isLabelCreator,
    }),
    Component.ConditionalRender({
      component: ALRModHeader(),
      condition: isMod,
    }),
    Component.ConditionalRender({
      component: Component.ALRAccount(),
      condition: isAccount,
    }),
    Component.ConditionalRender({
      component: CertPage(),
      condition: isCert,
    }),
    Component.ConditionalRender({
      component: Component.ALRAdmin(),
      condition: isAdmin,
    }),
    Component.ConditionalRender({
      component: ALRNewsletter(),
      condition: isNewsletter,
    }),
    Component.ConditionalRender({
      component: ALRApps(),
      condition: isApps,
    }),
    Component.ConditionalRender({
      component: ALRMap(),
      condition: isMap,
    }),
    ...(VOTES_OPEN ? [Component.ConditionalRender({
      component: ALRTopRated(),
      condition: isTopRated,
    })] : []),
    Component.ConditionalRender({
      component: ALRGuide(),
      condition: isGuide,
    }),
  ],
  left: [
    Component.ALRSidebar(),
    Component.ALRTerminalIntrusion(),
  ],
  right: [],
}

export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.ALRBanner(),
      condition: (page) => !isHome(page) && !isEchoRegistry(page) && !isRealityRegistry(page) && !isOrdo(page) && !isEcho(page) && !isShop(page) && !isLabelCreator(page) && !isCert(page) && !isAccount(page) && !isAdmin(page) && !isMod(page) && !isModsIndex(page) && !isHub(page) && !isReadingPage(page) && !isBannerPage(page) && !isStory(page) && !isStories(page),
    }),
    Component.ConditionalRender({
      component: ALRReading(),
      condition: (page) => isReadingPage(page) && !isClassificationPage(page),
    }),
    Component.ConditionalRender({
      component: ALRPageBanner(),
      condition: isBannerPage,
    }),
    Component.ConditionalRender({
      component: OrdoBanner(),
      condition: isOrdo,
    }),
    Component.ConditionalRender({
      component: OrdoThreatStrip(),
      condition: isOrdo,
    }),
    Component.ConditionalRender({
      component: ALREchoHero(),
      condition: isEcho,
    }),
    Component.ConditionalRender({
      component: ALRContentAdvisory(),
      condition: (page) => isEcho(page) || isReality(page),
    }),
    Component.ConditionalRender({
      component: Component.ALRHomeDashboard(),
      condition: isHome,
    }),
    Component.ConditionalRender({
      component: Component.ALREchoRegistry(),
      condition: isEchoRegistry,
    }),
    Component.ConditionalRender({
      component: Component.ALRRealityRegistry(),
      condition: isRealityRegistry,
    }),
    Component.ConditionalRender({
      component: Component.ALRShop(),
      condition: isShop,
    }),
    Component.ConditionalRender({
      component: ALRModList(),
      condition: isModsIndex,
    }),
    Component.ConditionalRender({
      component: ALRStories(),
      condition: isStories,
    }),
    Component.ConditionalRender({
      component: ALREquipment(),
      condition: isEquipment,
    }),
    Component.ConditionalRender({
      component: Component.ArticleTitle(),
      condition: (page) => !isHome(page) && !isEchoRegistry(page) && !isRealityRegistry(page) && !isEcho(page) && !isShop(page) && !isLabelCreator(page) && !isCert(page) && !isAccount(page) && !isAdmin(page) && !isMod(page) && !isModsIndex(page) && !isHub(page) && !isStories(page),
    }),
    Component.ConditionalRender({
      component: Component.ContentMeta(),
      condition: (page) => !isHome(page) && !isEchoRegistry(page) && !isRealityRegistry(page) && !isEcho(page) && !isShop(page) && !isLabelCreator(page) && !isCert(page) && !isAccount(page) && !isAdmin(page) && !isMod(page) && !isModsIndex(page) && !isHub(page) && !isStories(page),
    }),
  ],
  left: [
    Component.ALRSidebar(),
  ],
  right: [],
}