import React, { useState, useEffect, useRef } from 'react';
import { 
  topic01Subtopics, 
  allTopic01Components, 
  SubtopicData, 
  AnimationScene, 
  AnimationStep, 
  ComponentDetail 
} from '../../data/linuxBasics';
import { SubtopicSidebar } from './SubtopicSidebar';
import { CanvasHeader } from './CanvasHeader';
import { AnimationCanvas } from './AnimationCanvas';
import { PlaybackControls } from './PlaybackControls';
import { ExplanationPanel } from './ExplanationPanel';
import { ComponentDetailModal } from './ComponentDetailModal';
import { useAuth } from '../../context/AuthContext';
import './linuxBasics.css';

interface LinuxBasicsExperienceProps {
  initialSubtopicId?: string;
  onNavigateBack?: () => void;
}

export function LinuxBasicsExperience({
  initialSubtopicId = 'subtopic-1',
  onNavigateBack
}: LinuxBasicsExperienceProps) {
  const { user } = useAuth();
  const uid = user?.id || user?.email || 'guest';

  // Subtopic navigation state
  const [activeSubtopicId, setActiveSubtopicId] = useState<string>(initialSubtopicId);
  const currentSubtopic: SubtopicData = topic01Subtopics.find(s => s.id === activeSubtopicId) || topic01Subtopics[0];

  // Scene navigation state (each subtopic has 3 scenes)
  const [activeSceneId, setActiveSceneId] = useState<string>(() => currentSubtopic.scenes[0].id);
  const currentScene: AnimationScene = currentSubtopic.scenes.find(s => s.id === activeSceneId) || currentSubtopic.scenes[0];

  // Step playback state
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 1x, 1.5x, 2x

  // Completed subtopics stored in localStorage
  const [completedSubtopicIds, setCompletedSubtopicIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(`learnhub_linux_basics_completed_${uid}`);
      return saved ? new Set(JSON.parse(saved)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  // Inspected component modal state
  const [inspectedComponent, setInspectedComponent] = useState<ComponentDetail | null>(null);

  // Mobile drawer states
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobilePanelOpen, setIsMobilePanelOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset scene and step when subtopic changes
  const handleSelectSubtopic = (subtopicId: string) => {
    setActiveSubtopicId(subtopicId);
    const targetSub = topic01Subtopics.find(s => s.id === subtopicId) || topic01Subtopics[0];
    setActiveSceneId(targetSub.scenes[0].id);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  // Reset step when scene changes
  const handleSelectScene = (sceneId: string) => {
    setActiveSceneId(sceneId);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  // Step navigation
  const totalSteps = currentScene.steps.length;
  const currentStep: AnimationStep = currentScene.steps[currentStepIndex] || currentScene.steps[0];

  const handleNextStep = () => {
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      setIsPlaying(false);
      // Mark subtopic as completed when reaching end of scene
      markSubtopicComplete(currentSubtopic.id);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleReplay = () => {
    setCurrentStepIndex(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (currentStepIndex === totalSteps - 1) {
      setCurrentStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(prev => !prev);
    }
  };

  // Auto-play timer loop
  useEffect(() => {
    if (!isPlaying) return;

    const baseDelay = 3500; // 3.5 seconds at 1x
    const delay = baseDelay / playbackSpeed;

    const timer = setTimeout(() => {
      if (currentStepIndex < totalSteps - 1) {
        setCurrentStepIndex(prev => prev + 1);
      } else {
        setIsPlaying(false);
        markSubtopicComplete(currentSubtopic.id);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIndex, totalSteps, playbackSpeed, currentSubtopic.id]);

  const markSubtopicComplete = (subtopicId: string) => {
    setCompletedSubtopicIds(prev => {
      const next = new Set(prev);
      next.add(subtopicId);
      try {
        localStorage.setItem(`learnhub_linux_basics_completed_${uid}`, JSON.stringify([...next]));
      } catch {}
      return next;
    });
  };

  const handleSelectComponent = (componentId: string) => {
    const comp = allTopic01Components[componentId];
    if (comp) {
      setInspectedComponent(comp);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`
        relative w-full h-[calc(100vh-64px)] min-h-[640px] flex overflow-hidden bg-gray-950 text-gray-100 font-sans
        ${isFullscreen ? 'fixed inset-0 z-50 h-screen' : ''}
      `}
    >
      {/* 1. LEFT SIDEBAR: TOPIC & SUBTOPICS */}
      <SubtopicSidebar
        subtopics={topic01Subtopics}
        activeSubtopicId={activeSubtopicId}
        onSelectSubtopic={handleSelectSubtopic}
        completedSubtopicIds={completedSubtopicIds}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* 2. CENTER STAGE: HEADER + CANVAS + PLAYBACK CONTROLS */}
      <main className="flex-1 flex flex-col h-full min-w-0 bg-[#090d16] relative overflow-hidden">
        {/* Canvas Header */}
        <CanvasHeader
          subtopic={currentSubtopic}
          activeSceneId={activeSceneId}
          onSelectScene={handleSelectScene}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onResetScene={() => setCurrentStepIndex(0)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />

        {/* Interactive Animated Canvas */}
        <div className="flex-1 relative min-h-0 flex items-center justify-center overflow-hidden">
          <AnimationCanvas
            subtopic={currentSubtopic}
            currentScene={currentScene}
            currentStep={currentStep}
            currentStepIndex={currentStepIndex}
            onSelectComponent={handleSelectComponent}
          />
        </div>

        {/* Playback Controls (Bottom) */}
        <PlaybackControls
          currentStepIndex={currentStepIndex}
          totalSteps={totalSteps}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          onPrevStep={handlePrevStep}
          onNextStep={handleNextStep}
          onReplay={handleReplay}
          onSelectStepIndex={setCurrentStepIndex}
          playbackSpeed={playbackSpeed}
          onChangeSpeed={setPlaybackSpeed}
          steps={currentScene.steps}
        />
      </main>

      {/* 3. RIGHT PANEL: EXPLANATION & DEEP DIVE */}
      <ExplanationPanel
        subtopic={currentSubtopic}
        currentStep={currentStep}
        onOpenComponentModal={comp => setInspectedComponent(comp)}
        isOpenMobile={isMobilePanelOpen}
        onCloseMobile={() => setIsMobilePanelOpen(false)}
      />

      {/* Component Detail Modal (When any node is clicked) */}
      <ComponentDetailModal
        component={inspectedComponent}
        onClose={() => setInspectedComponent(null)}
      />
    </div>
  );
}
