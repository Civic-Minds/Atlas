import type { ComponentProps, ReactNode } from 'react';
import { ModeTabsProvider } from '../components/ModeTabLabel';
import { HistoryMapOverlayProvider } from '../context/HistoryMapOverlay';
import { LiveVehiclesMapOverlayProvider } from '../context/LiveVehiclesMapOverlay';
import { PageMapOverlayProvider } from '../context/PageMapOverlay';
import { SidebarFrameProvider } from '../context/SidebarFrame';
import { ViewportProvider } from '../context/ViewportContext';
import { OnDemandStatusProvider, OnDemandViewportLoader } from '../hooks/useOnDemandData';

type OnDemandData = ComponentProps<typeof OnDemandStatusProvider>['data'];

/** The app's context providers, outermost first; the mode note sits inside the on-demand ones, as it did in App. */
export function AppProviders({ nonMapViewActive, onDemandData, linkedOnDemandSlug, modeNote, sidebarLeft, searchBarWidth, children }: {
  nonMapViewActive: boolean;
  onDemandData: OnDemandData;
  linkedOnDemandSlug: string | null;
  modeNote: ReactNode;
  sidebarLeft: ComponentProps<typeof SidebarFrameProvider>['sidebarLeft'];
  searchBarWidth: ComponentProps<typeof SidebarFrameProvider>['searchBarWidth'];
  children: ReactNode;
}) {
  return (
    <ViewportProvider>
    <ModeTabsProvider nonMapViewActive={nonMapViewActive}>
    <OnDemandStatusProvider data={onDemandData}>
    <OnDemandViewportLoader data={onDemandData} linkedSlug={linkedOnDemandSlug} />
    {modeNote}
    <HistoryMapOverlayProvider>
    <LiveVehiclesMapOverlayProvider>
    <PageMapOverlayProvider>
    {/* #1917: every left card, Studio's included, takes the search bar's left edge and width (CIV-2001 had Studio's wider). */}
    <SidebarFrameProvider sidebarLeft={sidebarLeft} searchBarWidth={searchBarWidth}>
    {children}
    </SidebarFrameProvider>
    </PageMapOverlayProvider>
    </LiveVehiclesMapOverlayProvider>
    </HistoryMapOverlayProvider>
    </OnDemandStatusProvider>
    </ModeTabsProvider>
    </ViewportProvider>
  );
}
