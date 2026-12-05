import { useState, useEffect, useMemo } from 'react';
import { FEATURES } from '../../shared/config';
import { syncUrlParams } from '../utils/syncUrlParams';
import { APP_URL, currentSearch, readUrlParam, urlParamUpdate } from '../utils/urlSchema';

/** The persisted general settings (theme, low-quality filter, legend, data saver) and the bundle Studio and Live read. */
export function useAppSettings() {
  const [lightMode, setLightMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') !== 'dark';
    }
    return true;
  });
  const [hideLowQuality, setHideLowQuality] = useState(() => {
    if (!FEATURES.persistedSettings || typeof window === 'undefined') return false;
    const fromLink = readUrlParam(currentSearch(), APP_URL.hideLowQuality);
    if (fromLink != null) return fromLink;
    return localStorage.getItem('atlas_pref_hide_low_quality') === 'true';
  });
  const [showMapLegend, setShowMapLegend] = useState(() => (
    FEATURES.persistedSettings && typeof window !== 'undefined' && localStorage.getItem('atlas_pref_map_legend') === 'true'
  ));
  const [dataSaver, setDataSaver] = useState(() => (
    (() => {
      if (!FEATURES.persistedSettings || typeof window === 'undefined') return false;
      return localStorage.getItem('atlas_pref_data_saver') === 'true';
    })()
  ));
  // CIV-2006: the same general settings in Studio's Settings menu, and Live's (CIV-3813).
  const studioSettings = useMemo(() => ({ lightMode, setLightMode, showMapLegend, setShowMapLegend, dataSaver, setDataSaver }), [lightMode, showMapLegend, dataSaver]);

  useEffect(() => {
    if (FEATURES.persistedSettings) localStorage.setItem('atlas_pref_hide_low_quality', String(hideLowQuality));
    syncUrlParams(urlParamUpdate(APP_URL.hideLowQuality, FEATURES.persistedSettings && hideLowQuality));
  }, [hideLowQuality]);

  useEffect(() => {
    if (FEATURES.persistedSettings) localStorage.setItem('atlas_pref_map_legend', String(showMapLegend));
  }, [showMapLegend]);

  useEffect(() => {
    if (FEATURES.persistedSettings) localStorage.setItem('atlas_pref_data_saver', String(dataSaver));
  }, [dataSaver]);
  return {
    lightMode, setLightMode, hideLowQuality, setHideLowQuality, showMapLegend, setShowMapLegend, dataSaver, setDataSaver, studioSettings,
  };
}
