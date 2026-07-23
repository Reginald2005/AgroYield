import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import NotFound from "pages/NotFound";
import FarmerSuccessLeague from './pages/farmer-success-league-community-leaderboards';
import Homepage from './pages/homepage-ai-agricultural-intelligence-platform';
import CropChampionshipCenter from './pages/crop-championship-center-interactive-rankings';
import AIRankingEngineMethodologyShowcase from './pages/ai-ranking-engine-methodology-showcase';
import TreatmentRankingsPage from './pages/treatment-rankings-fertilizer-pesticide-intelligence';
import RegionalIntelligenceCenter from './pages/regional-intelligence-center-location-specific-insights';
import VoiceAssistantUI from "./components/VoiceAssistantUI";
import { VoiceAccessibilityProvider } from "./context/VoiceAccessibilityContext";
import AIDashboard from './pages/ai-dashboard';
import SmartCropRecommendation from './pages/smart-crop-recommendation';

const Routes = () => {
  return (
    <BrowserRouter>
      <VoiceAccessibilityProvider>
        <ErrorBoundary>
          <ScrollToTop />
          <RouterRoutes>
        {/* Define your route here */}
        <Route path="/" element={<AIRankingEngineMethodologyShowcase />} />
        <Route path="/farmer-success-league-community-leaderboards" element={<FarmerSuccessLeague />} />
        <Route path="/homepage-ai-agricultural-intelligence-platform" element={<Homepage />} />
        <Route path="/crop-championship-center-interactive-rankings" element={<CropChampionshipCenter />} />
        <Route path="/ai-ranking-engine-methodology-showcase" element={<AIRankingEngineMethodologyShowcase />} />
        <Route path="/treatment-rankings-fertilizer-pesticide-intelligence" element={<TreatmentRankingsPage />} />
        <Route path="/regional-intelligence-center-location-specific-insights" element={<RegionalIntelligenceCenter />} />
        <Route path="/ai-dashboard" element={<AIDashboard />} />
        <Route path="/smart-crop-recommendation" element={<SmartCropRecommendation />} />
        <Route path="*" element={<NotFound />} />
          </RouterRoutes>
          <VoiceAssistantUI />
        </ErrorBoundary>
      </VoiceAccessibilityProvider>
    </BrowserRouter>
  );
};

export default Routes;
