import React from 'react';
import { SubtopicData, AnimationScene, AnimationStep } from '../../data/linuxBasics/types';

// Subtopic 1 Scenes
import { ComputerBuildScene } from './scenes/ComputerBuildScene';
import { WhyOsScene } from './scenes/WhyOsScene';
import { OsResponsibilitiesScene } from './scenes/OsResponsibilitiesScene';

// Subtopic 2 Scenes
import { HistoryTimelineScene } from './scenes/HistoryTimelineScene';
import { DistroArchScene } from './scenes/DistroArchScene';
import { DistroFamilyScene } from './scenes/DistroFamilyScene';

// Subtopic 3 Scenes
import { KernelSpaceScene } from './scenes/KernelSpaceScene';
import { SyscallLifecycleScene } from './scenes/SyscallLifecycleScene';
import { UserVsKernelModeScene } from './scenes/UserVsKernelModeScene';

// Subtopic 4 Scenes
import { LinuxArch7LayerScene } from './scenes/LinuxArch7LayerScene';
import { CommandTraceScene } from './scenes/CommandTraceScene';
import { ArchExplorationScene } from './scenes/ArchExplorationScene';

// Subtopic 5 Scenes
import { GuiInteractionScene } from './scenes/GuiInteractionScene';
import { CliInteractionScene } from './scenes/CliInteractionScene';
import { CliVsGuiCompareScene } from './scenes/CliVsGuiCompareScene';

// Subtopic 6 Scenes
import { BootSequenceScene } from './scenes/BootSequenceScene';
import { BootInspectionScene } from './scenes/BootInspectionScene';
import { BootFailureSimScene } from './scenes/BootFailureSimScene';

interface AnimationCanvasProps {
  subtopic: SubtopicData;
  currentScene: AnimationScene;
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function AnimationCanvas({
  subtopic,
  currentScene,
  currentStep,
  currentStepIndex,
  onSelectComponent
}: AnimationCanvasProps) {
  // Delegate to specific scene component
  const renderScene = () => {
    switch (subtopic.id) {
      case 'subtopic-1':
        if (currentScene.id === 's1-scene-1') {
          return <ComputerBuildScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        if (currentScene.id === 's1-scene-2') {
          return <WhyOsScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        return <OsResponsibilitiesScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;

      case 'subtopic-2':
        if (currentScene.id === 's2-scene-1') {
          return <HistoryTimelineScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        if (currentScene.id === 's2-scene-2') {
          return <DistroArchScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        return <DistroFamilyScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;

      case 'subtopic-3':
        if (currentScene.id === 's3-scene-1') {
          return <KernelSpaceScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        if (currentScene.id === 's3-scene-2') {
          return <SyscallLifecycleScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        return <UserVsKernelModeScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;

      case 'subtopic-4':
        if (currentScene.id === 's4-scene-1') {
          return <LinuxArch7LayerScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        if (currentScene.id === 's4-scene-2') {
          return <CommandTraceScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        return <ArchExplorationScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;

      case 'subtopic-5':
        if (currentScene.id === 's5-scene-1') {
          return <GuiInteractionScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        if (currentScene.id === 's5-scene-2') {
          return <CliInteractionScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        return <CliVsGuiCompareScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;

      case 'subtopic-6':
        if (currentScene.id === 's6-scene-1') {
          return <BootSequenceScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        if (currentScene.id === 's6-scene-2') {
          return <BootInspectionScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
        }
        return <BootFailureSimScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;

      default:
        return <ComputerBuildScene currentStep={currentStep} currentStepIndex={currentStepIndex} onSelectComponent={onSelectComponent} />;
    }
  };

  return (
    <div className="relative flex-1 w-full h-full lb-canvas-grid overflow-hidden flex items-center justify-center">
      {renderScene()}
    </div>
  );
}
