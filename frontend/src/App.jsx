import { useEffect, useState } from "react";
import { t } from "./i18n";
import { applySettings, loadSettings, saveSettings } from "./settings";
import Home from "./pages/Home";

export default function App() {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    applySettings(settings);
    document.title = t("appName", settings.language);
  }, [settings]);

  function updateSettings(next) {
    setSettings(next);
    saveSettings(next);
  }

  return <Home settings={settings} onSettings={updateSettings} />;
}
